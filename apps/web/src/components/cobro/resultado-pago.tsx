"use client";

import { Button, buttonVariants } from "@build101/ui/components/button";
import { ArrowRight, Check, Clock, RotateCcw, X } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";

import { pagarMarca, pagarSuscripcion, type Resultado, type ResultadoDelPago } from "@/lib/cobro-pantallas";

// El mensaje al volver de Mercado Pago (casos 01 a 04 de equipo/pruebas-cobro.md). Va arriba de "Mi cuenta"
// (/crear/cuenta?pago=…, rama de Eze): <ResultadoDelPago {...await resultadoDelPago(id)} />.
// Regla: nunca dice "listo" si el aviso verificado de Mercado Pago no llegó. Hasta entonces, "confirmando".

type Texto = { titulo: string; clave: string; texto: string };

const TEXTOS: Record<Resultado, Record<ResultadoDelPago["plan"], Texto>> = {
  aprobado: {
    marca: {
      titulo: "Listo, tu marca",
      clave: "es tuya.",
      texto:
        "Ya podés descargar el logo en alta, todos los archivos y el brandbook en PDF. La factura te llega por mail y queda abajo, en tus facturas.",
    },
    mensual: {
      titulo: "Tu suscripción",
      clave: "está activa.",
      texto:
        "Tu marca queda desbloqueada y cada mes BrandIA te arma los contenidos. La factura te llega por mail y queda abajo, en tus facturas.",
    },
  },
  confirmando: {
    marca: {
      titulo: "Estamos confirmando",
      clave: "tu pago.",
      texto:
        "Mercado Pago nos avisa en unos segundos. Apenas llega el aviso, tu marca se desbloquea sola: no hace falta que pagues de nuevo ni que recargues.",
    },
    mensual: {
      titulo: "Estamos confirmando",
      clave: "tu suscripción.",
      texto:
        "Mercado Pago nos avisa en unos segundos. Apenas llega el aviso, se activa sola: no hace falta que pagues de nuevo ni que recargues.",
    },
  },
  pendiente: {
    marca: {
      titulo: "Tu pago está",
      clave: "pendiente.",
      texto:
        "Si elegiste pagar en Abitab o Red Pagos, tu marca se desbloquea sola cuando Mercado Pago acredite el pago, y te avisamos por mail. Mientras tanto, la seguís viendo en vista previa. No tenés que hacer nada más.",
    },
    mensual: {
      titulo: "Tu pago está",
      clave: "pendiente.",
      texto:
        "Tu suscripción se activa sola cuando Mercado Pago acredite el pago, y te avisamos por mail. No tenés que hacer nada más.",
    },
  },
  rechazado: {
    marca: {
      titulo: "No se pudo hacer",
      clave: "el pago.",
      texto:
        "No se te cobró nada. Puede pasar por la tarjeta, el saldo o un dato mal escrito. Probá con otra tarjeta u otro medio de pago: tu marca te espera igual.",
    },
    mensual: {
      titulo: "No se pudo hacer",
      clave: "el pago.",
      texto:
        "No se te cobró nada y la suscripción no se activó. Probá con otra tarjeta u otro medio de pago.",
    },
  },
  "sin-pagar": {
    marca: {
      titulo: "No terminaste",
      clave: "el pago.",
      texto: "No se te cobró nada y tu marca sigue en vista previa. Cuando quieras, la desbloqueás.",
    },
    mensual: {
      titulo: "No terminaste",
      clave: "el pago.",
      texto: "No se te cobró nada y la suscripción no se activó. Cuando quieras, te suscribís.",
    },
  },
  // Caso 05. Solo pasa con la marca (la suscripción la frena Mercado Pago); el texto de "mensual" queda por las dudas
  repetido: {
    marca: {
      titulo: "Tu marca ya",
      clave: "es tuya.",
      texto:
        "Ya la habías pagado, así que este segundo pago te lo devolvemos entero, sin que hagas nada. Vuelve al mismo medio con el que pagaste en los próximos días, según tu banco.",
    },
    mensual: {
      titulo: "Tu suscripción ya",
      clave: "estaba activa.",
      texto: "Este segundo pago te lo devolvemos entero, sin que hagas nada. Tu suscripción sigue igual.",
    },
  },
};

/** Caso 05: volvió de un pago que no se hizo, pero la marca ya estaba paga de antes */
const YA_ES_TUYA: Texto = {
  titulo: "Tu marca ya",
  clave: "es tuya.",
  texto: "Ya la habías pagado: no se te cobró nada de nuevo. El logo en alta, todos los archivos y el brandbook te esperan en tu marca.",
};

const ICONO: Record<Resultado, typeof Check> = {
  aprobado: Check,
  confirmando: Clock,
  pendiente: Clock,
  rechazado: X,
  "sin-pagar": RotateCcw,
  repetido: Check,
};

export function ResultadoDelPago({ resultado: original, plan, marcaYaPagada }: ResultadoDelPago) {
  const [pagando, setPagando] = useState(false);
  // Un doble clic no puede abrir dos pagos (caso 05)
  const abriendo = useRef(false);
  const [error, setError] = useState("");
  // Si la marca ya era suya, un intento rechazado o sin terminar no es un problema: se muestra como "ya es tuya"
  const yaEsTuya =
    plan === "marca" && (original === "repetido" || (marcaYaPagada && (original === "rechazado" || original === "sin-pagar")));
  const resultado: Resultado = yaEsTuya && original !== "repetido" ? "aprobado" : original;
  const t = yaEsTuya && original !== "repetido" ? YA_ES_TUYA : TEXTOS[resultado][plan];
  const Icono = ICONO[resultado];

  async function reintentar() {
    if (abriendo.current) return;
    abriendo.current = true;
    setPagando(true);
    setError("");
    try {
      const { url } = await (plan === "marca" ? pagarMarca() : pagarSuscripcion());
      window.location.assign(url);
    } catch {
      setError("No pudimos abrir el pago. Probá de nuevo en un rato: no se te cobró nada.");
      abriendo.current = false;
      setPagando(false);
    }
  }

  return (
    <section
      role="status"
      aria-live="polite"
      className="flex flex-col gap-4 rounded-[14px] border bg-card p-6 sm:flex-row sm:items-start sm:gap-5 sm:p-8"
    >
      <span
        aria-hidden
        className={`grid size-11 shrink-0 place-items-center rounded-full ${
          resultado === "aprobado" || resultado === "repetido" ? "bg-primary text-primary-foreground" : "border text-foreground"
        }`}
      >
        <Icono className={`size-5 ${resultado === "confirmando" ? "animate-pulse" : ""}`} />
      </span>
      <div className="flex flex-col gap-3">
        <h2 className="text-[1.75rem] leading-tight text-balance">
          {t.titulo} <span className="italic">{t.clave}</span>
        </h2>
        <p className="max-w-[42em] text-muted-foreground">{t.texto}</p>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          {(resultado === "aprobado" || resultado === "repetido") && (
            <Link href={plan === "marca" ? "/crear/marca" : "/crear/contenido"} className={buttonVariants({ size: "lg" })}>
              {plan === "marca" ? "Ver mi marca" : "Ver mis contenidos"} <ArrowRight data-icon="inline-end" />
            </Link>
          )}
          {(resultado === "confirmando" || resultado === "pendiente") && (
            <Link href="/crear/marca" className={buttonVariants({ variant: "outline", size: "lg" })}>
              Volver a mi marca
            </Link>
          )}
          {resultado === "rechazado" && (
            <>
              <Button size="lg" onClick={reintentar} disabled={pagando}>
                {pagando ? "Abriendo el pago…" : "Probar con otra tarjeta"} <ArrowRight data-icon="inline-end" />
              </Button>
              <Link href="/crear/marca" className={buttonVariants({ variant: "ghost", size: "lg" })}>
                Volver a mi marca
              </Link>
            </>
          )}
          {resultado === "sin-pagar" && (
            <>
              <Link
                href={plan === "marca" ? "/crear/desbloquear" : "/crear/planes"}
                className={buttonVariants({ size: "lg" })}
              >
                {plan === "marca" ? "Comprar mi marca" : "Ver los planes"} <ArrowRight data-icon="inline-end" />
              </Link>
              <Link href="/crear/marca" className={buttonVariants({ variant: "ghost", size: "lg" })}>
                Volver a mi marca
              </Link>
            </>
          )}
        </div>
        {error && (
          <p role="alert" className="text-sm font-semibold text-destructive">
            {error}
          </p>
        )}
      </div>
    </section>
  );
}
