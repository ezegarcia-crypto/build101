import { usuarioActual } from "@/lib/suscripcion-activa";

// Lo común a las rutas de /api/cobros que leen la cuenta: hay que haber entrado, y si algo falla se contesta un
// error corto (el detalle queda en el registro del servidor). Nunca usa IA.
export async function conCuenta<T>(nombre: string, hacer: (usuario: { id: string; mail: string | null }) => Promise<T>) {
  const usuario = await usuarioActual();
  if (!usuario) return Response.json({ error: "Entrá a tu cuenta.", cuenta: true }, { status: 401 });
  try {
    return Response.json(await hacer(usuario), { headers: { "cache-control": "no-store" } });
  } catch (e) {
    console.error(`[cobros] ${nombre}:`, e instanceof Error ? e.message : e);
    return Response.json({ error: "No pudimos leer tu cuenta. Probá de nuevo en un rato." }, { status: 502 });
  }
}

export const esId = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f-]{36}$/.test(v);
