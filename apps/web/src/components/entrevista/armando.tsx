"use client";

import { useEffect, useRef, useState } from "react";

import { CLAVE_IDENTIDAD, type Color } from "@/components/brandbook/identidad";

import { BDeTarjetas } from "./b-de-tarjetas";
import s from "./entrevista.module.css";

// Mientras la IA trabaja, nunca una pantalla quieta: la B de tarjetas se arma y el texto va cambiando.
// `grande` en las esperas largas (la B arriba y el texto abajo); si no, la B chica al lado del texto.
// Las tarjetas usan la paleta que llega en `paleta` o, si no, la de la marca guardada en esta pestaña.

const FRASES = {
  pregunta: ["Leyendo lo que contaste…", "Pensando la próxima pregunta…", "Ordenando las ideas…"],
  ficha: ["Armando tu ficha…", "Juntando todo lo que contaste…", "Ya casi está…"],
  nombres: [
    "Buscando palabras de tu rubro…",
    "Probando cómo suenan en voz alta…",
    "Pensando qué historia cuenta cada uno…",
    "Ya casi están…",
  ],
  direcciones: [
    "Leyendo tu ficha…",
    "Pensando tres caminos distintos…",
    "Probando paletas…",
    "Combinando tipografías…",
    "Ya casi están…",
  ],
  identidad: [
    "Escribiendo la esencia de tu marca…",
    "Encontrando cómo habla…",
    "Dibujando tus logos…",
    "Revisando que todo se lea bien…",
    "Armando tu brandbook…",
  ],
  paleta: ["Leyendo lo que pediste…", "Mezclando colores…", "Revisando que todo se lea bien…"],
  logos: ["Pensando ideas nuevas…", "Dibujando tus logos…", "Escribiendo bien tu nombre…", "Ya casi están…"],
  productos: [
    "Pensando qué usa tu negocio todos los días…",
    "Eligiendo productos para tu rubro…",
    "Ya casi están…",
  ],
  feed: [
    "Pensando qué contar primero…",
    "Escribiendo con la voz de tu marca…",
    "Armando las fotos con tus colores…",
    "Probando titulares…",
    "Acomodando tu feed…",
  ],
};

// `mensaje`: si la IA cuenta en qué está (el lote de contenidos lo hace), se muestra ese texto
export function Armando({
  que = "pregunta",
  mensaje,
  grande = false,
  paleta,
  listo = false,
  revelar,
}: {
  que?: keyof typeof FRASES;
  mensaje?: string;
  grande?: boolean;
  paleta?: Color[];
  /** La IA termino: la B se encastra (ver useEspera) */
  listo?: boolean;
  /** La paleta de la marca recién hecha: al encastrarse, la B se tiñe con ella */
  revelar?: Color[];
}) {
  const frases = FRASES[que];
  const [i, setI] = useState(0);
  const deLaPestana = usePaletaDeLaPestana();
  // La marca guardada solo vale cuando se está trabajando sobre ella (no en la entrevista de una marca nueva)
  const usaMarca = que === "paleta" || que === "logos" || que === "feed" || que === "productos";

  useEffect(() => {
    setI(0);
    const t = setInterval(() => setI((n) => (n + 1) % frases.length), 2400);
    return () => clearInterval(t);
  }, [frases]);

  return (
    <div
      className={
        grande
          ? "flex flex-col items-start gap-6 text-sm text-muted-foreground"
          : "flex items-center gap-3 text-sm text-muted-foreground"
      }
      role="status"
      aria-live="polite"
    >
      <BDeTarjetas
        chica={!grande}
        paleta={paleta ?? (usaMarca ? deLaPestana : undefined)}
        listo={listo}
        revelar={revelar}
        className={grande ? "w-[min(46vw,190px)]" : undefined}
      />
      {!listo && (
        <span key={mensaje ?? `${que}-${i}`} className={s.progreso}>
          {mensaje ?? frases[i]}
        </span>
      )}
    </div>
  );
}

/** La paleta de la marca guardada en esta pestaña, si ya hay una */
export function usePaletaDeLaPestana() {
  // Se lee al montar (las esperas aparecen después de una acción, nunca en el HTML del servidor)
  const [paleta] = useState<Color[] | undefined>(() => {
    if (typeof window === "undefined") return undefined;
    try {
      const m = JSON.parse(sessionStorage.getItem(CLAVE_IDENTIDAD) ?? "null") as { identidad?: { paleta?: Color[] } } | null;
      return m?.identidad?.paleta?.length ? m.identidad.paleta : undefined;
    } catch {
      return undefined; // Sin marca: la B usa los tonos de la portada
    }
  });
  return paleta;
}

/**
 * Para que se vea el encastre de la B: cuando `ocupado` pasa a false, la espera sigue a la vista `ms` milisegundos
 * más, con `listo` en true. Las pantallas muestran la espera mientras `mostrar` y esconden el resultado mientras
 * `listo` (en las esperas cortas, el resultado ya puede verse: la B chica se cierra al lado).
 */
export function useEspera(ocupado: boolean, ms: number) {
  const [cerrando, setCerrando] = useState(false);
  const antes = useRef(ocupado);
  useEffect(() => {
    const termino = antes.current && !ocupado;
    antes.current = ocupado;
    if (ocupado) return setCerrando(false);
    if (!termino) return;
    setCerrando(true);
    const t = window.setTimeout(() => setCerrando(false), ms);
    return () => window.clearTimeout(t);
  }, [ocupado, ms]);
  return { mostrar: ocupado || cerrando, listo: cerrando && !ocupado };
}
