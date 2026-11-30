import type { Metadata } from "next";

import { Desbloquear } from "./desbloquear";

export const metadata: Metadata = {
  title: "Desbloqueá tu marca · BrandIA",
  description: "Qué es gratis, qué se paga y cuánto cuesta llevarte tu marca.",
};

// Lo gratis y lo pago (B2 del plan de la beta). Acá llega quien terminó la prueba gratis o toca "Desbloquear mi
// marca" en el brandbook. Muestra su propia marca en vista previa, qué incluye pagar, el precio y el botón.
// Todo lo del cobro sale de lib/cobro-pantallas.ts (de mentira hasta que Eze lo conecte).
export default function Pagina() {
  return <Desbloquear />;
}
