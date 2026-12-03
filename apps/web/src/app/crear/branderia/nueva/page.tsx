import type { Metadata } from "next";

import { BranderiaNueva } from "@/components/branderia/branderia-nueva";

export const metadata: Metadata = {
  title: "Tus productos (prueba) · BranderIA",
  robots: { index: false, follow: false },
};

// PRUEBA ESTÉTICA (rama prueba-estetica): la versión nueva de /crear/branderia, para compararla en /crear/comparar.
export default function Productos() {
  return <BranderiaNueva />;
}
