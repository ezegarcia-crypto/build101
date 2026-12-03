import { precioMarca } from "@/lib/pagos/cuenta";

// Cobros: el precio de "Tu marca" (dólares y lo que se cobra en pesos), de la tabla `planes`. No hace falta entrar. No usa IA.
export async function GET() {
  try {
    return Response.json(await precioMarca());
  } catch {
    return Response.json({ usd: null, pesos: null });
  }
}
