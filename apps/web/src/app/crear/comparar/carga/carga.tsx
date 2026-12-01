"use client";

import { Button } from "@build101/ui/components/button";
import { useCallback, useEffect, useState } from "react";

import { Armando } from "@/components/entrevista/armando";
import { BDeTarjetas } from "@/components/entrevista/b-de-tarjetas";
import s from "@/components/entrevista/entrevista.module.css";

import { useMarcaDeLaPestana } from "../moodboard";

// PRUEBA ESTÉTICA: arriba, la espera de "Estamos armando tu marca" con la simulación de terminar; abajo, cada
// lugar de la app donde la IA piensa, como se ve ahora (?v=ahora: la B de dos piezas) y con la B de tarjetas.
// Nada llama a la IA.

const FRASES = [
  "Escribiendo la esencia de tu marca…",
  "Encontrando cómo habla…",
  "Dibujando tus logos…",
  "Revisando que todo se lea bien…",
  "Armando tu brandbook…",
];

/** La espera como era antes de la B de tarjetas (copia de la B de dos piezas de armando.tsx) */
function ArmandoAntes({ frase }: { frase: string }) {
  return (
    <div className="flex items-center gap-3 text-sm text-muted-foreground">
      <svg viewBox="0 0 62 76" className="h-7 w-auto shrink-0" aria-hidden="true">
        <g transform="translate(-10,-12)">
          <path className={s.piezaArriba} fill="var(--foreground)" d="M10,12 H38.5 A17.5,17.5 0 0 1 38.5,47 H36 V59 H20 V47 H10 Z" />
          <path className={s.piezaAbajo} fill="var(--naranja)" d="M10,53 H18 V61 H38 V53 H54.5 A17.5,17.5 0 0 1 54.5,88 H10 Z" />
        </g>
      </svg>
      <span className={s.progreso}>{frase}</span>
    </div>
  );
}

const ESPERAS: { donde: string; que: Parameters<typeof Armando>[0]["que"]; grande?: boolean; caja?: boolean; frase: string }[] = [
  { donde: "Chat de la entrevista: la próxima pregunta", que: "pregunta", frase: "Pensando la próxima pregunta…" },
  { donde: "Chat de la entrevista: la ficha", que: "ficha", frase: "Armando tu ficha…" },
  { donde: "Los nombres", que: "nombres", frase: "Buscando palabras de tu rubro…" },
  { donde: "Otra paleta (en el brandbook)", que: "paleta", caja: true, frase: "Mezclando colores…" },
  { donde: "Otros logos (en el brandbook)", que: "logos", caja: true, frase: "Dibujando tus logos…" },
  { donde: "Los tres caminos (pantalla completa)", que: "direcciones", grande: true, frase: "Pensando tres caminos distintos…" },
  { donde: "El feed (pantalla completa)", que: "feed", grande: true, frase: "Escribiendo con la voz de tu marca…" },
];

export function Carga({ nueva }: { nueva: boolean }) {
  const marca = useMarcaDeLaPestana();
  const [vuelta, setVuelta] = useState(0);
  const [listo, setListo] = useState(false);
  const [termino, setTermino] = useState(false);
  const [frase, setFrase] = useState(0);
  const alTerminar = useCallback(() => setTermino(true), []);
  const direccion = marca?.identidad?.direccion?.nombre;

  useEffect(() => {
    const t = setInterval(() => setFrase((n) => (n + 1) % FRASES.length), 2400);
    return () => clearInterval(t);
  }, []);

  function empezar() {
    setListo(false);
    setTermino(false);
    setVuelta((v) => v + 1);
  }

  return (
    <main className="mx-auto flex w-full max-w-[1080px] flex-col gap-16 overflow-x-clip px-4 pt-5 pb-16">
      <section className="flex flex-col gap-6">
        <div className="flex min-h-[60svh] flex-col items-start justify-center">
          {direccion && <p className="label">Elegiste · {direccion}</p>}
          <h1 className={`${s.seCocina} display mt-3 max-w-[16ch]`}>
            {termino || (!nueva && listo) ? (
              <>
                Tu marca <span className={s.it}>está lista.</span>
              </>
            ) : (
              <>
                Estamos armando <span className={s.it}>tu</span> marca.
              </>
            )}
          </h1>
          <p className="lead mt-4 max-w-[34em] text-base">
            La esencia (con misión y visión), la voz y el tono, los logos y el brandbook completo. Tarda unos 30
            segundos.
          </p>
          <div className="mt-8">
            {nueva
              ? (
                  <div key={vuelta} className="flex flex-col items-start gap-6 text-sm text-muted-foreground">
                    <BDeTarjetas listo={listo} revelar={marca?.identidad?.paleta} alTerminar={alTerminar} className="w-[min(46vw,190px)]" />
                    {!listo && <span className={s.progreso}>{FRASES[frase]}</span>}
                  </div>
                )
              : !listo && <ArmandoAntes frase={FRASES[frase]!} />}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 rounded-[14px] border border-dashed p-4 text-sm text-muted-foreground">
          <span className="me-2">Simulación de la espera (no llama a la IA):</span>
          <Button variant="outline" size="sm" disabled={listo} onClick={() => setListo(true)}>
            Terminar la espera
          </Button>
          <Button variant="ghost" size="sm" onClick={empezar}>
            Volver a empezar
          </Button>
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <p className="label">Todas las esperas</p>
          <h2 className="text-3xl">Cada lugar donde la IA piensa</h2>
          <p className="text-sm text-muted-foreground">
            Mientras piensa: las de otra paleta, otros logos y el feed, con los colores de la marca de esta pestaña; las de
            la entrevista, los nombres y los caminos, con los de BrandIA (la marca todavía no existe). Con «Terminar la
            espera», todas se encastran y queda la B de BrandIA. La de arriba, además, se tiñe con los colores de la
            marca nueva.
          </p>
        </div>
        <ul className="grid gap-3 md:grid-cols-2">
          {ESPERAS.map((e) => (
            <li key={e.donde} className={`flex flex-col gap-4 rounded-[14px] border bg-card p-5 ${e.grande ? "md:row-span-2" : ""}`}>
              <p className="label">{e.donde}</p>
              <div className={e.caja ? "rounded-[4px] bg-background p-4 text-foreground" : ""}>
                {nueva ? <Armando key={vuelta} que={e.que} grande={e.grande} listo={listo} /> : <ArmandoAntes frase={e.frase} />}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
