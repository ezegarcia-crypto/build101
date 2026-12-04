import type { Metadata } from "next";

import { Carga } from "./carga";

export const metadata: Metadata = {
  title: "Pantalla de carga (prueba) · BrandIA",
  robots: { index: false, follow: false },
};

// PRUEBA ESTÉTICA (rama prueba-estetica): la espera de "Estamos armando tu marca", como es ahora (?v=ahora) y con
// la B de tarjetas (?v=nueva). Nada llama a la IA: la espera se simula con los botones de abajo.
export default async function Pagina({ searchParams }: { searchParams: Promise<{ v?: string }> }) {
  const { v } = await searchParams;
  return <Carga nueva={v !== "ahora"} />;
}
