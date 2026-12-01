import type { Metadata } from "next";

import { Comparar } from "./comparar";

export const metadata: Metadata = {
  title: "Comparar pantallas · BrandIA",
  robots: { index: false, follow: false },
};

// PRUEBA ESTÉTICA (rama prueba-estetica): cada pantalla como está ahora y la propuesta, lado a lado.
export default function Pagina() {
  return <Comparar />;
}
