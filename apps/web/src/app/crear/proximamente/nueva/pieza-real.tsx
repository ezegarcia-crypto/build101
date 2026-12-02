"use client";

import { useEffect, useState } from "react";

import { EJEMPLO, esEjemplo } from "@/app/crear/comparar/ejemplo";
import PIZCA from "@/app/crear/comparar/pizca.json";
import { CLAVE_IDENTIDAD, cargarFuentes } from "@/components/brandbook/identidad";
import { CLAVE_BRANDERIA } from "@/components/branderia/branderia";

// PRUEBA ESTÉTICA: en las tarjetas de "Lo que viene" que ya funcionan (o que muestran algo que ya genera la IA),
// piezas reales en vez del dibujo en gris:
// - con la marca de la persona en esta pestaña: sus fotos de BranderIA, si las tiene (lo demás queda en gris);
// - con la de ejemplo (solo si se tocó «Usar marca de ejemplo»): las de Pizca, marcadas «Ejemplo · Pizca, marca de prueba»;
// - sin marca: el dibujo en gris.
// Lo que está en construcción nunca muestra piezas: sigue en gris.

type Fuente = { tipo: "propia"; fotos: string[] } | { tipo: "ejemplo" } | { tipo: "nada" };

function leer(): Fuente {
  try {
    const m = JSON.parse(sessionStorage.getItem(CLAVE_IDENTIDAD) ?? "null");
    // Las piezas de Pizca, solo si la persona tocó «Usar marca de ejemplo» en el comparador
    if (esEjemplo()) return { tipo: "ejemplo" };
    if (!m?.identidad?.nombre) return { tipo: "nada" };
    const b = JSON.parse(sessionStorage.getItem(CLAVE_BRANDERIA) ?? "null") as { fotos?: Record<string, string> } | null;
    return { tipo: "propia", fotos: Object.values(b?.fotos ?? {}) };
  } catch {
    return { tipo: "nada" };
  }
}

export function PiezaReal({ ruta, children }: { ruta: string; children: React.ReactNode }) {
  const [fuente, setFuente] = useState<Fuente>({ tipo: "nada" });
  useEffect(() => {
    const f = leer();
    setFuente(f);
    if (f.tipo === "ejemplo") cargarFuentes(PIZCA.identidad.fuentes_url);
  }, []);

  const ejemplo = fuente.tipo === "ejemplo";
  const fotosProductos = fuente.tipo === "propia" ? fuente.fotos : ejemplo ? EJEMPLO.fotos : [];

  if (ruta === "branderia" && fotosProductos.length)
    return (
      <Marco ejemplo={ejemplo}>
        <div className="absolute inset-0 flex items-center justify-center gap-[3%] px-[6%]">
          {fotosProductos.slice(0, 4).map((f, i) => (
            <img
              key={f}
              src={f}
              alt=""
              draggable={false}
              className="aspect-square w-[23%] rounded-[4px] object-cover shadow-[0_14px_30px_-14px_rgba(0,0,0,0.6)] transition-transform duration-500 ease-brandia group-hover:-translate-y-1"
              style={{ rotate: `${[-5, 3, -2, 5][i]}deg` }}
            />
          ))}
        </div>
      </Marco>
    );

  if (ruta === "redes" && ejemplo)
    return (
      <Marco ejemplo>
        <div className="absolute inset-0 grid grid-cols-3 gap-0.5 p-2">
          {EJEMPLO.feed.slice(0, 6).map((f) => (
            <img key={f.url} src={f.url} alt="" draggable={false} className="size-full rounded-[2px] object-cover" />
          ))}
        </div>
      </Marco>
    );

  if (ruta === "web" && ejemplo)
    return (
      <Marco ejemplo>
        <div className="absolute inset-[6%] flex flex-col overflow-hidden rounded-[4px] bg-white shadow-[0_18px_40px_-18px_rgba(0,0,0,0.6)]">
          <div className="flex gap-1 border-b border-black/10 px-2 py-1.5">
            {[0, 1, 2].map((i) => (
              <span key={i} className="size-1.5 rounded-full bg-black/20" />
            ))}
          </div>
          <div className="relative flex-1">
            <img src={EJEMPLO.web.fotos[0]} alt="" draggable={false} className="absolute inset-0 size-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
            <p
              className="absolute inset-x-[6%] bottom-[8%] text-[clamp(0.9rem,0.6rem+1.2vw,1.6rem)] leading-tight font-bold text-white"
              style={{ fontFamily: `"${PIZCA.identidad.tipografias.titulos}", sans-serif` }}
            >
              {EJEMPLO.web.titulo}
            </p>
          </div>
        </div>
      </Marco>
    );

  return <>{children}</>;
}

function Marco({ ejemplo, children }: { ejemplo: boolean; children: React.ReactNode }) {
  return (
    <div className="absolute inset-0">
      {children}
      {ejemplo && (
        <span className="absolute top-2 left-2 rounded-full bg-black/60 px-2 py-0.5 text-[0.625rem] font-semibold tracking-[0.06em] text-white uppercase backdrop-blur-sm">
          Ejemplo · Pizca, marca de prueba
        </span>
      )}
    </div>
  );
}
