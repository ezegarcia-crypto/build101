"use client";

import { Button, buttonVariants } from "@build101/ui/components/button";
import { AlertTriangle, ArrowRight, CreditCard } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";

import { CANTIDADES_DE_EJEMPLO, cambiarTarjeta, darDeBaja, type Suscripcion } from "@/lib/cobro-pantallas";

import { fechaLarga } from "./fecha";

// La suscripción "Tu marca andando" en "Mi cuenta" (casos 08, 09 y 11 de equipo/pruebas-cobro.md).
// Uso: <TuSuscripcion inicial={await miSuscripcion()} />. Qué incluye el mes, cuánto usó y cuánto le queda,
// la próxima fecha de cobro y la baja a la vista: un clic y una confirmación, sin ventanas del navegador.

export function TuSuscripcion({ inicial }: { inicial: Suscripcion }) {
  const [s, setS] = useState(inicial);
  const [confirmando, setConfirmando] = useState(false);
  const [trabajando, setTrabajando] = useState(false);
  const [error, setError] = useState("");
  // Un doble clic no puede mandar dos bajas ni abrir dos veces Mercado Pago
  const ocupado = useRef(false);

  async function baja() {
    if (ocupado.current) return;
    ocupado.current = true;
    setTrabajando(true);
    setError("");
    try {
      const { activaHasta } = await darDeBaja();
      setS((v) => ({ ...v, estado: "baja", activaHasta, proximoCobro: undefined }));
      setConfirmando(false);
    } catch {
      setError("No pudimos darte de baja. Probá de nuevo en un rato o escribinos por WhatsApp.");
    } finally {
      ocupado.current = false;
      setTrabajando(false);
    }
  }

  async function tarjeta() {
    if (ocupado.current) return;
    ocupado.current = true;
    setTrabajando(true);
    setError("");
    try {
      const { url } = await cambiarTarjeta();
      window.location.assign(url);
    } catch {
      setError("No pudimos abrir Mercado Pago. Probá de nuevo en un rato.");
      ocupado.current = false;
      setTrabajando(false);
    }
  }

  if (s.estado === "ninguna")
    return (
      <section aria-labelledby="titulo-suscripcion" className="flex flex-col items-start gap-3 rounded-[14px] border bg-card p-6 sm:p-8">
        <p className="label">Tu suscripción</p>
        <h2 id="titulo-suscripcion" className="text-2xl">
          Todavía no te suscribiste.
        </h2>
        <p className="max-w-[40em] text-muted-foreground">
          Con «Tu marca andando», cada mes BrandIA te arma el calendario y los posteos, historias y reels con tu marca.
          Te das de baja cuando quieras.
        </p>
        <Link href="/crear/planes" className={buttonVariants({ variant: "outline", size: "lg" })}>
          Ver los planes <ArrowRight data-icon="inline-end" />
        </Link>
      </section>
    );

  const estado = {
    activa: "Activa",
    baja: "Dada de baja",
    fallida: "Cobro pendiente",
    pausada: "Pausada",
  }[s.estado];

  return (
    <section aria-labelledby="titulo-suscripcion" className="flex flex-col gap-6 rounded-[14px] border bg-card p-6 sm:p-8">
      <div className="flex flex-col gap-2">
        <p className="label">Tu suscripción</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h2 id="titulo-suscripcion" className="text-2xl">
            Tu marca andando
          </h2>
          <span
            className={`rounded-full px-3 py-1 text-[0.8125rem] font-semibold ${
              s.estado === "activa" ? "bg-primary text-primary-foreground" : "border"
            }`}
          >
            {estado}
          </span>
          {s.prueba && (
            <span className="rounded-full border border-dashed px-3 py-1 text-[0.8125rem] font-semibold text-muted-foreground">
              Modo prueba: no se cobra de verdad
            </span>
          )}
        </div>
        {s.estado === "activa" && s.proximoCobro && (
          <p className="text-muted-foreground">
            Se cobra solo cada mes. Próximo cobro: <strong className="font-semibold text-foreground">{fechaLarga(s.proximoCobro)}</strong>.
          </p>
        )}
        {s.estado === "baja" && s.activaHasta && (
          <p className="text-muted-foreground">
            Activa hasta el <strong className="font-semibold text-foreground">{fechaLarga(s.activaHasta)}</strong>; no se te
            va a cobrar más. Tu marca y tus contenidos quedan en tu cuenta.
          </p>
        )}
        {s.estado === "pausada" && (
          <p className="text-muted-foreground">
            No pudimos cobrar el mes y se pausó. Tu marca y lo que ya generaste quedan; para seguir con los contenidos,
            suscribite de nuevo.
          </p>
        )}
      </div>

      {s.estado === "fallida" && (
        <div role="alert" className="flex flex-col gap-3 rounded-[14px] border border-foreground/40 p-5">
          <p className="flex items-start gap-2.5 font-semibold">
            <AlertTriangle aria-hidden className="mt-0.5 size-5 shrink-0" />
            No pudimos cobrar este mes.
          </p>
          <p className="text-[0.9375rem] text-muted-foreground">
            Puede ser que la tarjeta venció o no tuvo saldo. Tenés{" "}
            <strong className="font-semibold text-foreground">
              {s.diasDeGracia === 1 ? "1 día" : `${s.diasDeGracia ?? 0} días`}
            </strong>{" "}
            para cambiarla antes de que se pause. Hasta entonces, todo sigue andando. Al cambiarla, Mercado Pago vuelve a
            intentar el cobro.
          </p>
          <div>
            <Button size="lg" onClick={tarjeta} disabled={trabajando}>
              <CreditCard data-icon="inline-start" />
              {trabajando ? "Abriendo Mercado Pago…" : "Cambiar mi tarjeta"}
            </Button>
          </div>
        </div>
      )}

      {s.cupos.length > 0 && s.estado !== "pausada" && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <p className="text-sm font-semibold">Este mes</p>
            {/* Hasta que los socios cierren qué incluye el plan (B1), los números no son los de verdad */}
            {CANTIDADES_DE_EJEMPLO && (
              <span className="rounded-full border border-dashed px-2.5 py-0.5 text-[0.75rem] font-semibold text-muted-foreground">
                Cantidades de ejemplo: el plan todavía no está cerrado
              </span>
            )}
          </div>
          <ul className="grid gap-3 sm:grid-cols-3">
            {s.cupos.map((c) => {
              const quedan = Math.max(0, c.incluye - c.usado);
              return (
                <li key={c.que} className="flex flex-col gap-2 rounded-[14px] border p-4">
                  <p className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold">{c.que}</span>
                    <span className="text-sm text-muted-foreground">
                      {c.usado} de {c.incluye}
                    </span>
                  </p>
                  <span
                    role="progressbar"
                    aria-label={`${c.que}: usaste ${c.usado} de ${c.incluye}`}
                    aria-valuemin={0}
                    aria-valuemax={c.incluye}
                    aria-valuenow={c.usado}
                    className="block h-1.5 overflow-hidden rounded-full bg-foreground/10"
                  >
                    <span
                      className="block h-full rounded-full bg-primary transition-[width] duration-500 ease-brandia"
                      style={{ width: `${Math.min(100, (c.usado / Math.max(1, c.incluye)) * 100)}%` }}
                    />
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {quedan === 0 ? "Ya usaste todos los del mes" : `Te ${quedan === 1 ? "queda" : "quedan"} ${quedan}`}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {(s.estado === "activa" || s.estado === "fallida") && (
        <div className="flex flex-col gap-3 border-t pt-5">
          {confirmando ? (
            <div className="flex flex-col gap-3" role="alertdialog" aria-labelledby="titulo-baja">
              <p id="titulo-baja" className="font-semibold">
                ¿Te das de baja?
              </p>
              <p className="max-w-[40em] text-[0.9375rem] text-muted-foreground">
                {s.estado === "activa" && s.proximoCobro
                  ? `Tu suscripción sigue andando hasta el ${fechaLarga(s.proximoCobro)} y no se te cobra más. `
                  : "No se te cobra más. "}
                Tu marca y lo que ya generaste quedan en tu cuenta.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button size="lg" onClick={baja} disabled={trabajando}>
                  {trabajando ? "Dándote de baja…" : "Sí, darme de baja"}
                </Button>
                <Button size="lg" variant="ghost" onClick={() => setConfirmando(false)} disabled={trabajando}>
                  No, seguir
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[0.9375rem] text-muted-foreground">Te das de baja cuando quieras, en un clic.</p>
              <Button variant="outline" size="lg" onClick={() => setConfirmando(true)}>
                Darme de baja
              </Button>
            </div>
          )}
        </div>
      )}

      {(s.estado === "baja" || s.estado === "pausada") && (
        <div className="border-t pt-5">
          <Link href="/crear/planes" className={buttonVariants({ variant: "outline", size: "lg" })}>
            Volver a suscribirme <ArrowRight data-icon="inline-end" />
          </Link>
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm font-semibold text-destructive">
          {error}
        </p>
      )}
    </section>
  );
}
