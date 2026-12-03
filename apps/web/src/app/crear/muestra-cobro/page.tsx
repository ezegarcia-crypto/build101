import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { COBRO_DE_MENTIRA } from "@/lib/cobro-pantallas";

import { Muestra } from "./muestra";

export const metadata: Metadata = {
  title: "Muestra del cobro · BrandIA",
  robots: { index: false, follow: false },
};

// Solo para el equipo: cada caso de equipo/pruebas-cobro.md (rama panel-cobros) con su pantalla y su mensaje, con
// los datos de ejemplo de lib/cobro-pantallas.ts. No tiene links desde la app. Con el cobro conectado
// (COBRO_DE_MENTIRA en false) deja de existir.
export default function Pagina() {
  if (!COBRO_DE_MENTIRA) notFound();
  return <Muestra />;
}
