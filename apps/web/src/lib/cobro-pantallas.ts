import { PLANES } from "@/lib/planes";

// ⚠️ DE MENTIRA. Lo que las pantallas de cobro le preguntan al cobro de verdad (rama de Eze: Mercado Pago, webhook y
// Supabase). Hasta que Eze lo conecte, cada función devuelve datos de ejemplo, y las pantallas lo dicen con el cartel
// "en construcción" mientras COBRO_DE_MENTIRA sea true. Para conectarlo: reemplazar el cuerpo de cada función por la
// llamada real, dejando los mismos nombres y tipos, y poner COBRO_DE_MENTIRA en false. Nada más cambia en las
// pantallas. Este archivo no se publica en main con datos de ejemplo.
//
// Lo usan:
//   app/crear/desbloquear/        → precioDeLaMarca, pagarMarca, estadoDeLaMarca
//   components/cobro/vista-previa → estadoDeLaMarca (logo en baja resolución con marca de agua y descargas con candado)

/** true mientras estas funciones sean de mentira. Con el cobro conectado, false. */
export const COBRO_DE_MENTIRA = true;

export type Precio = {
  /** Cómo se muestra en dólares, por ejemplo "USD 19,99" */
  usd: string;
  /** Lo que se cobra de verdad en pesos, por ejemplo "$ 800". null si todavía no está fijado */
  pesos: string | null;
  /** true mientras los socios no cierren el precio (B1) */
  provisorio: boolean;
};

export type EstadoDeLaMarca = {
  /** Si la marca de esta persona ya está paga. Solo lo pone en true el aviso verificado de Mercado Pago (C4) */
  desbloqueada: boolean;
};

/** El precio del pago único de la marca ("Tu marca"). */
export async function precioDeLaMarca(): Promise<Precio> {
  const plan = PLANES.find((p) => p.id === "marca");
  return { usd: plan?.precio ?? "USD 19,99", pesos: "$ 800", provisorio: true };
}

/**
 * Si la marca que la persona tiene abierta ya está paga.
 * De verdad: lo dice Supabase (tabla de pagos), atado a la cuenta y a la marca, nunca el navegador.
 * De mentira: siempre sin pagar, salvo que en esta pestaña se simule el pago aprobado (para revisar las pantallas).
 */
export async function estadoDeLaMarca(): Promise<EstadoDeLaMarca> {
  let simulada = false;
  try {
    simulada = sessionStorage.getItem(CLAVE_SIMULADA) === "1";
  } catch {}
  return { desbloqueada: simulada };
}

/**
 * Arranca el pago de la marca y devuelve a dónde mandar a la persona.
 * De verdad: crea la preferencia de Checkout Pro y devuelve su init_point (la página de pago de Mercado Pago).
 * Mercado Pago después la devuelve a /crear/pago/aprobado, /pendiente o /rechazado.
 * De mentira: manda directo a la pantalla de pago aprobado, sin cobrar.
 */
export async function pagarMarca(): Promise<{ url: string }> {
  await new Promise((r) => setTimeout(r, 900));
  return { url: "/crear/pago/aprobado" };
}

/** Solo para la mentira: la pestaña donde se "pagó" ve la marca desbloqueada. Se borra con el cobro real. */
export const CLAVE_SIMULADA = "brandia:cobro-de-mentira";
