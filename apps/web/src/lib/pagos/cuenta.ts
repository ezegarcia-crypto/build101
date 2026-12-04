import type { EstadoDeLaMarca, Factura, Precio, ResultadoDelPago, Suscripcion } from "@/lib/cobro-pantallas";
import { confirmarCobro } from "@/lib/mercadopago";
import { supabaseServicio } from "@/lib/supabase/servicio";
import { DIAS_DE_GRACIA } from "@/lib/suscripcion-activa";

// Lo que las pantallas de cobro de Juan Pedro (lib/cobro-pantallas.ts) le preguntan al cobro, leído de Supabase
// (tablas `suscripciones` y `cobros`, ver supabase/cuentas.sql y cobro-marca.sql). Solo en el servidor: lo llaman
// las rutas de /api/cobros con el id de quien hizo el pedido, y cada consulta filtra por ese id.
// Nada de esto le cree al navegador: lo que dice "pagada" lo escribió el aviso de Mercado Pago o la confirmación
// del servidor con la API de Mercado Pago (lib/mercadopago.ts).

const DIA = 86_400_000;

function base() {
  const s = supabaseServicio();
  if (!s) throw new Error("Falta conectar la base de datos (SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY).");
  return s;
}

type Fila = {
  id: string;
  plan: string;
  estado: string;
  proveedor: string;
  hasta: string | null;
  prueba: boolean;
  marca: string | null;
  creado: string;
};

type FilaCobro = {
  id: number;
  creado: string;
  suscripcion: string | null;
  estado: string;
  monto: number | string | null;
  moneda: string | null;
  datos: { date_last_updated?: string; date_approved?: string } | null;
};

const ESPERANDO = new Set(["pending", "in_process", "authorized"]);
const DEVUELTO = new Set(["refunded", "charged_back"]);

const pesos = (monto: number | string | null, moneda: string | null) => {
  if (monto === null) return null;
  const n = Number(monto).toLocaleString("es-UY", { maximumFractionDigits: 2 });
  return moneda && moneda !== "UYU" ? `${moneda} ${n}` : `$ ${n}`;
};

const dia = (iso: string) => iso.slice(0, 10);

async function suscripcionesDe(usuario: string) {
  const { data, error } = await base()
    .from("suscripciones")
    .select("id, plan, estado, proveedor, hasta, prueba, marca, creado")
    .eq("usuario", usuario)
    .order("creado", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as Fila[];
}

async function cobrosDe(usuario: string) {
  const { data, error } = await base()
    .from("cobros")
    .select("id, creado, suscripcion, estado, monto, moneda, datos")
    .eq("usuario", usuario)
    .order("creado", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as FilaCobro[];
}

/** Si el plan mensual (pago o piloto) está vigente: activo, o dado de baja pero con el mes todavía pago. */
function mensualVigente(filas: Fila[]) {
  const ahora = Date.now();
  return filas.find(
    (f) =>
      f.plan === "mensual" &&
      ((f.estado === "activa" &&
        (!f.hasta || new Date(f.hasta).getTime() + (f.proveedor === "piloto" ? 0 : DIAS_DE_GRACIA * DIA) > ahora)) ||
        (f.estado === "cancelada" && f.hasta !== null && new Date(f.hasta).getTime() > ahora)),
  );
}

// ─── El precio ───────────────────────────────────────────────────────────────────────────────────────────────

export async function precioMarca(): Promise<Precio> {
  const { data } = await base().from("planes").select("precio_usd, precio_uyu").eq("id", "marca").maybeSingle();
  const usd = data?.precio_usd == null ? null : `USD ${Number(data.precio_usd).toLocaleString("es-UY")}`;
  return { usd, pesos: data?.precio_uyu == null ? null : pesos(data.precio_uyu, "UYU") };
}

// ─── La marca ────────────────────────────────────────────────────────────────────────────────────────────────

/** El estado de una marca de la cuenta: pagada, pendiente (Abitab, Red Pagos), devuelta o sin pagar. */
export async function estadoMarca(usuario: string, marca: string | null): Promise<EstadoDeLaMarca> {
  const filas = await suscripcionesDe(usuario);
  // El plan mensual (o una cuenta piloto) desbloquea todas las marcas de la cuenta (caso 12)
  if (mensualVigente(filas)) return { estado: "pagada", desbloqueada: true };
  if (!marca) return { estado: "sin-pagar", desbloqueada: false };

  const deLaMarca = filas.filter((f) => f.plan === "marca" && f.marca === marca);
  if (deLaMarca.some((f) => f.estado === "activa")) return { estado: "pagada", desbloqueada: true };
  if (!deLaMarca.length) return { estado: "sin-pagar", desbloqueada: false };

  const ids = new Set(deLaMarca.map((f) => f.id));
  const cobros = (await cobrosDe(usuario)).filter((c) => c.suscripcion && ids.has(c.suscripcion));
  const ultimo = cobros[0];
  if (ultimo && DEVUELTO.has(ultimo.estado)) {
    return {
      estado: "devuelta",
      desbloqueada: false,
      devueltaEl: dia(ultimo.datos?.date_last_updated ?? ultimo.creado),
    };
  }
  if (cobros.some((c) => ESPERANDO.has(c.estado))) return { estado: "pendiente", desbloqueada: false };
  return { estado: "sin-pagar", desbloqueada: false };
}

// ─── La vuelta de Mercado Pago ───────────────────────────────────────────────────────────────────────────────

/**
 * Qué pasó con un pago al volver de Mercado Pago (/crear/cuenta?pago=<id de la suscripción>). Antes de contestar,
 * el servidor le pregunta a Mercado Pago (no al navegador) cómo quedó. Volver sin pagar nunca desbloquea (caso 04).
 */
export async function resultadoPago(usuario: string, id: string): Promise<ResultadoDelPago> {
  const { data } = await base()
    .from("suscripciones")
    .select("id, plan, estado, proveedor, hasta, prueba, marca, creado")
    .eq("id", id)
    .eq("usuario", usuario)
    .maybeSingle();
  const fila = data as Fila | null;
  if (!fila) return { resultado: "sin-pagar", plan: "marca" };
  const plan = fila.plan === "mensual" ? "mensual" : "marca";
  if (fila.estado === "activa") return { resultado: "aprobado", plan };

  // Si el aviso todavía no llegó, se le pregunta a Mercado Pago. Si falla la consulta, se sigue con lo que hay
  const estado = await confirmarCobro(usuario, id).catch(() => null);
  if (estado === "activa") return { resultado: "aprobado", plan };

  // Caso 05: esa marca ya estaba paga por otro pago (volvió atrás y abrió el pago otra vez). La pantalla dice
  // "Tu marca ya es tuya" en vez de invitar a pagar de nuevo
  const yaPagada =
    plan === "marca" && fila.marca
      ? (await suscripcionesDe(usuario)).some(
          (f) => f.id !== id && f.plan === "marca" && f.marca === fila.marca && f.estado === "activa",
        )
      : false;
  const marcaYaPagada = yaPagada || undefined;

  const cobros = (await cobrosDe(usuario)).filter((c) => c.suscripcion === id);
  const ultimo = cobros[0];
  if (!ultimo) return { resultado: "sin-pagar", plan, marcaYaPagada };
  // Mercado Pago dijo "aprobado" pero la suscripción todavía no quedó activa: unos segundos más. Si la marca ya
  // estaba paga, este segundo pago es repetido (la base no deja activar dos veces la misma marca)
  if (ultimo.estado === "approved") return { resultado: yaPagada ? "repetido" : "confirmando", plan };
  if (ESPERANDO.has(ultimo.estado)) return { resultado: "pendiente", plan, marcaYaPagada };
  return { resultado: "rechazado", plan, marcaYaPagada };
}

// ─── La suscripción ──────────────────────────────────────────────────────────────────────────────────────────

/** La suscripción "Tu marca andando" de la cuenta, como la muestra "Mi cuenta". */
export async function suscripcion(usuario: string): Promise<Suscripcion> {
  const filas = await suscripcionesDe(usuario);
  const ahora = Date.now();
  // La más nueva que no quedó a medio pagar
  const fila = filas.find((f) => f.plan === "mensual" && f.estado !== "pendiente");
  // Cuánto incluye cada mes y cuánto se usó: todavía no se cuenta (se decide en la reunión del jueves 3/12)
  const cupos: Suscripcion["cupos"] = [];
  if (!fila) return { estado: "ninguna", prueba: false, cupos };

  if (fila.estado === "pausada") return { estado: "pausada", prueba: fila.prueba, cupos };
  if (fila.estado === "cancelada") {
    return fila.hasta && new Date(fila.hasta).getTime() > ahora
      ? { estado: "baja", prueba: fila.prueba, activaHasta: dia(fila.hasta), cupos }
      : { estado: "ninguna", prueba: false, cupos };
  }

  // Activa. Si el último cobro del mes se rechazó, está en los días de gracia mientras Mercado Pago reintenta
  if (fila.proveedor === "mercadopago") {
    const cobros = (await cobrosDe(usuario)).filter((c) => c.suscripcion === fila.id);
    const ultimoBueno = cobros.find((c) => c.estado === "approved");
    const rechazados = cobros.filter(
      (c) => c.estado === "rejected" && (!ultimoBueno || c.creado > ultimoBueno.creado),
    );
    const primerRechazo = rechazados.at(-1);
    if (primerRechazo) {
      const pasaron = Math.floor((ahora - new Date(primerRechazo.creado).getTime()) / DIA);
      const quedan = DIAS_DE_GRACIA - pasaron;
      if (quedan <= 0) return { estado: "pausada", prueba: fila.prueba, cupos };
      return { estado: "fallida", prueba: fila.prueba, diasDeGracia: quedan, cupos };
    }
  }
  return {
    estado: "activa",
    prueba: fila.prueba,
    proximoCobro: fila.proveedor === "mercadopago" && fila.hasta ? dia(fila.hasta) : undefined,
    cupos,
  };
}

// ─── Las facturas ────────────────────────────────────────────────────────────────────────────────────────────

const CONCEPTOS: Record<string, string> = {
  marca: "Tu marca · pago único",
  mensual: "Tu marca andando",
  branderia: "BranderIA",
};

/**
 * Las facturas y notas de crédito de la cuenta, de la más nueva a la más vieja. Todavía no hay proveedor de
 * facturas electrónicas (C5): cada pago aprobado aparece "en camino", con su monto real y sin número ni PDF.
 */
export async function facturas(usuario: string): Promise<Factura[]> {
  const [filas, cobros] = await Promise.all([suscripcionesDe(usuario), cobrosDe(usuario)]);
  const plan = new Map(filas.map((f) => [f.id, f.plan]));
  const lista: Factura[] = [];
  for (const c of cobros) {
    if (c.estado !== "approved" && !DEVUELTO.has(c.estado)) continue;
    const concepto = CONCEPTOS[(c.suscripcion && plan.get(c.suscripcion)) || ""] ?? "BrandIA";
    if (DEVUELTO.has(c.estado)) {
      lista.push({
        id: `nc-${c.id}`,
        numero: null,
        tipo: "nota-de-credito",
        fecha: dia(c.datos?.date_last_updated ?? c.creado),
        concepto: `Devolución de ${concepto}`,
        monto: pesos(c.monto, c.moneda),
        estado: "en-camino",
        url: null,
      });
    }
    lista.push({
      id: `f-${c.id}`,
      numero: null,
      tipo: "factura",
      fecha: dia(c.datos?.date_approved ?? c.creado),
      concepto,
      monto: pesos(c.monto, c.moneda),
      estado: "en-camino",
      url: null,
    });
  }
  return lista.sort((a, b) => b.fecha.localeCompare(a.fecha));
}

/**
 * A dónde mandar a la persona para cambiar la tarjeta de su suscripción. Mercado Pago no da un link para eso:
 * el cambio se hace en las suscripciones de su propia cuenta de Mercado Pago.
 */
export function linkCambiarTarjeta() {
  return "https://www.mercadopago.com.uy/subscriptions";
}
