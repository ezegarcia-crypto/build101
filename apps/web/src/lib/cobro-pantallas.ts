// ⚠️ DE MENTIRA. Lo que las pantallas de cobro le preguntan al cobro de verdad (rama de Eze: Mercado Pago, webhook y
// Supabase). Hasta que Eze lo conecte, cada función devuelve datos de ejemplo, y las pantallas lo dicen con el cartel
// "en construcción" mientras COBRO_DE_MENTIRA sea true. Para conectarlo: reemplazar el cuerpo de cada función por la
// llamada real, dejando los mismos nombres y tipos, y poner COBRO_DE_MENTIRA en false. Nada más cambia en las
// pantallas. Este archivo no se publica en main con datos de ejemplo.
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

/** true mientras estas funciones sean de mentira. Con el cobro conectado, false. */
export const COBRO_DE_MENTIRA = true;

/**
 * true mientras los socios no cierren qué incluye cada mes de "Tu marca andando" (B1): cuántos posteos,
 * historias y reels. La suscripción muestra "Cantidades de ejemplo". Se pone en false cuando miSuscripcion()
 * devuelva las cantidades del plan cerrado, aunque el cobro siga de mentira.
 */
export const CANTIDADES_DE_EJEMPLO = true;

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
  return { usd: null, pesos: null };
}

/**
 * El estado de la marca que la persona tiene abierta.
 * De verdad: lo dice Supabase, atado a la cuenta y a la marca, nunca el navegador.
 * De mentira: sin pagar, salvo que en esta pestaña se simule otro estado desde /crear/muestra-cobro.
 */
export async function estadoDeLaMarca(): Promise<EstadoDeLaMarca> {
  const estado = simulado();
  return {
    estado,
    desbloqueada: estado === "pagada",
    devueltaEl: estado === "devuelta" ? EJEMPLO_FECHAS.devuelta : undefined,
  };
}

/**
 * Arranca el pago de la marca y devuelve a dónde mandar a la persona.
 * De verdad: crea la preferencia de Checkout Pro y devuelve su init_point. Mercado Pago la devuelve a
 * /crear/cuenta?pago=… (rama de Eze), donde va la pieza <ResultadoDelPago>.
 * De mentira: manda a la muestra del caso 01, sin cobrar.
 */
export async function pagarMarca(): Promise<{ url: string }> {
  await esperar();
  return { url: "/crear/muestra-cobro#caso-01" };
}

/** Lo mismo para la suscripción: de verdad, el init_point de la suscripción de Mercado Pago. */
export async function pagarSuscripcion(): Promise<{ url: string }> {
  await esperar();
  return { url: "/crear/muestra-cobro#caso-08" };
}

/** Qué pasó con el pago `id` (el ?pago=… de la vuelta). De verdad: la fila del pago en Supabase. */
export async function resultadoDelPago(id: string): Promise<ResultadoDelPago> {
  void id;
  return { resultado: "confirmando", plan: "marca" };
}

/** La suscripción de la cuenta. */
export async function miSuscripcion(): Promise<Suscripcion> {
  return EJEMPLO_SUSCRIPCION.activa;
}

/**
 * Da de baja la suscripción (un clic más la confirmación).
 * De verdad: cancela la suscripción en Mercado Pago y guarda la baja. Devuelve hasta cuándo sigue andando.
 */
export async function darDeBaja(): Promise<{ activaHasta: string }> {
  await esperar();
  return { activaHasta: EJEMPLO_FECHAS.proximoCobro };
}

/** Para cambiar la tarjeta cuando falló el cobro. De verdad: el link de Mercado Pago para actualizar el medio de pago. */
export async function cambiarTarjeta(): Promise<{ url: string }> {
  await esperar();
  return { url: "/crear/muestra-cobro#caso-08" };
}

/** Las facturas y notas de crédito de la cuenta, de la más nueva a la más vieja. */
export async function misFacturas(): Promise<Factura[]> {
  return EJEMPLO_FACTURAS;
}

// --- Datos de ejemplo (se borran al conectar) -------------------------------------

/** Solo para la mentira: el estado de la marca que se simula en esta pestaña. Se borra con el cobro real. */
export const CLAVE_SIMULADA = "brandia:cobro-de-mentira";

function leerSimulado(): EstadoMarca | null {
  try {
    const v = sessionStorage.getItem(CLAVE_SIMULADA);
    if (v === "sin-pagar" || v === "pendiente" || v === "pagada" || v === "devuelta") return v;
  } catch {}
  return null;
}

function simulado(): EstadoMarca {
  return leerSimulado() ?? "sin-pagar";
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

const esperar = () => new Promise((r) => setTimeout(r, 900));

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
