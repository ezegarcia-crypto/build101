import { resultadoPago } from "@/lib/pagos/cuenta";
import { conCuenta, esId } from "@/lib/pagos/ruta";

// Cobros: qué pasó con un pago al volver de Mercado Pago. El servidor se lo pregunta a Mercado Pago. No usa IA.
// Entra: ?id=<el ?pago= de la vuelta>. Sale: { resultado, plan }.
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id");
  if (!esId(id)) return Response.json({ error: "No entendimos el pedido." }, { status: 400 });
  return conCuenta("resultado del pago", (u) => resultadoPago(u.id, id));
}
