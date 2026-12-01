import { buttonVariants } from "@build101/ui/components/button";
import { cn } from "@build101/ui/lib/utils";
import { ArrowRight } from "lucide-react";
import type { Metadata, Route } from "next";
import Link from "next/link";

import { MoodboardDeLaPestana } from "@/app/crear/comparar/moodboard";

import { Entrada } from "../_piezas/entrada";
import { Clave, EnConstruccion } from "../_piezas/piezas";
import { GRUPOS, type Seccion } from "../secciones";

import { PiezaReal } from "./pieza-real";

export const metadata: Metadata = {
  title: "Lo que viene (prueba) · BrandIA",
  robots: { index: false, follow: false },
};

// PRUEBA ESTÉTICA (rama prueba-estetica): la misma "Lo que viene", con los cambios de la auditoría:
// el moodboard a la derecha del título, un mosaico en vez de tarjetas iguales (lo que ya funciona, más grande y
// en grafito), una miniatura dibujada en cada tarjeta y el link a los planes como botón (un solo punto naranja).
// Las miniaturas son dibujos en gris, sin marca: nada de eso lo generó la IA (regla de _piezas/piezas.tsx).

export default function LoQueVieneNueva() {
  return (
    <Entrada className="flex flex-col gap-20">
      <header className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div className="flex flex-col gap-5">
          <div data-entra>
            <EnConstruccion />
          </div>
          <p data-entra className="label">
            BrandIA · lo que viene
          </p>
          <h1 data-entra className="display text-balance">
            Tu marca, <Clave>en todos lados.</Clave>
          </h1>
          <p data-entra className="max-w-xl text-lg text-muted-foreground">
            Lo que dice "en construcción" todavía no funciona: te mostramos cómo va a ser, paso por paso, y nada de eso
            lo generó la IA. Lo que dice "ya funciona" lo podés probar ahora.
          </p>
        </div>
        <MoodboardDeLaPestana />
      </header>

      {GRUPOS.map((g) => {
        // Lo que ya funciona va primero y más grande
        const orden = [...g.secciones].sort((a, b) => Number(!!b.lista) - Number(!!a.lista));
        const solo = orden.length === 1;
        return (
          <section key={g.modulo} className="flex flex-col gap-6">
            <div data-entra className="flex flex-col gap-1">
              <p className="label">{g.modulo.split(" · ")[0]}</p>
              <h2 className="text-[clamp(2rem,1.5rem+2vw,3rem)] leading-tight">{g.modulo.split(" · ")[1] ?? g.modulo}</h2>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {orden.map((s, i) => (
                <li
                  data-entra
                  key={s.ruta}
                  className={cn(
                    solo && "sm:col-span-2 lg:col-span-3",
                    !solo && i === 0 && s.lista && "sm:col-span-2 lg:row-span-2",
                  )}
                >
                  <TarjetaSeccion s={s} grande={!!s.lista && (solo || i === 0)} ancha={solo} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <div data-entra className="flex flex-wrap items-center gap-4">
        <p className="text-2xl">¿Cuánto cuesta?</p>
        <Link href="/crear/planes" className={buttonVariants({ size: "lg" })}>
          Mirá los planes <ArrowRight data-icon="inline-end" />
        </Link>
      </div>
    </Entrada>
  );
}

function TarjetaSeccion({ s, grande, ancha }: { s: Seccion; grande: boolean; ancha: boolean }) {
  const lista = !!s.lista;
  return (
    <Link
      href={(s.lista ?? `/crear/proximamente/${s.ruta}`) as Route}
      className={cn(
        "group flex h-full flex-col gap-4 overflow-hidden rounded-[14px] p-5 no-underline transition-[transform,box-shadow] duration-500 ease-brandia hover:-translate-y-1.5 hover:shadow-[0_24px_40px_-24px_rgba(30,30,28,.35)]",
        lista ? "bg-primary text-primary-foreground" : "border bg-card text-foreground",
        grande && "sm:p-7",
        ancha && "sm:grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] sm:items-center sm:gap-8",
      )}
    >
      <div
        className={cn(
          "relative grid place-items-center overflow-hidden rounded-[4px]",
          lista ? "bg-primary-foreground/8" : "bg-muted",
          grande ? "min-h-48 flex-1 sm:order-2" : "aspect-[16/9]",
          ancha && "sm:aspect-[16/7]",
        )}
      >
        <PiezaReal ruta={s.ruta}>
          <Miniatura ruta={s.ruta} />
        </PiezaReal>
      </div>
      <div className={cn("flex flex-col gap-2", !grande && "flex-1", ancha && "sm:order-1")}>
        <span className={cn("label", lista && "text-primary-foreground/60")}>{lista ? "Ya funciona" : "En construcción"}</span>
        <h3 className={grande ? "text-3xl" : "text-xl"}>{s.nombre}</h3>
        <p className={cn("text-[0.9375rem]", !grande && "flex-1", lista ? "text-primary-foreground/75" : "text-muted-foreground")}>
          {s.resumen}
        </p>
        <span className="mt-1 text-sm font-semibold">
          {lista ? "Probalo" : "Mirá cómo va a funcionar"}{" "}
          <span aria-hidden className="inline-block transition-transform duration-300 ease-brandia group-hover:translate-x-1">
            →
          </span>
        </span>
      </div>
    </Link>
  );
}

/** Un dibujo chico de cada sección, con formas en el color del texto (gris en las de construcción) */
function Miniatura({ ruta }: { ruta: string }) {
  const linea = "rounded-full bg-current";
  const caja = "rounded-[4px] bg-current";
  const base = "w-[78%] text-current opacity-35 transition-transform duration-500 ease-brandia group-hover:scale-[1.04]";
  switch (ruta) {
    case "redes":
      return (
        <div aria-hidden className={cn(base, "grid grid-cols-[1fr_auto] gap-3")}>
          <div className="grid grid-cols-3 gap-1">
            {Array.from({ length: 6 }, (_, i) => (
              <span key={i} className={cn(caja, "aspect-square", i % 3 === 1 && "opacity-50")} />
            ))}
          </div>
          <div className="flex flex-col gap-1.5">
            {["IG", "FB", "TT"].map((r) => (
              <span key={r} className="grid size-7 place-items-center rounded-full border-2 border-current text-[0.55rem] font-bold">
                {r}
              </span>
            ))}
          </div>
        </div>
      );
    case "pauta":
      return (
        <div aria-hidden className={cn(base, "flex items-end gap-3")}>
          <div className="flex flex-1 flex-col gap-1.5 rounded-[4px] border-2 border-current p-2">
            <span className={cn(caja, "aspect-[16/9] opacity-60")} />
            <span className={cn(linea, "h-1.5 w-3/4")} />
          </div>
          <div className="flex h-20 items-end gap-1">
            {[40, 65, 50, 90].map((h) => (
              <span key={h} className={cn(caja, "w-3")} style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>
      );
    case "newsletter":
      return (
        <div aria-hidden className={cn(base, "flex flex-col gap-1.5 rounded-[4px] border-2 border-current p-3")}>
          <span className={cn(linea, "h-2 w-1/3")} />
          <span className={cn(caja, "aspect-[16/6] opacity-60")} />
          <span className={cn(linea, "h-1.5 w-full")} />
          <span className={cn(linea, "h-1.5 w-5/6")} />
        </div>
      );
    case "linkedin":
      return (
        <div aria-hidden className={cn(base, "flex flex-col gap-2 rounded-[4px] border-2 border-current p-3")}>
          <div className="flex items-center gap-2">
            <span className="size-6 rounded-full bg-current" />
            <span className={cn(linea, "h-1.5 w-1/3")} />
          </div>
          <span className={cn(linea, "h-1.5 w-full")} />
          <span className={cn(linea, "h-1.5 w-2/3")} />
        </div>
      );
    case "x":
      return (
        <div aria-hidden className={cn(base, "flex flex-col gap-1.5")}>
          {["w-2/3", "w-1/2 self-end", "w-3/5"].map((w) => (
            <span key={w} className={cn("h-5 rounded-full bg-current", w)} />
          ))}
        </div>
      );
    case "web":
      return (
        <div aria-hidden className={cn(base, "flex flex-col overflow-hidden rounded-[4px] border-2 border-current")}>
          <div className="flex gap-1 border-b-2 border-current px-2 py-1.5">
            {[0, 1, 2].map((i) => (
              <span key={i} className="size-1.5 rounded-full bg-current" />
            ))}
          </div>
          <div className="flex flex-col gap-2 p-3">
            <span className={cn(linea, "h-3 w-1/2")} />
            <span className={cn(linea, "h-1.5 w-3/4")} />
            <div className="mt-1 grid grid-cols-3 gap-1.5">
              {[0, 1, 2].map((i) => (
                <span key={i} className={cn(caja, "aspect-[4/3] opacity-60")} />
              ))}
            </div>
          </div>
        </div>
      );
    case "branderia":
      return (
        <div aria-hidden className={cn(base, "flex items-end justify-center gap-4")}>
          <span className="h-24 w-16 rounded-b-[4px] bg-current [clip-path:polygon(8%_0,92%_0,100%_100%,0_100%)]" />
          <span className="h-16 w-14 rounded-b-[14px] bg-current opacity-70" />
          <span className="size-14 rounded-full bg-current opacity-50" />
          <span className="h-12 w-20 rotate-[-6deg] rounded-[4px] bg-current opacity-80" />
        </div>
      );
    default:
      return <span aria-hidden className={cn(base, "h-10 rounded-[4px] bg-current")} />;
  }
}
