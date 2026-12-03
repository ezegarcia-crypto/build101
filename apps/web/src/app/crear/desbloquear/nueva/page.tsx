import type { Metadata } from "next";

import { DesbloquearNueva } from "./desbloquear-nueva";

export const metadata: Metadata = {
  title: "Desbloqueá tu marca (prueba) · BrandIA",
  robots: { index: false, follow: false },
};

// PRUEBA ESTÉTICA (rama prueba-estetica): la versión nueva de /crear/desbloquear, para compararla con la actual
// en /crear/desbloquear/comparar. No tiene links desde la app y no se mergea sin decidirlo.
export default function Pagina() {
  return <DesbloquearNueva />;
}
