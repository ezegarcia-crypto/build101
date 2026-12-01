import { linkCambiarTarjeta } from "@/lib/pagos/cuenta";
import { conCuenta } from "@/lib/pagos/ruta";

// Cobros: a dónde ir para cambiar la tarjeta de la suscripción (las suscripciones de la cuenta de Mercado Pago de
// la persona). No usa IA. Sale: { url }.
export async function POST() {
  return conCuenta("cambiar tarjeta", async () => ({ url: linkCambiarTarjeta() }));
}
