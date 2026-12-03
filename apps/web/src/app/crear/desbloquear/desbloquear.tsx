"use client";

import { Button, buttonVariants } from "@build101/ui/components/button";
import { cn } from "@build101/ui/lib/utils";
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
  vistaPreviaActiva,
} from "@/lib/cobro-pantallas";

// "Desbloqueá tu marca": la vista previa de la marca de la persona, qué es gratis y qué se paga, el precio y el
// botón para pagar. Los datos del cobro vienen de lib/cobro-pantallas.ts.

/** Lo que te llevás al pagar. Lo mismo que dice el plan "Tu marca" en lib/planes.ts, contado como entrega. */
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

export function Desbloquear() {
  const [marca, setMarca] = useState<MarcaGuardada | null | undefined>(undefined);
  const [precio, setPrecio] = useState<Precio | null>(null);
  const [estado, setEstado] = useState<EstadoDeLaMarca | null>(null);
  const desbloqueada = estado?.desbloqueada ?? false;
  const pendiente = estado?.estado === "pendiente";
  const [pagando, setPagando] = useState(false);
  // Caso 05 (pago repetido): un doble clic no puede abrir dos pagos. El estado tarda un instante en desactivar el
  // botón; la referencia frena el segundo clic en el acto.
  const abriendo = useRef(false);
  const [error, setError] = useState("");
  // Mientras el cobro sea de mentira, la marca se ve entera, sin marca de agua, salvo que el equipo simule un
  // estado en la muestra (/crear/muestra-cobro). Se lee después de cargar, como en ConVistaPrevia.
  const [previaActiva, setPreviaActiva] = useState(false);

  useEffect(() => {
    setPreviaActiva(vistaPreviaActiva());
    setMarca(leerMarca());
    precioDeLaMarca()
      .then(setPrecio)
      .catch(() => {});
    estadoDeLaMarca()
      .then(setEstado)
      .catch(() => {});
  }, []);

  async function pagar() {
    // Mientras el cobro sea de mentira, el botón no lleva a ningún lado (ni a la muestra): todavía no se cobra.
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
      <Entrada className="flex flex-col gap-14">
        <header className="flex flex-col gap-5">
          {COBRO_DE_MENTIRA && (
            <div data-entra>
              <EnConstruccion texto="Todavía no se cobra" />
            </div>
          )}
          <p data-entra className="label">
            BrandIA · tu marca
          </p>
          <h1 data-entra className="display max-w-3xl text-balance">
            Desbloqueá <Clave>tu marca.</Clave>
          </h1>
          <p data-entra className="max-w-2xl text-lg text-muted-foreground">
            Armarla y mirarla es gratis. Para llevártela en alta y usarla donde quieras, pagás una sola vez y es tuya.
          </p>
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

        <section className="grid items-stretch gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <TuVistaPrevia marca={marca} pagada={desbloqueada || !previaActiva} />

          {desbloqueada ? (
            <YaEsTuya />
          ) : (
          <div
            data-entra
            className="flex flex-col gap-5 rounded-[14px] bg-primary p-6 text-primary-foreground sm:p-8"
            aria-labelledby="titulo-pago"
          >
            <div className="flex flex-col gap-1">
              <h2 id="titulo-pago" className="text-2xl">
                Tu marca
              </h2>
              <p className="text-primary-foreground/75">Un solo pago. No es una suscripción: no se cobra nada más.</p>
            </div>

            {/* Sin precio cerrado por los socios, no se muestra ningún número (design-system, punto 3) */}
            {precio?.usd ? (
              <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-display text-5xl">{precio.usd}</span>
                {precio.pesos && (
                  <span className="text-sm text-primary-foreground/75">se cobran {precio.pesos} uruguayos</span>
                )}
              </p>
            ) : (
              <p className="flex flex-col gap-1">
                <span className="font-display text-4xl">
                  Precio de lanzamiento, <span className="italic">muy pronto.</span>
                </span>
              </p>
            )}

            <div className="flex flex-col gap-3">
              <p className="label text-primary-foreground/75">Al desbloquear te llevás</p>
              <ul className="flex flex-col gap-2.5 text-[0.9375rem]">
                {AL_PAGAR.map((i) => (
                  <li key={i} className="flex gap-2.5">
                    <Check aria-hidden className="mt-0.5 size-4 shrink-0" />
                    {i}
                  </li>
                ))}
              </ul>
            </div>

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

        <section className="flex flex-col gap-6" aria-labelledby="titulo-comparacion">
          <h2 data-entra id="titulo-comparacion">
            Qué es gratis y qué se paga
          </h2>
          {COBRO_DE_MENTIRA && !previaActiva && (
            <p data-entra className="-mt-3 max-w-2xl text-muted-foreground">
              Así va a ser cuando empecemos a cobrar. Por ahora, tu marca se ve y se descarga entera desde tu
              brandbook.
            </p>
          )}
          {/* En el celular, una tarjeta por fila: la tabla de tres columnas no entra */}
          <ul data-entra className="flex flex-col divide-y overflow-hidden rounded-[14px] border bg-card sm:hidden">
            {COMPARACION.map((f) => (
              <li key={f.que} className="flex flex-col gap-2 p-4 text-[0.9375rem]">
                <p className="font-semibold">{f.que}</p>
                <dl className="grid grid-cols-[7.5rem_1fr] gap-x-3 gap-y-1">
                  <dt className="text-muted-foreground">Gratis</dt>
                  <dd className="text-muted-foreground">
                    <Celda valor={f.gratis} />
                  </dd>
                  <dt>Desbloqueada</dt>
                  <dd>
                    <Celda valor={f.pago} />
                  </dd>
                </dl>
              </li>
            ))}
          </ul>
          <div data-entra className="hidden overflow-hidden rounded-[14px] border bg-card sm:block">
            <table className="w-full border-collapse text-left text-[0.9375rem]">
              <thead>
                <tr className="border-b">
                  <th scope="col" className="w-[40%] p-4 font-semibold">
                    <span className="sr-only">Qué</span>
                  </th>
                  <th scope="col" className="p-4 font-semibold">
                    Gratis
                  </th>
                  <th scope="col" className="p-4 font-semibold">
                    Desbloqueada
                  </th>
                </tr>
              </thead>
              <tbody>
                {COMPARACION.map((f) => (
                  <tr key={f.que} className="border-b last:border-b-0">
                    <th scope="row" className="p-4 align-top font-normal">
                      {f.que}
                    </th>
                    <td className="p-4 align-top text-muted-foreground">
                      <Celda valor={f.gratis} />
                    </td>
                    <td className="p-4 align-top">
                      <Celda valor={f.pago} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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

/** Caso 05: la marca ya está paga. Nada invita a pagar de nuevo. */
function YaEsTuya() {
  return (
    <div
      data-entra
      role="status"
      className="flex flex-col gap-5 rounded-[14px] bg-primary p-6 text-primary-foreground sm:p-8"
    >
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

function Celda({ valor }: { valor: string | boolean }) {
  if (valor === true)
    return (
      <span className="inline-flex items-center gap-1.5">
        <Check aria-hidden className="size-4" />
        <span className="sr-only">Sí</span>
      </span>
    );
  if (valor === false)
    return (
      <span className="inline-flex items-center gap-1.5">
        <Minus aria-hidden className="size-4" />
        <span className="sr-only">No</span>
      </span>
    );
  return <>{valor}</>;
}

/** La marca de la persona, tal como la ve gratis: logo en baja con marca de agua, nombre y paleta */
function TuVistaPrevia({ marca, pagada }: { marca: MarcaGuardada | null | undefined; pagada: boolean }) {
  const identidad = marca?.identidad;
  const logo = marca ? logoDeMarca(marca.logos ?? [], marca.elegido) : null;
  const src = logo?.imagen ?? (identidad?.logo?.isotipo_svg ? svgADataUrl(identidad.logo.isotipo_svg) : undefined);
  const previa = useImagenPrevia(src, !pagada, "#ffffff");
  // Paga (o sin vista previa mientras el cobro es de mentira): el logo original
  const imagen = pagada ? src : previa;

  useEffect(() => {
    if (identidad?.fuentes_url) cargarFuentes(identidad.fuentes_url);
  }, [identidad?.fuentes_url]);

  if (marca === undefined) return <div data-entra className="min-h-80 rounded-[14px] border bg-card" aria-hidden />;

  if (!identidad)
    return (
      <div data-entra className="flex flex-col items-start justify-center gap-4 rounded-[14px] border bg-card p-6 sm:p-8">
        <p className="label">Tu vista previa</p>
        <h2 className="text-2xl">Todavía no armaste tu marca en esta pestaña.</h2>
        <p className="text-muted-foreground">
          Contale tu negocio a BrandIA y en unos minutos ves tu nombre, tu paleta y tu logo. Eso es gratis.
        </p>
        <Link href="/crear" className={buttonVariants({ size: "lg" })}>
          Armar mi marca gratis <ArrowRight data-icon="inline-end" />
        </Link>
      </div>
    );

  const colores = identidad.paleta.filter((c) => esHex(c.hex)).slice(0, 6);
  return (
    <div data-entra className="flex flex-col gap-5 rounded-[14px] border bg-card p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="label">{pagada ? "Tu marca" : "Tu vista previa"}</p>
        {!pagada && (
          <span className="rounded-full border border-dashed px-2.5 py-0.5 text-[0.6875rem] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
            Baja resolución
          </span>
        )}
      </div>
      {/* El lienzo es de la marca del cliente: nada de BrandIA acá salvo la marca de agua */}
      <div className="grid aspect-square w-full max-w-[320px] place-items-center self-center overflow-hidden rounded-[10px] bg-white">
        {imagen ? (
          <img
            src={imagen}
            alt={pagada ? `Logo de ${identidad.nombre}` : `Logo de ${identidad.nombre} (vista previa en baja resolución)`}
            className="size-full object-contain"
            draggable={false}
            onContextMenu={(e) => e.preventDefault()}
          />
        ) : (
          <span className="size-full animate-pulse bg-foreground/5" aria-hidden />
        )}
      </div>
      <div className="flex flex-col gap-3">
        <p className="text-3xl leading-tight" style={{ fontFamily: fuente(identidad.tipografias.titulos, "serif") }}>
          {identidad.nombre}
        </p>
        {colores.length > 0 && (
          <ul className="flex gap-1.5" aria-label="Tu paleta">
            {colores.map((c) => (
              <li
                key={c.hex}
                title={c.hex}
                className="h-8 flex-1 rounded-[4px] shadow-[inset_0_0_0_1px_rgba(0,0,0,.08)]"
                style={{ background: c.hex }}
              />
            ))}
          </ul>
        )}
      </div>
      <Link href="/crear/marca" className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
        ← Volver a mi marca
      </Link>
    </div>
  );
}
