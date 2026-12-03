// Lo que las pantallas de cobro le preguntan al cobro de verdad (Mercado Pago, su aviso y Supabase). Corre en la
// pantalla: cada función le pide a una ruta de /api/cobros, que lee la cuenta de quien entró (lib/pagos/cuenta.ts).
// Nada de esto le cree al navegador: "pagada" lo escribe el aviso verificado de Mercado Pago o el servidor después
// de preguntarle a Mercado Pago. Los datos de ejemplo de abajo quedan solo para /crear/muestra-cobro, que con
// COBRO_DE_MENTIRA en false ya no se muestra. Mientras COBRO_DE_MENTIRA sea true, estadoDeLaMarca() devuelve el estado
// simulado en la muestra y "Comprar mi marca" queda desactivado.
//
// Las pantallas (components/cobro/) reciben estos datos por props: "Mi cuenta" de Eze llama a estas funciones y
// les pasa el resultado. Los casos son los de equipo/pruebas-cobro.md (rama panel-cobros, de Rodrigo).
//
// Lo usan:
//   app/crear/desbloquear/          → precioDeLaMarca, pagarMarca, estadoDeLaMarca
//   app/crear/muestra-cobro/        → todo (la muestra de cada caso, solo mientras sea de mentira)
//   components/cobro/vista-previa   → estadoDeLaMarca (logo en baja con marca de agua y descargas con candado)
//   components/cobro/resultado-pago → resultadoDelPago, pagarMarca, pagarSuscripcion (al volver de Mercado Pago)
//   components/cobro/suscripcion    → miSuscripcion, darDeBaja, cambiarTarjeta
//   components/cobro/facturas       → misFacturas

/**
 * true mientras estas funciones sean de mentira. Con el cobro conectado, false.
 * Vuelve a true en beta-integracion (diciembre): en Vercel todavía no están las claves de Mercado Pago, y con false
 * "Comprar mi marca" daría error y todos verían su logo con marca de agua. Se pone en false cuando estén las claves.
 */
export const COBRO_DE_MENTIRA = true;

/**
 * true mientras los socios no cierren qué incluye cada mes de "Tu marca andando" (B1): cuántos posteos,
 * historias y reels. La suscripción muestra "Cantidades de ejemplo". Se pone en false cuando miSuscripcion()
 * devuelva las cantidades del plan cerrado, aunque el cobro siga de mentira.
 */
export const CANTIDADES_DE_EJEMPLO = true;

// --- Cómo se habla con /api/cobros -------------------------------------------------------------------------

/** El id de la marca abierta en esta pestaña, en la cuenta (lo deja lib/marcas-cuenta.ts al guardarla o abrirla). */
function marcaAbierta() {
  try {
    return sessionStorage.getItem("brandia:cuenta-marca");
  } catch {
    return null;
  }
}

/** A dónde ir para entrar a la cuenta y volver a la página de ahora. */
const paraEntrar = () => `/ingresar?volver=${encodeURIComponent(window.location.pathname + window.location.search)}`;

async function pedir<T>(ruta: string, opciones?: RequestInit): Promise<T> {
  const r = await fetch(ruta, { cache: "no-store", ...opciones });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(d?.error ?? "No pudimos hablar con el cobro."), { cuenta: Boolean(d?.cuenta) });
  return d as T;
}

/** Manda a pagar un plan. Sin cuenta, o con la marca sin guardar en la cuenta, lleva a entrar. */
async function pagar(plan: "marca" | "mensual"): Promise<{ url: string }> {
  try {
    return await pedir<{ url: string }>("/api/cobros/suscribir", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ plan, marca: marcaAbierta() }),
    });
  } catch (e) {
    if ((e as { cuenta?: boolean }).cuenta) return { url: paraEntrar() };
    throw e;
  }
}

// --- Tipos -----------------------------------------------------------------

export type Precio = {
  /** Cómo se muestra en dólares, por ejemplo "USD 19,99". null mientras los socios no lo cierren (B1) */
  usd: string | null;
  /** Lo que se cobra de verdad en pesos, por ejemplo "$ 800". null si todavía no está fijado */
  pesos: string | null;
};

/**
 * El estado de la marca que la persona tiene abierta.
 * - sin-pagar: vista previa (también si volvió de Mercado Pago sin pagar: caso 04)
 * - pendiente: pagó con algo que se acredita después, como Abitab o Red Pagos (caso 02)
 * - pagada: el aviso verificado de Mercado Pago llegó (casos 01 y 12)
 * - devuelta: se le devolvió el pago y volvió a la vista previa (caso 13)
 */
export type EstadoMarca = "sin-pagar" | "pendiente" | "pagada" | "devuelta";

export type EstadoDeLaMarca = {
  estado: EstadoMarca;
  /** true solo si está pagada. Solo lo pone el aviso verificado de Mercado Pago (C4), nunca la vuelta del pago */
  desbloqueada: boolean;
  /** Si está devuelta: cuándo (ISO, AAAA-MM-DD) */
  devueltaEl?: string;
};

/**
 * Lo que pasó con un pago, para el mensaje al volver de Mercado Pago (/crear/cuenta?pago=…).
 * - confirmando: Mercado Pago dijo "aprobado" pero el aviso verificado todavía no llegó (unos segundos)
 * - sin-pagar: volvió sin pagar (caso 04)
 * - repetido: entró un segundo pago de una marca que ya estaba paga (caso 05). Se devuelve y va a "Para revisar"
 *   del panel de Rodrigo
 */
export type Resultado = "aprobado" | "confirmando" | "pendiente" | "rechazado" | "sin-pagar" | "repetido";

export type ResultadoDelPago = {
  resultado: Resultado;
  /** Qué se pagó: la marca (pago único) o la suscripción */
  plan: "marca" | "mensual";
  /**
   * Caso 05: la marca ya estaba paga antes de este intento (por ejemplo, volvió atrás y abrió el pago otra vez).
   * Con "rechazado" o "sin-pagar", la pantalla dice "Tu marca ya es tuya" y no invita a pagar.
   */
  marcaYaPagada?: boolean;
};

/** Lo que incluye cada mes de la suscripción y cuánto se usó. Los números los define B1 */
export type Cupo = { que: "Posteos" | "Historias" | "Reels"; incluye: number; usado: number };

/**
 * La suscripción "Tu marca andando".
 * - activa: se cobra sola cada mes (caso 08)
 * - baja: se dio de baja; sigue andando hasta activaHasta y no se cobra más (caso 09)
 * - fallida: falló el cobro del mes; está en días de gracia (caso 11)
 * - pausada: pasaron los días de gracia sin cobrar
 * - ninguna: no tiene
 */
export type Suscripcion = {
  estado: "activa" | "baja" | "fallida" | "pausada" | "ninguna";
  /** Modo prueba de Mercado Pago: no se cobra de verdad */
  prueba: boolean;
  /** Si está activa: la fecha del próximo cobro (ISO) */
  proximoCobro?: string;
  /** Si está dada de baja: hasta cuándo sigue andando (ISO) */
  activaHasta?: string;
  /** Si el cobro falló: cuántos días de gracia le quedan antes de pausarse */
  diasDeGracia?: number;
  /** Lo del mes en curso */
  cupos: Cupo[];
};

/**
 * Una factura (e-ticket) o una nota de crédito (la factura al revés, cuando se devuelve un pago).
 * - en-camino: el pago está bien, la factura todavía no salió (si el proveedor falla, se reintenta: caso 14)
 */
export type Factura = {
  id: string;
  /** Número del comprobante, por ejemplo "e-Ticket A-1023". null mientras está en camino */
  numero: string | null;
  tipo: "factura" | "nota-de-credito";
  fecha: string;
  concepto: string;
  /** El monto cobrado tal como sale en la factura. null si todavía no hay precios cerrados */
  monto: string | null;
  estado: "emitida" | "en-camino";
  /** El PDF del comprobante. null mientras está en camino */
  url: string | null;
};

// --- Funciones (las que reemplaza Eze) -----------------------------------------

/** El precio del pago único de la marca ("Tu marca"). Sin precio cerrado, usd es null y no se muestra número. */
export async function precioDeLaMarca(): Promise<Precio> {
  return pedir<Precio>("/api/cobros/precio").catch(() => ({ usd: null, pesos: null }));
}

/**
 * El estado de la marca que la persona tiene abierta.
 * Lo dice Supabase, atado a la cuenta y a la marca abierta en esta pestaña, nunca el navegador.
 */
export async function estadoDeLaMarca(): Promise<EstadoDeLaMarca> {
  // Mientras sea de mentira, el estado que simuló el equipo en /crear/muestra-cobro (como en main)
  if (COBRO_DE_MENTIRA) {
    const estado = leerSimulado() ?? "sin-pagar";
    return { estado, desbloqueada: estado === "pagada", devueltaEl: estado === "devuelta" ? EJEMPLO_FECHAS.devuelta : undefined };
  }
  const marca = marcaAbierta();
  return pedir<EstadoDeLaMarca>(`/api/cobros/marca${marca ? `?marca=${encodeURIComponent(marca)}` : ""}`).catch(
    // Sin cuenta o sin respuesta: bloqueada (nunca se desbloquea por las dudas)
    () => ({ estado: "sin-pagar", desbloqueada: false }),
  );
}

/**
 * Arranca el pago de la marca y devuelve a dónde mandar a la persona.
 * Crea la preferencia de Checkout Pro y devuelve su init_point. Mercado Pago la devuelve a /crear/cuenta?pago=…,
 * donde va la pieza <ResultadoDelPago>. Si esa marca ya está pagada, no crea otro cobro: lleva a la cuenta (caso 05).
 */
export async function pagarMarca(): Promise<{ url: string }> {
  return pagar("marca");
}

/** Lo mismo para la suscripción: el init_point de la suscripción de Mercado Pago. */
export async function pagarSuscripcion(): Promise<{ url: string }> {
  return pagar("mensual");
}

/** Qué pasó con el pago `id` (el ?pago=… de la vuelta): la fila del pago en Supabase, confirmada con Mercado Pago. */
export async function resultadoDelPago(id: string): Promise<ResultadoDelPago> {
  return pedir<ResultadoDelPago>(`/api/cobros/resultado?id=${encodeURIComponent(id)}`);
}

/** La suscripción de la cuenta. */
export async function miSuscripcion(): Promise<Suscripcion> {
  return pedir<Suscripcion>("/api/cobros/suscripcion");
}

/**
 * Da de baja la suscripción (un clic más la confirmación).
 * Cancela la suscripción en Mercado Pago y guarda la baja. Devuelve hasta cuándo sigue andando.
 */
export async function darDeBaja(): Promise<{ activaHasta: string }> {
  const { activaHasta } = await pedir<{ activaHasta: string | null }>("/api/cobros/cancelar", { method: "POST" });
  if (!activaHasta) throw new Error("No había una suscripción para dar de baja.");
  return { activaHasta };
}

/** Para cambiar la tarjeta cuando falló el cobro: las suscripciones de la cuenta de Mercado Pago de la persona. */
export async function cambiarTarjeta(): Promise<{ url: string }> {
  return pedir<{ url: string }>("/api/cobros/tarjeta", { method: "POST" });
}

/** Las facturas y notas de crédito de la cuenta, de la más nueva a la más vieja. */
export async function misFacturas(): Promise<Factura[]> {
  return pedir<Factura[]>("/api/cobros/facturas");
}

// --- Datos de ejemplo: solo para /crear/muestra-cobro (no se muestra con el cobro conectado) -------------------

/** Solo para la mentira: el estado de la marca que se simula en esta pestaña. Se borra con el cobro real. */
export const CLAVE_SIMULADA = "brandia:cobro-de-mentira";

function leerSimulado(): EstadoMarca | null {
  try {
    const v = sessionStorage.getItem(CLAVE_SIMULADA);
    if (v === "sin-pagar" || v === "pendiente" || v === "pagada" || v === "devuelta") return v;
  } catch {}
  return null;
}

/** Simula un estado de la marca en esta pestaña (desde la muestra). */
export function simularEstado(estado: EstadoMarca) {
  try {
    sessionStorage.setItem(CLAVE_SIMULADA, estado);
  } catch {}
}

/**
 * Si el brandbook se muestra como vista previa (logo en baja con marca de agua y descargas con candado).
 * Con el cobro de verdad, siempre: lo decide estadoDeLaMarca(). Mientras sea de mentira, solo si el equipo simuló
 * un estado en esta pestaña desde /crear/muestra-cobro. Si no, la marca se ve y se descarga entera, como antes
 * del cobro: nadie puede pagar todavía, así que nadie queda trabado.
 */
export function vistaPreviaActiva(): boolean {
  return !COBRO_DE_MENTIRA || leerSimulado() !== null;
}

const enDias = (dias: number) => {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  return d.toISOString().slice(0, 10);
};

export const EJEMPLO_FECHAS = { proximoCobro: enDias(24), devuelta: enDias(-2), hoy: enDias(0), haceUnMes: enDias(-6) };

const CUPOS_EJEMPLO: Cupo[] = [
  { que: "Posteos", incluye: 12, usado: 5 },
  { que: "Historias", incluye: 12, usado: 8 },
  { que: "Reels", incluye: 4, usado: 1 },
];

export const EJEMPLO_SUSCRIPCION: Record<"activa" | "prueba" | "baja" | "fallida" | "ninguna", Suscripcion> = {
  activa: { estado: "activa", prueba: false, proximoCobro: EJEMPLO_FECHAS.proximoCobro, cupos: CUPOS_EJEMPLO },
  prueba: { estado: "activa", prueba: true, proximoCobro: EJEMPLO_FECHAS.proximoCobro, cupos: CUPOS_EJEMPLO },
  baja: { estado: "baja", prueba: false, activaHasta: EJEMPLO_FECHAS.proximoCobro, cupos: CUPOS_EJEMPLO },
  fallida: { estado: "fallida", prueba: false, diasDeGracia: 5, cupos: CUPOS_EJEMPLO },
  ninguna: { estado: "ninguna", prueba: false, cupos: [] },
};

export const EJEMPLO_FACTURAS: Factura[] = [
  {
    id: "f3",
    numero: null,
    tipo: "factura",
    fecha: EJEMPLO_FECHAS.hoy,
    concepto: "Tu marca andando · primer mes",
    monto: null,
    estado: "en-camino",
    url: null,
  },
  {
    id: "f2",
    numero: "e-Ticket A-0002",
    tipo: "nota-de-credito",
    fecha: EJEMPLO_FECHAS.devuelta,
    concepto: "Devolución de Tu marca",
    monto: null,
    estado: "emitida",
    url: "#",
  },
  {
    id: "f1",
    numero: "e-Ticket A-0001",
    tipo: "factura",
    fecha: EJEMPLO_FECHAS.haceUnMes,
    concepto: "Tu marca · pago único",
    monto: null,
    estado: "emitida",
    url: "#",
  },
];
