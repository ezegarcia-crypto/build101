"use client";

import { buttonVariants } from "@build101/ui/components/button";
import { ArrowRight, X } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useSesion } from "@/components/cuenta/usar-sesion";
import { EVENTO_LIMITE, type TipoLimite } from "@/lib/prueba-gratis";

// El aviso cuando se termina la prueba gratis de este navegador o cuando BrandIA llegó al tope de gasto del día
// (lo dispara el fetch de lib/cliente.ts). Va en toda la app, abajo. Al terminar la prueba gratis lleva a
// "Desbloqueá tu marca" (/crear/desbloquear); con el tope del día, a los planes.

const TEXTOS: Record<TipoLimite, { titulo: string; clave: string; texto: string; boton: string; href: Route }> = {
  prueba: {
    titulo: "Ya usaste tu",
    clave: "prueba gratis.",
    texto:
      "Lo que generaste sigue acá: no se pierde nada. Si te gustó, comprala y es tuya, en alta y para usarla donde quieras.",
    boton: "Comprar mi marca",
    href: "/crear/desbloquear",
  },
  diario: {
    titulo: "BrandIA está a full",
    clave: "por hoy.",
    texto: "Llegamos al tope de pruebas del día. Volvé mañana o anotate en un plan y te escribimos.",
    boton: "Ver los planes",
    href: "/crear/planes",
  },
};

export function AvisoLimite() {
  const [tipo, setTipo] = useState<TipoLimite | null>(null);
  const { cargando, usuario } = useSesion();

  useEffect(() => {
    const escuchar = (e: Event) => setTipo((e as CustomEvent<TipoLimite>).detail);
    window.addEventListener(EVENTO_LIMITE, escuchar);
    return () => window.removeEventListener(EVENTO_LIMITE, escuchar);
  }, []);

  if (!tipo) return null;
  const t = TEXTOS[tipo];
  return (
    <div
      role="alertdialog"
      aria-labelledby="aviso-limite-titulo"
      className="fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 pb-[calc(16px+env(safe-area-inset-bottom,0px))]"
    >
      <div className="relative w-full max-w-lg rounded-[14px] border bg-card p-6 text-card-foreground shadow-[0_30px_60px_-30px_rgba(30,30,28,.55)]">
        <button
          type="button"
          onClick={() => setTipo(null)}
          aria-label="Cerrar el aviso"
          className="absolute top-3 right-3 grid size-8 place-items-center rounded-full text-muted-foreground transition-colors duration-300 ease-brandia hover:bg-muted hover:text-foreground"
        >
          <X className="size-4" aria-hidden />
        </button>
        <h2 id="aviso-limite-titulo" className="pr-8 text-[1.6rem] leading-tight">
          {t.titulo} <span className="italic">{t.clave}</span>
        </h2>
        <p className="mt-2 text-[15px] text-muted-foreground">{t.texto}</p>
        {tipo === "prueba" && !cargando && !usuario && (
          <p className="mt-2 text-[15px] text-muted-foreground">
            ¿Te invitamos a probar BrandIA?{" "}
            <Link
              href={`/ingresar?volver=${encodeURIComponent(window.location.pathname)}`}
              onClick={() => setTipo(null)}
              className="font-semibold text-foreground underline underline-offset-4"
            >
              Entrá a tu cuenta
            </Link>{" "}
            para seguir.
          </p>
        )}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <Link href={t.href} onClick={() => setTipo(null)} className={buttonVariants({ size: "lg" })}>
            {t.boton} <ArrowRight data-icon="inline-end" />
          </Link>
          <button
            type="button"
            onClick={() => setTipo(null)}
            className={buttonVariants({ variant: "ghost", size: "lg" })}
          >
            Seguir mirando
          </button>
        </div>
      </div>
    </div>
  );
}
