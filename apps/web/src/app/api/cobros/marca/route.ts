import { estadoMarca } from "@/lib/pagos/cuenta";
import { conCuenta, esId } from "@/lib/pagos/ruta";

// Cobros: el estado de una marca de la cuenta (pagada, pendiente, devuelta o sin pagar). No usa IA.
// Entra: ?marca=<id de la marca en la cuenta>. Sale: { estado, desbloqueada, devueltaEl? }.
export async function GET(req: Request) {
  const marca = new URL(req.url).searchParams.get("marca");
  return conCuenta("estado de la marca", (u) => estadoMarca(u.id, esId(marca) ? marca : null));
}
