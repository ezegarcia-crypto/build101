import { suscripcion } from "@/lib/pagos/cuenta";
import { conCuenta } from "@/lib/pagos/ruta";

// Cobros: la suscripción "Tu marca andando" de la cuenta, como la muestra "Mi cuenta". No usa IA.
export async function GET() {
  return conCuenta("suscripción", (u) => suscripcion(u.id));
}
