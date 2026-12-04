"use client";

import gsap from "gsap";
import { useEffect, useRef, useState } from "react";

import {
  CLAVE_IDENTIDAD,
  cargarFuentes,
  fuente,
  logoDeMarca,
  type MarcaGuardada,
  rolesDe,
  textoSobre,
} from "@/components/brandbook/identidad";
import { svgADataUrl, useImagenPrevia } from "@/components/cobro/vista-previa";

// PRUEBA ESTÉTICA (rama prueba-estetica): el moodboard de la portada, traído a la app.
// Tarjetas inclinadas y superpuestas que caen en su lugar (back.out(1.6)) y se mueven apenas con el mouse.
// Con marca: todo sale de lo que generó la IA (paleta, tipografías, logo, nombre, palabras).
// Sin marca: los tonos de las tarjetas de la portada, sin texto inventado.

const PORTADA = ["#C8662B", "#2F3B2F", "#F3E9D6", "#6B3A1E", "#8FA3A0"];

const esHex = (v?: string) => !!v && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v.trim());

type Tarjeta = {
  /** Posición en % del contenedor y ancho en % */
  x: number;
  y: number;
  w: number;
  rot: number;
  /** Cuánto se mueve con el mouse (profundidad) */
  z: number;
  cont: React.ReactNode;
  fondo: string;
  alto?: string;
};

export function Moodboard({ marca, logo }: { marca: MarcaGuardada | null | undefined; logo: string | null }) {
  const ref = useRef<HTMLDivElement>(null);
  const id = marca?.identidad;

  const paleta = (id?.paleta ?? []).filter((c) => esHex(c.hex));
  const roles = paleta.length ? rolesDe(paleta) : null;
  const colores = paleta.length ? paleta.map((c) => c.hex) : PORTADA;
  const titulos = id ? fuente(id.tipografias.titulos, "serif") : undefined;
  const texto = id ? fuente(id.tipografias.texto, "sans-serif") : undefined;
  const c = (i: number) => colores[i % colores.length];
  const sobre = (hex: string) => (paleta.length ? textoSobre(hex, paleta) : hex === "#F3E9D6" ? "#2F3B2F" : "#F3E9D6");

  const principal = roles?.principal ?? c(0);
  const fondo = roles?.fondo ?? c(2);
  const acento = roles?.acento ?? c(1);
  const palabra = id?.voz?.palabras_si?.[0];

  const tarjetas: Tarjeta[] = [
    // El logo, protagonista
    {
      x: 26,
      y: 14,
      w: 42,
      rot: -4,
      z: 1,
      fondo: "#ffffff",
      alto: "aspect-square",
      cont: logo ? (
        <img src={logo} alt="" className="size-full object-contain" draggable={false} />
      ) : (
        <span className="m-auto block size-1/2 rounded-full" style={{ background: c(0) }} />
      ),
    },
    // Aa en la tipografía de títulos
    {
      x: 2,
      y: 4,
      w: 28,
      rot: 6,
      z: 0.5,
      fondo: principal,
      alto: "aspect-[3/4]",
      cont: (
        <div className="flex size-full flex-col justify-between p-[10%]" style={{ color: sobre(principal) }}>
          <span className="text-[clamp(2rem,4vw,3.4rem)] leading-none" style={{ fontFamily: titulos ?? "var(--font-display)" }}>
            Aa
          </span>
          {id && <span className="truncate text-[0.625rem] font-semibold tracking-[0.12em] uppercase opacity-80">{id.tipografias.titulos}</span>}
        </div>
      ),
    },
    // Colores con su código
    ...colores.slice(0, 3).map(
      (hex, i): Tarjeta => ({
        x: [70, 76, 71][i],
        y: [4, 40, 70][i],
        w: 22,
        rot: [8, -7, 4][i],
        z: [1.4, 0.8, 1.2][i],
        fondo: hex,
        alto: "aspect-[4/5]",
        cont: (
          <div className="flex size-full items-end p-[8%]">
            <span className="rounded-[4px] bg-white/90 px-1.5 py-0.5 font-mono text-[0.625rem] font-semibold text-grafito uppercase">
              {hex}
            </span>
          </div>
        ),
      }),
    ),
    // El nombre en su tipografía
    {
      x: 6,
      y: 60,
      w: 46,
      rot: -3,
      z: 1.6,
      fondo,
      alto: "aspect-[5/3]",
      cont: (
        <div className="flex size-full flex-col justify-center gap-1 p-[8%]" style={{ color: roles?.texto ?? "#2F3B2F" }}>
          {id ? (
            <>
              <span className="text-[clamp(1.2rem,2.4vw,1.9rem)] leading-tight" style={{ fontFamily: titulos }}>
                {id.nombre}
              </span>
              {id.eslogan && (
                <span className="line-clamp-2 text-[0.75rem] opacity-80" style={{ fontFamily: texto }}>
                  {id.eslogan}
                </span>
              )}
            </>
          ) : (
            <>
              <span className="h-3 w-3/4 rounded-full bg-current opacity-80" />
              <span className="h-2 w-1/2 rounded-full bg-current opacity-40" />
            </>
          )}
        </div>
      ),
    },
    // Una palabra de la marca, en itálica
    {
      x: 46,
      y: 72,
      w: 22,
      rot: 9,
      z: 2,
      fondo: acento,
      alto: "aspect-square",
      cont: (
        <div className="grid size-full place-items-center p-[10%] text-center" style={{ color: sobre(acento) }}>
          {palabra ? (
            <span className="line-clamp-3 text-[clamp(0.85rem,1.4vw,1.1rem)] italic" style={{ fontFamily: titulos }}>
              {palabra}
            </span>
          ) : (
            <span className="text-[clamp(1.4rem,2.6vw,2rem)]" style={{ fontFamily: texto ?? "inherit" }}>
              Aa
            </span>
          )}
        </div>
      ),
    },
  ];

  useEffect(() => {
    const raiz = ref.current;
    if (!raiz) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const piezas = gsap.utils.toArray<HTMLElement>("[data-tarjeta]", raiz);
    const ctx = gsap.context(() => {
      gsap.from(piezas, {
        y: -70,
        rotation: () => gsap.utils.random(-14, 14),
        opacity: 0,
        duration: 0.5,
        ease: "back.out(1.6)",
        stagger: 0.07,
        delay: 0.15,
      });
    }, raiz);

    // Se mueve apenas con el mouse (solo con mouse, como el scroll suave de la web)
    const mover = gsap.utils.toArray<HTMLElement>("[data-par]", raiz).map((p) => ({
      x: gsap.quickTo(p, "x", { duration: 0.6, ease: "power2.out" }),
      y: gsap.quickTo(p, "y", { duration: 0.6, ease: "power2.out" }),
      z: Number(p.dataset.z ?? 1),
    }));
    const alMover = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = raiz.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
      const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
      for (const m of mover) {
        m.x(dx * 14 * m.z);
        m.y(dy * 10 * m.z);
      }
    };
    window.addEventListener("pointermove", alMover);
    return () => {
      window.removeEventListener("pointermove", alMover);
      ctx.revert();
    };
  }, [marca]);

  return (
    <div ref={ref} aria-hidden className="relative mx-auto aspect-[1/1] w-full max-w-[520px] select-none">
      {/* Halo difuso de fondo: el único permitido por el manual, nunca detrás de texto */}
      <div className="pointer-events-none absolute inset-[8%] -z-10 rounded-full bg-[radial-gradient(circle,rgba(255,92,26,0.22),transparent_68%)] blur-2xl" />
      {tarjetas.map((t, i) => (
        <div
          key={i}
          data-tarjeta
          className="absolute"
          style={{ left: `${t.x}%`, top: `${t.y}%`, width: `${t.w}%`, rotate: `${t.rot}deg` }}
        >
          <div data-par data-z={t.z}>
          <div
            className={`${t.alto ?? ""} overflow-hidden rounded-[14px] shadow-[0_18px_40px_-18px_rgba(30,30,28,0.45),inset_0_0_0_1px_rgba(0,0,0,0.06)]`}
            style={{ background: t.fondo }}
          >
            {t.cont}
          </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** El logo de la marca como lo puede ver la persona: con marca de agua si no pagó */
export function useLogo(marca: MarcaGuardada | null | undefined, pagada = false) {
  const identidad = marca?.identidad;
  const logo = marca ? logoDeMarca(marca.logos ?? [], marca.elegido) : null;
  const src = logo?.imagen ?? (identidad?.logo?.isotipo_svg ? svgADataUrl(identidad.logo.isotipo_svg) : undefined);
  const previa = useImagenPrevia(src, !pagada, "#ffffff");
  return pagada ? (src ?? null) : previa;
}

/** La marca guardada en esta pestaña (undefined mientras se lee, null si no hay) */
export function useMarcaDeLaPestana() {
  const [marca, setMarca] = useState<MarcaGuardada | null | undefined>(undefined);
  useEffect(() => {
    try {
      const m = JSON.parse(sessionStorage.getItem(CLAVE_IDENTIDAD) ?? "null") as MarcaGuardada | null;
      setMarca(m?.identidad?.nombre ? m : null);
      if (m?.identidad?.fuentes_url) cargarFuentes(m.identidad.fuentes_url);
    } catch {
      setMarca(null);
    }
  }, []);
  return marca;
}

/** El moodboard con la marca de esta pestaña, o con los tonos de la portada si todavía no hay */
export function MoodboardDeLaPestana() {
  const marca = useMarcaDeLaPestana();
  const logo = useLogo(marca);
  return <Moodboard marca={marca} logo={logo} />;
}
