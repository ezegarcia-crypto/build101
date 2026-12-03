"use client";

import { Button } from "@build101/ui/components/button";
import { cn } from "@build101/ui/lib/utils";
import { useEffect, useRef, useState } from "react";

import { CLAVE_IDENTIDAD } from "@/components/brandbook/identidad";

import { guardarEjemplo } from "./ejemplo";

// PRUEBA ESTÉTICA (rama prueba-estetica): cada pantalla como está ahora y la propuesta, lado a lado, en tamaño
// compu o celular. Las dos versiones leen la marca de esta pestaña (la misma sessionStorage).

const PANTALLAS = [
  { id: "desbloquear", nombre: "Desbloqueá tu marca", ahora: "/crear/desbloquear", propuesta: "/crear/desbloquear/nueva" },
  { id: "proximamente", nombre: "Lo que viene", ahora: "/crear/proximamente", propuesta: "/crear/proximamente/nueva" },
  { id: "ingresar", nombre: "Ingresar", ahora: "/ingresar", propuesta: "/ingresar/nueva" },
  { id: "branderia", nombre: "BranderIA", ahora: "/crear/branderia", propuesta: "/crear/branderia/nueva" },
  { id: "planes", nombre: "Planes", ahora: "/crear/planes", propuesta: "/crear/planes/nueva" },
  { id: "carga", nombre: "Espera de la IA", ahora: "/crear/comparar/carga?v=ahora", propuesta: "/crear/comparar/carga?v=nueva" },
] as const;
type IdPantalla = (typeof PANTALLAS)[number]["id"];

const TAMANOS = { compu: 1280, celular: 390 } as const;
type Tamano = keyof typeof TAMANOS;

export function Comparar() {
  const [pantalla, setPantalla] = useState<IdPantalla>("desbloquear");
  const [tamano, setTamano] = useState<Tamano>("compu");
  const [vuelta, setVuelta] = useState(0);
  const [hayMarca, setHayMarca] = useState<boolean | null>(null);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("p");
    if (PANTALLAS.some((x) => x.id === p)) setPantalla(p as IdPantalla);
  }, []);

  useEffect(() => {
    try {
      setHayMarca(!!sessionStorage.getItem(CLAVE_IDENTIDAD));
    } catch {
      setHayMarca(false);
    }
  }, [vuelta]);

  function elegir(id: IdPantalla) {
    setPantalla(id);
    window.history.replaceState(null, "", `?p=${id}`);
  }

  function usarEjemplo() {
    try {
      guardarEjemplo();
    } catch {}
    setVuelta((v) => v + 1);
  }

  const actual = PANTALLAS.find((p) => p.id === pantalla) ?? PANTALLAS[0];

  return (
    <main className="flex w-full flex-col gap-4 px-4 py-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="label">Prueba estética · solo para el equipo</p>
          <h1 className="text-3xl">Ahora y propuesta, lado a lado</h1>
          <p className="text-sm text-muted-foreground">
            {hayMarca
              ? "Las dos muestran la marca que está guardada en esta pestaña."
              : "No hay una marca en esta pestaña: usá la de ejemplo o armá una en /crear."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Selector
            etiqueta="Tamaño"
            opciones={(Object.keys(TAMANOS) as Tamano[]).map((t) => ({ id: t, nombre: t === "compu" ? "Compu" : "Celular" }))}
            actual={tamano}
            onElegir={setTamano}
          />
          <Button variant="outline" onClick={usarEjemplo}>
            Usar marca de ejemplo
          </Button>
          <Button variant="ghost" onClick={() => setVuelta((v) => v + 1)}>
            Recargar
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Selector etiqueta="Pantalla" opciones={PANTALLAS.map((p) => ({ id: p.id, nombre: p.nombre }))} actual={pantalla} onElegir={elegir} />
      </div>

      <p className="text-xs text-muted-foreground">
        «Usar marca de ejemplo» guarda en esta pestaña Pizca, una marca de prueba del equipo, con lo que la IA le generó
        en esa prueba (marca, productos de BranderIA, feed y web). Reemplaza la marca que haya.
      </p>

      <div className="grid gap-4 lg:grid-cols-2">
        <Marco titulo="Ahora" src={actual.ahora} ancho={TAMANOS[tamano]} vuelta={vuelta} />
        <Marco titulo="Propuesta" src={actual.propuesta} ancho={TAMANOS[tamano]} vuelta={vuelta} />
      </div>
    </main>
  );
}

function Selector<T extends string>({
  etiqueta,
  opciones,
  actual,
  onElegir,
}: {
  etiqueta: string;
  opciones: { id: T; nombre: string }[];
  actual: T;
  onElegir: (id: T) => void;
}) {
  return (
    <div className="flex flex-wrap rounded-full border p-1" role="radiogroup" aria-label={etiqueta}>
      {opciones.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={actual === o.id}
          onClick={() => onElegir(o.id)}
          className={cn(
            "rounded-full px-4 py-1.5 text-sm font-semibold transition-colors duration-300 ease-brandia",
            actual === o.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {o.nombre}
        </button>
      ))}
    </div>
  );
}

function Marco({ titulo, src, ancho, vuelta }: { titulo: string; src: string; ancho: number; vuelta: number }) {
  const caja = useRef<HTMLDivElement>(null);
  const [medida, setMedida] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setMedida({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const escala = medida.w ? Math.min(1, medida.w / ancho) : 1;

  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <h2 className="text-xl">{titulo}</h2>
        <a href={src} target="_blank" rel="noreferrer" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
          Abrir sola ↗
        </a>
      </div>
      <div ref={caja} className="relative h-[78svh] overflow-hidden rounded-[14px] border bg-background">
        {medida.w > 0 && (
          <iframe
            key={`${src}-${ancho}-${vuelta}`}
            title={titulo}
            src={src}
            className="absolute top-0 left-1/2 origin-top border-0"
            style={{ width: ancho, height: medida.h / escala, transform: `translateX(-50%) scale(${escala})` }}
          />
        )}
      </div>
    </section>
  );
}
