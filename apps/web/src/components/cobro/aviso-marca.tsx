import { buttonVariants } from "@build101/ui/components/button";
import { ArrowRight, Clock, RotateCcw } from "lucide-react";
import Link from "next/link";

import { fechaLarga } from "./fecha";

// Avisos del estado de la marca que no son "pagada" ni "sin pagar": pago pendiente (caso 02) y pago devuelto
// (caso 13). Van arriba del brandbook, en "Desbloqueá tu marca" y en "Mi cuenta". La devolución no es un error:
// se cuenta tranquila, con qué pasó y qué puede hacer ahora.

export function AvisoPendiente({ compacto = false }: { compacto?: boolean }) {
  return (
    <section role="status" className="flex items-start gap-3 rounded-[14px] border p-5">
      <Clock aria-hidden className="mt-0.5 size-5 shrink-0" />
      <div className="flex flex-col gap-1">
        <p className="font-semibold">Tu pago está pendiente.</p>
        <p className="text-[0.9375rem] text-muted-foreground">
          Tu marca se desbloquea sola cuando Mercado Pago acredite el pago (por ejemplo, si pagaste en Abitab o Red
          Pagos), y te avisamos por mail.{compacto ? "" : " Mientras tanto, la seguís viendo en vista previa. No tenés que pagar de nuevo."}
        </p>
      </div>
    </section>
  );
}

export function AvisoDevuelta({ el, conBoton = true }: { el?: string; conBoton?: boolean }) {
  return (
    <section role="status" className="flex flex-col gap-3 rounded-[14px] border p-5 sm:flex-row sm:items-start">
      <RotateCcw aria-hidden className="mt-0.5 size-5 shrink-0" />
      <div className="flex flex-col gap-1">
        <p className="font-semibold">Te devolvimos el pago de tu marca{el ? ` el ${fechaLarga(el)}` : ""}.</p>
        <p className="text-[0.9375rem] text-muted-foreground">
          Por eso tu marca volvió a la vista previa. La plata vuelve a tu tarjeta o a tu cuenta de Mercado Pago en los
          próximos días, según tu banco, y la nota de crédito te llega por mail. Lo que ya descargaste queda en tu compu.
        </p>
        {conBoton && (
          <Link
            href="/crear/desbloquear"
            className={`${buttonVariants({ variant: "outline", size: "lg" })} mt-2 self-start`}
          >
            Desbloquearla de nuevo <ArrowRight data-icon="inline-end" />
          </Link>
        )}
      </div>
    </section>
  );
}
