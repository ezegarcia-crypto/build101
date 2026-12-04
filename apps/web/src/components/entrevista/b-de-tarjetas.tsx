"use client";

import gsap from "gsap";
import { useEffect, useMemo, useRef, useState } from "react";

import type { Color } from "@/components/brandbook/identidad";

// La B de tarjetas: mientras la IA trabaja, tarjetas sueltas se acomodan hasta formar la B modular del logo, como
// en la portada. Las casillas salen de las dos piezas del isotipo oficial (public/marca/isotipo-C-b-modular.svg),
// sin redibujarlo. Con la paleta de la persona, las tarjetas son de sus colores; sin paleta, los de BrandIA.
// - grande (esperas largas: la marca, los caminos, el feed, BranderIA, la web): ~140 tarjetas que llegan desde
//   lejos; después se dan vuelta de a una.
// - chica (esperas cortas, al lado de un texto: el chat, otra paleta, otros logos): ~35 tarjetas que se arman
//   rápido y se dan vuelta seguido.
// Con `listo`, las tarjetas se vuelven las dos piezas del logo y se encastran como un rompecabezas: queda la B de
// BrandIA, grafito arriba y naranja abajo. Con `revelar` (la paleta de la marca recién hecha), después del
// encastre la B se tiñe con sus colores: es el momento en que aparece la identidad. Al final llama a alTerminar.
// Si la persona pidió menos movimiento, aparece armada y quieta.

const PIEZA_ARRIBA = "M10,12 H38.5 A17.5,17.5 0 0 1 38.5,47 H36 V59 H20 V47 H10 Z";
const PIEZA_ABAJO = "M10,53 H18 V61 H38 V53 H54.5 A17.5,17.5 0 0 1 54.5,88 H10 Z";
// Sin marca todavía: los colores de BrandIA (paleta Taller), con poco naranja
const BRANDIA = ["#1E1E1C", "#C9C6BE", "#5C5A54", "#1E1E1C", "#EDECE8", "#C9C6BE", "#FF5C1A", "#5C5A54", "#1E1E1C", "#C9C6BE"];

/** Cuánto esperar a que termine el encastre antes de mostrar el resultado (ms) */
export const CIERRE = { grande: 1800, chica: 750, revelar: 2800 };

type Casilla = { x: number; y: number; arriba: boolean; color: string; papel: boolean };

const esHex = (v?: string) => !!v && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v.trim());

/** Las casillas dentro de la B, en unidades del isotipo (x de 10 a 72, y de 12 a 88) */
function casillas(colores: string[], paso: number): Casilla[] {
  if (typeof document === "undefined") return [];
  const c = document.createElement("canvas").getContext("2d");
  if (!c) return [];
  const arriba = new Path2D(PIEZA_ARRIBA);
  const abajo = new Path2D(PIEZA_ABAJO);
  const lista: Casilla[] = [];
  let n = 0;
  for (let y = 12 + paso / 2; y < 88; y += paso)
    for (let x = 10 + paso / 2; x < 72; x += paso) {
      const a = c.isPointInPath(arriba, x, y);
      if (a || c.isPointInPath(abajo, x, y)) {
        // Un orden fijo pero salteado, para que los colores no queden en franjas
        const k = (n * 7 + Math.floor(n / 3)) % colores.length;
        lista.push({ x, y, arriba: a, color: colores[k]!, papel: paso < 7 && n % 9 === 4 });
        n++;
      }
    }
  return lista;
}

export function BDeTarjetas({
  paleta,
  chica = false,
  listo = false,
  revelar,
  alTerminar,
  className,
}: {
  /** La paleta de la marca de la persona, si ya la hay */
  paleta?: Color[];
  chica?: boolean;
  listo?: boolean;
  /** La paleta de la marca recién hecha: al terminar, la B se tiñe con ella */
  revelar?: Color[];
  /** Cuando terminó de desarmarse (solo con `listo`) */
  alTerminar?: () => void;
  /** El tamaño: por defecto 270 px de alto como máximo (grande) o 36 px (chica) */
  className?: string;
}) {
  const raiz = useRef<HTMLDivElement>(null);
  const [lista, setLista] = useState<Casilla[]>([]);
  const paso = chica ? 9.4 : 5.2;

  const colores = useMemo(() => {
    const p = (paleta ?? []).map((c) => c.hex).filter(esHex);
    return p.length ? p : BRANDIA;
  }, [paleta]);
  useEffect(() => setLista(casillas(colores, paso)), [colores, paso]);

  // Armado: las tarjetas llegan y se acomodan en la B. Después, algunas se dan vuelta solas.
  useEffect(() => {
    const el = raiz.current;
    if (!el || !lista.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const piezas = gsap.utils.toArray<HTMLElement>("[data-casilla]", el);
    const lejos = chica ? 26 : 260;
    const ctx = gsap.context(() => {
      gsap.from(piezas, {
        x: () => gsap.utils.random(-lejos, lejos),
        y: () => gsap.utils.random(-lejos * 0.8, lejos * 0.8),
        rotation: () => gsap.utils.random(-50, 50),
        scale: () => gsap.utils.random(1.4, 2.6),
        opacity: 0,
        duration: chica ? 0.5 : 1.6,
        ease: "power2.out",
        stagger: { each: chica ? 0.008 : 0.012, from: "random" },
      });
      // Mientras la IA sigue: de a una, tarjetas que se dan vuelta (nunca una pantalla quieta)
      gsap.to(piezas, {
        rotationY: 180,
        duration: chica ? 0.3 : 0.5,
        ease: "power2.inOut",
        delay: chica ? 0.6 : 1.8,
        stagger: { each: chica ? 0.12 : 0.35, from: "random", repeat: -1, yoyo: true, repeatDelay: chica ? 1.2 : 2.8 },
      });
    }, el);
    return () => ctx.revert();
  }, [lista, chica]);

  // Listo: las tarjetas se tiñen con los colores de las dos piezas, se vuelven las piezas del logo y se encastran
  // (la lengüeta de arriba entra en la muesca de abajo, back.out(1.6)). Queda el isotipo de BrandIA, en un color.
  useEffect(() => {
    const el = raiz.current;
    if (!listo || !el || !lista.length) return;
    const piezas = gsap.utils.toArray<HTMLElement>("[data-casilla]", el);
    const logo = el.querySelector<SVGElement>("[data-logo-b]");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(piezas, { opacity: 0 });
      gsap.set(logo, { opacity: 1 });
      alTerminar?.();
      return;
    }
    // GSAP no anima "var(--…)": se lee el color real del manual
    const css = getComputedStyle(document.documentElement);
    const real = (v: string) => css.getPropertyValue(v).trim();
    const [tinta, naranja] = [real("--foreground"), real("--naranja")];
    const ctx = gsap.context(() => {
      gsap.killTweensOf(piezas);
      const t = gsap.timeline({ onComplete: alTerminar });
      t.to(piezas, { rotationY: 0, x: 0, y: 0, rotation: 0, scale: 1, opacity: 1, duration: 0.3, ease: "power2.out" });
      t.to(
        piezas,
        {
          backgroundColor: (i: number) => (lista[i]?.arriba ? tinta : naranja),
          duration: 0.5,
          ease: "power2.out",
          stagger: { each: 0.004, from: "start" },
        },
        "<",
      );
      // Las piezas del logo aparecen un poco separadas, sobre las tarjetas
      t.set("[data-pieza-arriba]", { y: -7 });
      t.set("[data-pieza-abajo]", { y: 7 });
      t.to(logo, { opacity: 1, duration: 0.35, ease: "power2.out" }, ">-0.05");
      t.to(piezas, { opacity: 0, scale: 0.6, duration: 0.35, ease: "power2.in", stagger: { each: 0.002, from: "random" } }, "<");
      // Encastre
      t.to("[data-pieza-arriba]", { y: 0, duration: 0.5, ease: "back.out(1.6)" }, ">-0.05");
      t.to("[data-pieza-abajo]", { y: 0, duration: 0.5, ease: "back.out(1.6)" }, "<");
      t.to(el, { scale: 1.05, duration: 0.18, ease: "power2.out", yoyo: true, repeat: 1 }, ">-0.12");
      // La marca nueva: la B toma sus colores (principal arriba, acento abajo)
      const nueva = (revelar ?? []).filter((c) => esHex(c.hex));
      if (nueva.length) {
        const de = (rol: string) => nueva.find((c) => c.rol === rol)?.hex;
        t.to("[data-pieza-arriba]", { fill: de("principal") ?? nueva[0]!.hex, duration: 0.6, ease: "power2.inOut" }, ">0.25");
        t.to("[data-pieza-abajo]", { fill: de("acento") ?? nueva[1]?.hex ?? nueva[0]!.hex, duration: 0.6, ease: "power2.inOut" }, "<0.1");
      }
      t.timeScale(chica ? 2.4 : 1);
    }, el);
    return () => ctx.revert();
  }, [listo, lista, alTerminar, revelar, chica]);

  return (
    <div
      ref={raiz}
      aria-hidden
      className={`relative aspect-[62/76] shrink-0 [perspective:600px] ${className ?? (chica ? "h-9" : "w-[min(64vw,270px)]")}`}
    >
      <div data-b className="absolute inset-0">
        {lista.map((c, i) => (
          <span
            key={i}
            data-casilla
            // En modo oscuro, un borde claro finito: si no, los colores oscuros de la marca se pierden contra el fondo
            className={`absolute ${chica ? "rounded-[1px]" : "rounded-[2px] shadow-[0_2px_6px_-2px_rgba(30,30,28,0.35)]"} dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.22)]`}
            style={{
              left: `${((c.x - 10 - paso / 2) / 62) * 100}%`,
              top: `${((c.y - 12 - paso / 2) / 76) * 100}%`,
              width: `${((paso * 0.86) / 62) * 100}%`,
              height: `${((paso * 0.86) / 76) * 100}%`,
              background: c.color,
            }}
          >
            {c.papel && <span className="absolute inset-x-[20%] top-[45%] h-[12%] rounded-full bg-black/25" />}
          </span>
        ))}
      </div>
      {/* El isotipo oficial (public/marca/isotipo-C-b-modular.svg), las dos piezas tal cual: aparece al terminar */}
      <svg data-logo-b viewBox="0 0 62 76" className="absolute inset-0 size-full text-foreground opacity-0" aria-hidden="true">
        <g transform="translate(-10,-12)">
          <path data-pieza-arriba fill="currentColor" d="M10,12 H38.5 A17.5,17.5 0 0 1 38.5,47 H36 V59 H20 V47 H10 Z" />
          <path data-pieza-abajo fill="var(--naranja)" d="M10,53 H18 V61 H38 V53 H54.5 A17.5,17.5 0 0 1 54.5,88 H10 Z" />
        </g>
      </svg>
    </div>
  );
}
