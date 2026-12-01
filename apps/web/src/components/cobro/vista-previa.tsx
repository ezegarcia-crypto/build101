"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useState } from "react";

import { svgConTamano } from "@/components/brandbook/identidad";
import { type EstadoDeLaMarca, estadoDeLaMarca, vistaPreviaActiva } from "@/lib/cobro-pantallas";

import { AvisoDevuelta, AvisoPendiente } from "./aviso-marca";

// Lo gratis y lo pago (B2 del plan de la beta): mientras la marca no está paga, el logo se ve en baja resolución y
// con la marca de agua de BrandIA. No es un filtro encima: la imagen se rehace chica y con la marca de agua
// adentro, así lo que se guarda con clic derecho también es la vista previa. Al pagar se ve la original.

const Estado = createContext<EstadoDeLaMarca | null>(null);

/**
 * Envuelve una pantalla: lo que está adentro se ve como vista previa si la marca no está paga.
 * Mientras el cobro sea de mentira, solo si se simuló un estado en la muestra (vistaPreviaActiva).
 */
export function ConVistaPrevia({ children }: { children: React.ReactNode }) {
  const estado = useEstadoDeLaMarca();
  const [activa, setActiva] = useState(false);
  useEffect(() => setActiva(vistaPreviaActiva()), []);
  return <Estado.Provider value={activa ? estado : null}>{children}</Estado.Provider>;
}

/** true si lo de adentro se ve como vista previa: la marca no está paga (sin pagar, pendiente o devuelta). */
export const useEnVistaPrevia = () => {
  const e = useContext(Estado);
  return e !== null && !e.desbloqueada;
};

/** El estado de la marca que tiene la pantalla de alrededor (null si todavía no se sabe). */
export const useEstadoEnPantalla = () => useContext(Estado);

/**
 * El estado de la marca (lib/cobro-pantallas.ts). Mientras pregunta, null: no se tapa nada de entrada,
 * para que quien ya pagó no vea la marca de agua ni por un instante.
 */
export function useEstadoDeLaMarca() {
  const [estado, setEstado] = useState<EstadoDeLaMarca | null>(null);
  useEffect(() => {
    let vivo = true;
    estadoDeLaMarca()
      .then((e) => vivo && setEstado(e))
      .catch(() => {});
    return () => {
      vivo = false;
    };
  }, []);
  return estado;
}

/** Lado más largo de la vista previa, en píxeles: se reconoce el logo, pero no sirve para imprimir. */
const LADO_PREVIA = 160;
/** La vista previa se vuelve a agrandar a este tamaño, así la marca de agua se lee nítida encima */
const LADO_LIENZO = 640;

function cargar(src: string) {
  return new Promise<HTMLImageElement>((ok, mal) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = mal;
    img.src = src;
  });
}

/** Rehace la imagen chica, la agranda y le graba la marca de agua en diagonal. Devuelve un data URL. */
export async function aVistaPrevia(src: string, fondo?: string) {
  const img = await cargar(src);
  const ancho = img.naturalWidth || LADO_LIENZO;
  const alto = img.naturalHeight || LADO_LIENZO;
  const escala = LADO_PREVIA / Math.max(ancho, alto);

  const chico = document.createElement("canvas");
  chico.width = Math.max(1, Math.round(ancho * escala));
  chico.height = Math.max(1, Math.round(alto * escala));
  const c1 = chico.getContext("2d");
  if (!c1) throw new Error("sin lienzo");
  if (fondo) {
    c1.fillStyle = fondo;
    c1.fillRect(0, 0, chico.width, chico.height);
  }
  c1.drawImage(img, 0, 0, chico.width, chico.height);

  const grande = document.createElement("canvas");
  const k = LADO_LIENZO / Math.max(chico.width, chico.height);
  grande.width = Math.round(chico.width * k);
  grande.height = Math.round(chico.height * k);
  const c2 = grande.getContext("2d");
  if (!c2) throw new Error("sin lienzo");
  c2.imageSmoothingEnabled = true;
  c2.drawImage(chico, 0, 0, grande.width, grande.height);

  // La marca de agua: "BrandIA · vista previa" en diagonal, repetida, en grafito y blanco para que se lea en
  // cualquier fondo. Va con la letra del cuerpo de la app (Instrument Sans), no con la de la marca del cliente.
  c2.save();
  c2.translate(grande.width / 2, grande.height / 2);
  c2.rotate(-Math.PI / 7);
  const tam = Math.round(grande.width / 17);
  c2.font = `600 ${tam}px "Instrument Sans", system-ui, sans-serif`;
  c2.textAlign = "center";
  c2.textBaseline = "middle";
  const texto = "BrandIA · vista previa";
  const paso = tam * 3.4;
  for (let y = -grande.height; y <= grande.height; y += paso) {
    const corrido = (Math.round(y / paso) % 2) * (tam * 6);
    for (let x = -grande.width; x <= grande.width; x += tam * 12) {
      c2.lineWidth = Math.max(2, tam / 7);
      c2.strokeStyle = "rgba(255,255,255,.55)";
      c2.strokeText(texto, x + corrido, y);
      c2.fillStyle = "rgba(30,30,28,.38)";
      c2.fillText(texto, x + corrido, y);
    }
  }
  c2.restore();
  return grande.toDataURL("image/png");
}

/** La vista previa de una imagen, o null mientras se arma (o si no se pudo armar). */
export function useImagenPrevia(src: string | undefined, activa: boolean, fondo?: string) {
  const [previa, setPrevia] = useState<{ de: string; url: string } | null>(null);
  useEffect(() => {
    if (!activa || !src) return;
    let vivo = true;
    aVistaPrevia(src, fondo)
      .then((url) => vivo && setPrevia({ de: src, url }))
      .catch(() => vivo && setPrevia(null));
    return () => {
      vivo = false;
    };
  }, [src, activa, fondo]);
  return previa && previa.de === src ? previa.url : null;
}

/**
 * Una imagen de la marca del cliente (el logo y sus versiones). Fuera de la vista previa es un <img> común.
 * En la vista previa muestra la versión chica con marca de agua y, mientras se arma, un lugar vacío: nunca
 * deja ver la original.
 */
export function ImagenDeMarca({
  src,
  alt,
  className,
  fondo,
}: {
  src: string | undefined;
  alt: string;
  className?: string;
  /** Color de fondo para imágenes transparentes (el símbolo), así la marca de agua se lee */
  fondo?: string;
}) {
  const previa = useEnVistaPrevia();
  const url = useImagenPrevia(src, previa, fondo);
  if (!previa) return <img src={src} alt={alt} className={className} />;
  if (!url) return <span role="img" aria-label={alt} className={`${className ?? ""} animate-pulse bg-foreground/5`} />;
  return (
    <img
      src={url}
      alt={`${alt} (vista previa en baja resolución)`}
      className={className}
      draggable={false}
      onContextMenu={(e) => e.preventDefault()}
    />
  );
}

/** El isotipo SVG como data URL, para pasarlo por la vista previa */
export function svgADataUrl(svg: string, lado = 512) {
  let limpio = svgConTamano(svg, lado);
  if (!/xmlns=/.test(limpio)) limpio = limpio.replace(/<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(limpio)}`;
}

/** La línea arriba del brandbook que explica la vista previa, el pago pendiente o la devolución. Pagada, no se ve. */
export function AvisoVistaPrevia() {
  const e = useContext(Estado);
  if (!e || e.desbloqueada) return null;
  if (e.estado === "pendiente")
    return (
      <div className="mb-4">
        <AvisoPendiente compacto />
      </div>
    );
  if (e.estado === "devuelta")
    return (
      <div className="mb-4">
        <AvisoDevuelta el={e.devueltaEl} />
      </div>
    );
  return (
    <p className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[14px] border border-dashed px-4 py-3 text-[0.9375rem] text-muted-foreground">
      <span>
        <strong className="font-semibold text-foreground">Vista previa gratis.</strong> Tu logo se ve en baja resolución y
        con marca de agua.
      </span>
      <Link href="/crear/desbloquear" className="font-semibold text-accent-text underline-offset-4 hover:underline">
        Comprar mi marca →
      </Link>
    </p>
  );
}
