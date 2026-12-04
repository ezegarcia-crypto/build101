import { COBROS_EJEMPLO, COSTO_IA_EJEMPLO, FACTURAS_EJEMPLO, SUSCRIPCIONES_EJEMPLO } from "@/lib/admin/cobros-ejemplo";
import { supabaseServicio } from "@/lib/supabase/servicio";

// Lo que muestra el panel de cobros (/admin/cobros). Los tipos copian las tablas de Eze (apps/web/supabase/cuentas.sql,
// rama claude/cuentas-y-cobros): `suscripciones` y `cobros` (se llama así porque `pagos` ya es el registro de gastos
// del equipo de /costos). Lo marcado "A CONFIRMAR CON EZE" todavía no existe en la base: las facturas (C5), sus
// reintentos y el costo de IA de cada cuenta.
//
// Lee las tablas de verdad con la clave de servicio. Solo en la compu sin base conectada muestra los datos de
// ejemplo (lib/admin/cobros-ejemplo.ts). Las facturas y el costo de IA por cuenta todavía no están en la base: hasta
// que haya proveedor de facturas electrónicas, cada cobro aprobado figura como "Factura pendiente".

export type Plan = "marca" | "mensual" | "branderia";

export const PLANES: Record<Plan, string> = {
  marca: "Tu marca",
  mensual: "Tu marca andando",
  branderia: "BranderIA",
};

/** Tabla `suscripciones`, más el mail de `perfiles` para saber quién es. */
export type Suscripcion = {
  id: string;
  usuario: string;
  mail: string | null;
  plan: Plan;
  creado: string;
  actualizado: string;
  estado: "pendiente" | "activa" | "pausada" | "cancelada";
  proveedor: "mercadopago" | "piloto";
  proveedor_id: string | null;
  hasta: string | null;
  prueba: boolean;
  nota: string | null;
};

/** Tabla `cobros`: cada pago que avisa Mercado Pago (el primero y los de cada mes). */
export type Cobro = {
  id: number;
  creado: string;
  usuario: string | null;
  mail: string | null;
  suscripcion: string | null;
  proveedor: string;
  proveedor_id: string;
  /** Tal cual lo dice Mercado Pago: approved, pending, in_process, rejected, refunded, charged_back, cancelled… */
  estado: string;
  monto: number | null;
  moneda: string | null;
  prueba: boolean;
};

/** A CONFIRMAR CON EZE: la factura (e-ticket) de cada cobro aprobado y sus reintentos si falló. */
export type Factura = {
  cobro: number;
  estado: "emitida" | "pendiente" | "fallo";
  numero: string | null;
  intentos: number;
  ultimo_intento: string | null;
  error: string | null;
};

export type PanelCobros = {
  /** "ejemplo" mientras no estén las tablas: la pantalla lo avisa arriba de todo. */
  origen: "ejemplo" | "base";
  suscripciones: Suscripcion[];
  cobros: Cobro[];
  facturas: Factura[];
  /** A CONFIRMAR CON EZE: lo que costó la IA de cada cuenta, en dólares. Hoy /costos lo mide por navegador. */
  costoIA: Record<string, number>;
};

export const ESTADOS_COBRO: Record<string, { texto: string; tipo: "ok" | "espera" | "mal" | "devuelto" }> = {
  approved: { texto: "Aprobado", tipo: "ok" },
  authorized: { texto: "Autorizado", tipo: "espera" },
  pending: { texto: "Pendiente", tipo: "espera" },
  in_process: { texto: "En revisión", tipo: "espera" },
  in_mediation: { texto: "En disputa", tipo: "mal" },
  rejected: { texto: "Rechazado", tipo: "mal" },
  cancelled: { texto: "Cancelado", tipo: "mal" },
  refunded: { texto: "Devuelto", tipo: "devuelto" },
  charged_back: { texto: "Contracargo", tipo: "devuelto" },
};

export function estadoCobro(estado: string) {
  return ESTADOS_COBRO[estado] ?? { texto: estado, tipo: "espera" as const };
}

const LIMITE = 1000;

export async function leerPanelCobros(): Promise<PanelCobros> {
  const s = supabaseServicio();
  if (!s) {
    return {
      origen: "ejemplo",
      suscripciones: SUSCRIPCIONES_EJEMPLO,
      cobros: COBROS_EJEMPLO,
      facturas: FACTURAS_EJEMPLO,
      costoIA: COSTO_IA_EJEMPLO,
    };
  }

  const [sus, cob] = await Promise.all([
    s
      .from("suscripciones")
      .select("id, usuario, plan, creado, actualizado, estado, proveedor, proveedor_id, hasta, prueba, nota")
      .order("creado", { ascending: false })
      .limit(LIMITE),
    s
      .from("cobros")
      .select("id, creado, usuario, suscripcion, proveedor, proveedor_id, estado, monto, moneda, prueba")
      .order("creado", { ascending: false })
      .limit(LIMITE),
  ]);
  if (sus.error) throw new Error(`No se pudieron leer las suscripciones: ${sus.error.message}`);
  if (cob.error) throw new Error(`No se pudieron leer los cobros: ${cob.error.message}`);

  // El mail de cada cuenta sale de `perfiles`
  const usuarios = [...new Set([...sus.data, ...cob.data].map((f) => f.usuario).filter((u): u is string => !!u))];
  const mailDe = new Map<string, string | null>();
  for (let i = 0; i < usuarios.length; i += 200) {
    const { data, error } = await s.from("perfiles").select("id, mail").in("id", usuarios.slice(i, i + 200));
    if (error) throw new Error(`No se pudieron leer los mails de las cuentas: ${error.message}`);
    for (const p of data) mailDe.set(p.id, p.mail);
  }
  const mail = (u: string | null) => (u ? (mailDe.get(u) ?? null) : null);

  return {
    origen: "base",
    suscripciones: sus.data.map((f) => ({ ...f, mail: mail(f.usuario) }) as Suscripcion),
    cobros: cob.data.map((f) => ({ ...f, monto: f.monto === null ? null : Number(f.monto), mail: mail(f.usuario) }) as Cobro),
    facturas: [],
    costoIA: {},
  };
}
