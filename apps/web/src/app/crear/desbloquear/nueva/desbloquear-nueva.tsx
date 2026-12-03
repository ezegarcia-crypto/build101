"use client";

import { Button, buttonVariants } from "@build101/ui/components/button";
import { cn } from "@build101/ui/lib/utils";
import gsap from "gsap";
import { ArrowRight, Check, Lock, Minus } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { Entrada } from "@/app/crear/proximamente/_piezas/entrada";
import { Clave, EnConstruccion } from "@/app/crear/proximamente/_piezas/piezas";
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
import { AvisoDevuelta, AvisoPendiente } from "@/components/cobro/aviso-marca";
import {
  COBRO_DE_MENTIRA,
  type EstadoDeLaMarca,
  estadoDeLaMarca,
  pagarMarca,
  type Precio,
  precioDeLaMarca,
} from "@/lib/cobro-pantallas";

import { Moodboard } from "@/app/crear/comparar/moodboard";
import { EJEMPLO, esEjemplo } from "@/app/crear/comparar/ejemplo";
import { CLAVE_BRANDERIA } from "@/components/branderia/branderia";

// PRUEBA ESTÉTICA (rama prueba-estetica): la misma "Desbloqueá tu marca", con los cambios de la auditoría:
// 1. el moodboard de la portada en la mitad derecha del título, con la marca de la persona;
// 2. "tu marca, andando": su marca aplicada (perfil de redes, tarjeta e historia) con su paleta de fondo;
// 3. lo gratis y lo pago en dos columnas en vez de la tabla;
// 4. más contraste de tamaños, halo de fondo, nombre letra por letra y radios del manual (4, 14 y píldora).
// La lógica del cobro es la misma que la versión actual.

const AL_PAGAR = [
  "Tu logo en alta, sin marca de agua, en sus 4 versiones",
  "El símbolo en SVG, para agrandarlo sin que se pixele",
  "Tu paleta y tus tipografías, con sus códigos",
  "El brandbook completo en PDF",
  "Tu marca guardada en tu cuenta, para volver cuando quieras",
];

type Fila = { que: string; gratis: string | boolean; pago: string | boolean };

const COMPARACION: Fila[] = [
  { que: "La entrevista por chat, escrita o con audios", gratis: true, pago: true },
  { que: "Nombres, caminos y paleta", gratis: true, pago: true },
  { que: "Tu logo", gratis: "En baja, con marca de agua", pago: "En alta, en sus 4 versiones" },
  { que: "El brandbook", gratis: "Para mirarlo acá", pago: "En PDF, para llevártelo" },
  { que: "Los archivos (.zip y SVG)", gratis: false, pago: true },
  { que: "Tu marca guardada en tu cuenta", gratis: false, pago: true },
];

const esHex = (v?: string) => !!v && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v.trim());

function leerMarca(): MarcaGuardada | null {
  try {
    const m = JSON.parse(sessionStorage.getItem(CLAVE_IDENTIDAD) ?? "null") as MarcaGuardada | null;
    return m?.identidad?.nombre ? m : null;
  } catch {
    return null;
  }
}

/** El logo de la marca como lo puede ver la persona: con marca de agua si no pagó */
function useLogo(marca: MarcaGuardada | null | undefined, pagada: boolean) {
  const identidad = marca?.identidad;
  const logo = marca ? logoDeMarca(marca.logos ?? [], marca.elegido) : null;
  const src = logo?.imagen ?? (identidad?.logo?.isotipo_svg ? svgADataUrl(identidad.logo.isotipo_svg) : undefined);
  const previa = useImagenPrevia(src, !pagada, "#ffffff");
  return pagada ? (src ?? null) : previa;
}

export function DesbloquearNueva() {
  const [marca, setMarca] = useState<MarcaGuardada | null | undefined>(undefined);
  const [precio, setPrecio] = useState<Precio | null>(null);
  const [estado, setEstado] = useState<EstadoDeLaMarca | null>(null);
  const desbloqueada = estado?.desbloqueada ?? false;
  const pendiente = estado?.estado === "pendiente";
  const [pagando, setPagando] = useState(false);
  const abriendo = useRef(false);
  const [error, setError] = useState("");
  const logo = useLogo(marca, desbloqueada);
  const identidad = marca?.identidad;

  useEffect(() => {
    setMarca(leerMarca());
    precioDeLaMarca()
      .then(setPrecio)
      .catch(() => {});
    estadoDeLaMarca()
      .then(setEstado)
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (identidad?.fuentes_url) cargarFuentes(identidad.fuentes_url);
  }, [identidad?.fuentes_url]);

  async function pagar() {
    if (COBRO_DE_MENTIRA || abriendo.current || desbloqueada) return;
    abriendo.current = true;
    setPagando(true);
    setError("");
    try {
      const { url } = await pagarMarca();
      window.location.assign(url);
    } catch {
      setError("No pudimos abrir el pago. Probá de nuevo en un rato: no se te cobró nada.");
      abriendo.current = false;
      setPagando(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-[1080px] overflow-x-clip px-4 py-12 sm:py-16">
      <Entrada className="flex flex-col gap-20">
        {/* 1 · El título con el moodboard a la derecha */}
        <header className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="flex flex-col gap-5">
            {COBRO_DE_MENTIRA && (
              <div data-entra>
                <EnConstruccion texto="Todavía no se cobra" />
              </div>
            )}
            <p data-entra className="label">
              BrandIA · tu marca
            </p>
            <h1 data-entra className="display text-balance">
              Desbloqueá <Clave>tu marca.</Clave>
            </h1>
            <p data-entra className="max-w-xl text-lg text-muted-foreground">
              Armarla y mirarla es gratis. Para llevártela en alta y usarla donde quieras, pagás una sola vez y es tuya.
            </p>
            {identidad && (
              <div data-entra className="flex flex-col gap-1 pt-2">
                <p className="label">Tu marca se llama</p>
                <NombreQueSeArma nombre={identidad.nombre} familia={identidad.tipografias.titulos} />
              </div>
            )}
          </div>
          <Moodboard marca={marca} logo={logo} />
        </header>

        {estado?.estado === "pendiente" && (
          <div data-entra>
            <AvisoPendiente />
          </div>
        )}
        {estado?.estado === "devuelta" && (
          <div data-entra>
            <AvisoDevuelta el={estado.devueltaEl} conBoton={false} />
          </div>
        )}

        {/* 2 · Tu marca andando + el pago */}
        <section className="grid items-stretch gap-3 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <TuMarcaAndando marca={marca} logo={logo} pagada={desbloqueada} />

          {desbloqueada ? (
            <YaEsTuya />
          ) : (
            <div
              data-entra
              className="flex flex-col gap-6 rounded-[14px] bg-primary p-6 text-primary-foreground sm:p-8"
              aria-labelledby="titulo-pago"
            >
              <div className="flex flex-col gap-1">
                <p className="label text-primary-foreground/60">Un solo pago</p>
                <h2 id="titulo-pago" className="text-3xl">
                  Llevate <span className="italic">tu marca.</span>
                </h2>
                <p className="text-primary-foreground/75">No es una suscripción: no se cobra nada más.</p>
              </div>

              {precio?.usd ? (
                <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-display text-7xl leading-none">{precio.usd}</span>
                  {precio.pesos && (
                    <span className="text-sm text-primary-foreground/75">se cobran {precio.pesos} uruguayos</span>
                  )}
                </p>
              ) : (
                <p className="font-display text-5xl leading-[1.05]">
                  Precio de lanzamiento, <span className="italic">muy pronto.</span>
                </p>
              )}

              <ul className="flex flex-col gap-2.5 border-t border-primary-foreground/15 pt-5 text-[0.9375rem]">
                {AL_PAGAR.map((i) => (
                  <li key={i} className="flex gap-2.5">
                    <Check aria-hidden className="mt-0.5 size-4 shrink-0" />
                    {i}
                  </li>
                ))}
              </ul>

              <div className="mt-auto flex flex-col gap-3 pt-2">
                {pendiente ? (
                  <p className="rounded-full border border-primary-foreground/30 px-5 py-3 text-center text-sm font-semibold">
                    Tu pago está pendiente: se desbloquea sola
                  </p>
                ) : (
                  <Button
                    size="lg"
                    onClick={pagar}
                    disabled={COBRO_DE_MENTIRA || pagando || !marca}
                    aria-describedby={COBRO_DE_MENTIRA ? "todavia-no-se-cobra" : undefined}
                    className="border-transparent bg-primary-foreground text-primary hover:bg-primary-foreground/90"
                  >
                    {pagando ? "Abriendo el pago…" : "Comprar mi marca"} <ArrowRight data-icon="inline-end" />
                  </Button>
                )}
                {COBRO_DE_MENTIRA && !pendiente && (
                  <p id="todavia-no-se-cobra" className="text-center text-sm font-semibold">
                    Todavía no se cobra: muy pronto vas a poder comprarla acá.
                  </p>
                )}
                {error && (
                  <p role="alert" className="text-sm font-semibold">
                    {error}
                  </p>
                )}
                <p className="flex items-start gap-2 text-sm text-primary-foreground/75">
                  <Lock aria-hidden className="mt-0.5 size-3.5 shrink-0" />
                  Pagás en la página de Mercado Pago, con tarjeta de crédito o débito, o con tu cuenta de Mercado Pago.
                  BrandIA nunca ve los datos de tu tarjeta.
                </p>
              </div>
            </div>
          )}
        </section>

        {/* 3 · Gratis y pago, en dos columnas */}
        <section className="flex flex-col gap-8" aria-labelledby="titulo-comparacion">
          <div data-entra className="flex flex-col gap-2">
            <p className="label">Sin letra chica</p>
            <h2 id="titulo-comparacion" className="text-[clamp(2rem,1.5rem+2vw,3rem)] leading-tight">
              Qué es gratis y <Clave>qué se paga.</Clave>
            </h2>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <Columna titulo="Gratis" bajada="Para armarla y mirarla" filas={COMPARACION} lado="gratis" />
            <Columna titulo="Desbloqueada" bajada="Para llevártela y usarla" filas={COMPARACION} lado="pago" />
          </div>
        </section>

        <section
          data-entra
          className="flex flex-col items-start gap-4 rounded-[14px] border border-dashed p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8"
        >
          <div className="flex max-w-2xl flex-col gap-1">
            <h2 className="text-2xl">¿También querés tus contenidos de cada mes?</h2>
            <p className="text-muted-foreground">
              Con «Tu marca andando», tu marca viene incluida y cada mes BrandIA te arma el calendario y los posteos,
              historias y reels con tu marca.
            </p>
          </div>
          <Link href="/crear/planes" className={`${buttonVariants({ variant: "outline", size: "lg" })} shrink-0`}>
            Ver los planes <ArrowRight data-icon="inline-end" />
          </Link>
        </section>
      </Entrada>
    </main>
  );
}

/** "Letra por letra": el nombre de la marca se arma en su tipografía */
function NombreQueSeArma({ nombre, familia }: { nombre: string; familia: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.from(el.querySelectorAll("[data-letra]"), {
        opacity: 0,
        y: 14,
        duration: 0.5,
        ease: "power2.out",
        stagger: 0.045,
        delay: 0.4,
      });
    }, el);
    return () => ctx.revert();
  }, [nombre]);
  return (
    <p
      ref={ref}
      aria-label={nombre}
      className="text-[clamp(2rem,1.6rem+1.6vw,2.75rem)] leading-tight"
      style={{ fontFamily: fuente(familia, "serif") }}
    >
      {[...nombre].map((l, i) => (
        <span key={i} data-letra aria-hidden className="inline-block whitespace-pre">
          {l}
        </span>
      ))}
    </p>
  );
}

function Columna({
  titulo,
  bajada,
  filas,
  lado,
}: {
  titulo: string;
  bajada: string;
  filas: Fila[];
  lado: "gratis" | "pago";
}) {
  const pago = lado === "pago";
  return (
    <div
      data-entra
      className={cn(
        "flex flex-col gap-5 rounded-[14px] p-6 sm:p-8",
        pago ? "border bg-card shadow-[0_24px_48px_-32px_rgba(30,30,28,0.35)]" : "border border-dashed",
      )}
    >
      <div className="flex flex-col gap-1">
        <h3 className="text-3xl">{pago ? <Clave>{titulo}</Clave> : titulo}</h3>
        <p className="text-muted-foreground">{bajada}</p>
      </div>
      <ul className="flex flex-col divide-y">
        {filas.map((f) => {
          const v = pago ? f.pago : f.gratis;
          return (
            <li key={f.que} className={cn("flex items-start gap-3 py-3 text-[0.9375rem]", v === false && "opacity-45")}>
              {v === false ? (
                <Minus aria-hidden className="mt-0.5 size-4 shrink-0" />
              ) : (
                <Check aria-hidden className="mt-0.5 size-4 shrink-0" />
              )}
              <span className="flex flex-col">
                <span className={cn(!pago && "text-muted-foreground", pago && "font-semibold")}>{f.que}</span>
                {typeof v === "string" && <span className="text-sm text-muted-foreground">{v}</span>}
                {v === false && <span className="sr-only">No incluido</span>}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Caso 05: la marca ya está paga. Nada invita a pagar de nuevo. */
function YaEsTuya() {
  return (
    <div data-entra role="status" className="flex flex-col gap-5 rounded-[14px] bg-primary p-6 text-primary-foreground sm:p-8">
      <span aria-hidden className="grid size-11 place-items-center rounded-full bg-primary-foreground text-primary">
        <Check className="size-5" />
      </span>
      <h2 className="font-display text-4xl">
        Tu marca ya <span className="italic">es tuya.</span>
      </h2>
      <p className="text-primary-foreground/75">
        Ya la pagaste: no tenés que pagar de nuevo. El logo en alta, todos los archivos y el brandbook en PDF te esperan
        en tu marca.
      </p>
      <Link
        href="/crear/marca"
        className={cn(
          buttonVariants({ size: "lg" }),
          "mt-auto self-start border-transparent bg-primary-foreground text-primary hover:bg-primary-foreground/90",
        )}
      >
        Ver mi marca <ArrowRight data-icon="inline-end" />
      </Link>
    </div>
  );
}

/** Lo real que hay para mostrar la marca andando: lo de Pizca si es la de ejemplo, o las fotos de BranderIA propias */
type Recursos = { ejemplo: boolean; feed: string[]; historia: string | null; productos: { nombre: string; url: string }[] };

function useRecursos(marca: MarcaGuardada | null | undefined): Recursos {
  const [r, setR] = useState<Recursos>({ ejemplo: false, feed: [], historia: null, productos: [] });
  useEffect(() => {
    if (!marca) return;
    if (esEjemplo()) {
      const feed = EJEMPLO.feed.map((f) => f.url);
      // La historia: una escena vertical del reel; las tarjetas personales primero en los productos
      const historia = EJEMPLO.feed.find((f) => f.clave.startsWith("escena"))?.url ?? feed[0] ?? null;
      const productos = [...EJEMPLO.productos].sort((a, b) => Number(/tarjeta/i.test(b.nombre)) - Number(/tarjeta/i.test(a.nombre)));
      setR({ ejemplo: true, feed: feed.filter((f) => f !== historia), historia, productos });
      return;
    }
    try {
      const b = JSON.parse(sessionStorage.getItem(CLAVE_BRANDERIA) ?? "null") as {
        productos?: { id: string; nombre: string }[];
        fotos?: Record<string, string>;
      } | null;
      const productos = (b?.productos ?? []).flatMap((p) => (b?.fotos?.[p.id] ? [{ nombre: p.nombre, url: b.fotos[p.id]! }] : []));
      setR({ ejemplo: false, feed: [], historia: null, productos });
    } catch {
      // Sin productos: se dibujan con la paleta
    }
  }, [marca]);
  return r;
}

/**
 * Retirada visual: la marca de la persona andando, con SU paleta de fondo: su perfil de redes, una historia y sus
 * productos. Con la marca de ejemplo (Pizca) son las piezas reales que generó la IA en esa prueba, marcadas como
 * ejemplo; con una marca propia, sus fotos de BranderIA si las tiene y, lo que falta, dibujado con su paleta.
 */
function TuMarcaAndando({
  marca,
  logo,
  pagada,
}: {
  marca: MarcaGuardada | null | undefined;
  logo: string | null;
  pagada: boolean;
}) {
  const identidad = marca?.identidad;
  const rec = useRecursos(marca);

  if (marca === undefined) return <div data-entra className="min-h-96 rounded-[14px] border bg-card" aria-hidden />;

  if (!identidad)
    return (
      <div data-entra className="flex flex-col items-start justify-center gap-4 rounded-[14px] border bg-card p-6 sm:p-8">
        <p className="label">Tu vista previa</p>
        <h2 className="text-3xl">
          Todavía no armaste <Clave>tu marca</Clave> en esta pestaña.
        </h2>
        <p className="text-muted-foreground">
          Contale tu negocio a BrandIA y en unos minutos ves tu nombre, tu paleta y tu logo. Eso es gratis.
        </p>
        <Link href="/crear" className={buttonVariants({ size: "lg" })}>
          Armar mi marca gratis <ArrowRight data-icon="inline-end" />
        </Link>
      </div>
    );

  const paleta = identidad.paleta.filter((c) => esHex(c.hex));
  const r = rolesDe(paleta);
  const sobre = (hex: string) => textoSobre(hex, paleta);
  const titulos = fuente(identidad.tipografias.titulos, "serif");
  const texto = fuente(identidad.tipografias.texto, "sans-serif");
  const usuario = identidad.nombre
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
  const bio = identidad.voz?.ejemplos?.bio_instagram;
  const palabra = identidad.voz?.palabras_si?.[0];
  const tonos = [r.principal, r.acento, r.fondo, r.acento, r.principal, r.texto, r.fondo, r.principal, r.acento];

  const Avatar = ({ className }: { className?: string }) => (
    <span
      className={cn("grid shrink-0 place-items-center overflow-hidden rounded-full bg-white ring-2 ring-offset-2", className)}
      style={{ ["--tw-ring-color" as string]: r.principal, ["--tw-ring-offset-color" as string]: "#fff" }}
    >
      {logo ? (
        <img src={logo} alt="" draggable={false} onContextMenu={(e) => e.preventDefault()} className="size-full object-contain" />
      ) : (
        <span className="size-full animate-pulse bg-black/5" />
      )}
    </span>
  );

  return (
    <div
      data-entra
      className="relative flex flex-col gap-5 overflow-hidden rounded-[14px] p-5 sm:p-7"
      style={{ background: r.fondo, color: r.texto, fontFamily: texto }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[0.6875rem] font-semibold tracking-[0.14em] uppercase opacity-75">Tu marca, andando</p>
        <span className="rounded-full border border-dashed border-current px-2.5 py-0.5 text-[0.6875rem] font-semibold tracking-[0.08em] uppercase opacity-75">
          {rec.ejemplo ? "Ejemplo · Pizca, marca de prueba" : pagada ? "Tu marca" : "Vista previa"}
        </span>
      </div>

      <div className="grid grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] items-start gap-3">
        {/* El perfil de redes, como en el celular */}
        <div className="flex flex-col overflow-hidden rounded-[14px] bg-white text-[#111] shadow-[0_24px_50px_-28px_rgba(0,0,0,0.55)]">
          <div className="flex items-center gap-3 px-3.5 pt-3.5">
            <Avatar className="size-12" />
            <div className="min-w-0 leading-tight">
              <p className="truncate text-[0.8125rem] font-semibold" style={{ fontFamily: "system-ui, sans-serif" }}>
                {usuario}
              </p>
              <p className="truncate text-[0.8125rem]" style={{ fontFamily: titulos, color: r.principal }}>
                {identidad.nombre}
              </p>
            </div>
          </div>
          {bio && (
            <p className="line-clamp-3 px-3.5 pt-2 text-[0.6875rem] leading-snug text-[#333]" style={{ fontFamily: "system-ui, sans-serif" }}>
              {bio}
            </p>
          )}
          <div className="mx-3.5 mt-2.5 mb-2.5 flex gap-1.5">
            <span
              className="flex-1 rounded-[6px] py-1 text-center text-[0.6875rem] font-semibold"
              style={{ background: r.principal, color: sobre(r.principal), fontFamily: "system-ui, sans-serif" }}
            >
              Seguir
            </span>
            <span className="flex-1 rounded-[6px] bg-[#efefef] py-1 text-center text-[0.6875rem] font-semibold" style={{ fontFamily: "system-ui, sans-serif" }}>
              Mensaje
            </span>
          </div>
          <div className="grid grid-cols-3 gap-px bg-white">
            {Array.from({ length: 9 }, (_, i) => {
              const foto = rec.feed[i];
              const c = tonos[i]!;
              return foto ? (
                <img key={i} src={foto} alt="" draggable={false} className="aspect-square w-full object-cover" />
              ) : (
                <span key={i} className="grid aspect-square place-items-center" style={{ background: c }}>
                  {i === 0 && (
                    <span className="text-lg" style={{ fontFamily: titulos, color: sobre(c) }}>
                      Aa
                    </span>
                  )}
                </span>
              );
            })}
          </div>
        </div>

        {/* Una historia */}
        <div
          className="relative aspect-[9/16] overflow-hidden rounded-[14px] shadow-[0_24px_50px_-28px_rgba(0,0,0,0.55)]"
          style={{ background: r.principal, color: rec.historia ? "#fff" : sobre(r.principal) }}
        >
          {rec.historia && <img src={rec.historia} alt="" draggable={false} className="absolute inset-0 size-full object-cover" />}
          {rec.historia && <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/70" />}
          <div className="absolute inset-x-2.5 top-2.5 flex gap-1">
            {[0, 1, 2].map((i) => (
              <span key={i} className={cn("h-0.5 flex-1 rounded-full bg-current", i === 0 ? "opacity-95" : "opacity-40")} />
            ))}
          </div>
          <div className="absolute inset-x-2.5 top-5 flex items-center gap-1.5">
            <Avatar className="size-6 ring-1 ring-offset-0" />
            <span className="truncate text-[0.625rem] font-semibold" style={{ fontFamily: "system-ui, sans-serif" }}>
              {usuario}
            </span>
          </div>
          <div className="absolute inset-x-3 bottom-4 flex flex-col items-start gap-2">
            {palabra && (
              <span
                className="rounded-[4px] px-2 py-0.5 text-[0.6875rem] font-semibold"
                style={{ background: r.acento, color: sobre(r.acento), fontFamily: titulos }}
              >
                #{palabra.replace(/\s+/g, "")}
              </span>
            )}
            <span className="text-[clamp(1.05rem,0.8rem+0.9vw,1.5rem)] leading-[1.05] font-bold" style={{ fontFamily: titulos }}>
              {identidad.eslogan || identidad.nombre}
            </span>
          </div>
        </div>
      </div>

      {/* En tus productos: las fotos reales si las hay; si no, la tarjeta personal con la paleta */}
      {rec.productos.length ? (
        <div className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)] items-end gap-3">
          {rec.productos.slice(0, 3).map((p, i) => (
            <figure key={p.url} className="flex flex-col gap-1.5">
              <img
                src={p.url}
                alt=""
                draggable={false}
                className={cn(
                  "w-full rounded-[14px] object-cover shadow-[0_24px_50px_-28px_rgba(0,0,0,0.55)]",
                  i === 0 ? "aspect-[4/3]" : "aspect-square",
                )}
              />
              <figcaption className="truncate text-[0.6875rem] font-semibold opacity-75">{p.nombre}</figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <div className="relative h-28 sm:h-36">
          <div
            className="absolute top-2 left-[6%] flex aspect-[1.75] h-full -rotate-3 items-center justify-center rounded-[4px] shadow-[0_18px_40px_-20px_rgba(0,0,0,0.45)]"
            style={{ background: r.principal }}
          >
            <Avatar className="size-14 ring-0 ring-offset-0" />
          </div>
          <div className="absolute top-0 right-[6%] flex aspect-[1.75] h-full rotate-2 flex-col justify-end gap-0.5 rounded-[4px] bg-white p-4 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.45)]">
            <span className="text-xl leading-tight" style={{ fontFamily: titulos, color: r.principal }}>
              {identidad.nombre}
            </span>
            <span className="h-1.5 w-2/3 rounded-full opacity-25" style={{ background: r.texto }} />
            <span className="h-1.5 w-1/2 rounded-full opacity-25" style={{ background: r.texto }} />
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <ul className="flex gap-1.5" aria-label="Tu paleta">
          {paleta.slice(0, 6).map((c) => (
            <li key={c.hex} title={c.hex} className="size-6 rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,.12)]" style={{ background: c.hex }} />
          ))}
        </ul>
        {/* Con el color de la marca: en su lienzo no va el naranja de BrandIA */}
        <Link
          href="/crear/marca"
          className="text-sm underline-offset-4 opacity-80 hover:underline hover:opacity-100"
          style={{ color: r.texto }}
        >
          ← Volver a mi marca
        </Link>
      </div>
    </div>
  );
}
