import { facturas } from "@/lib/pagos/cuenta";
import { conCuenta } from "@/lib/pagos/ruta";

// Cobros: las facturas y notas de crédito de la cuenta. No usa IA.
export async function GET() {
  return conCuenta("facturas", (u) => facturas(u.id));
}
