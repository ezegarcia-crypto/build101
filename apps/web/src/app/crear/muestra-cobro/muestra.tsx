"use client";

import { Button, buttonVariants } from "@build101/ui/components/button";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Entrada } from "@/app/crear/proximamente/_piezas/entrada";
import { Clave, EnConstruccion } from "@/app/crear/proximamente/_piezas/piezas";
import { AvisoDevuelta, AvisoPendiente } from "@/components/cobro/aviso-marca";
import { TusFacturas } from "@/components/cobro/facturas";
import { ResultadoDelPago } from "@/components/cobro/resultado-pago";
import { TuSuscripcion } from "@/components/cobro/suscripcion";
import {
  EJEMPLO_FACTURAS,
  EJEMPLO_FECHAS,
  EJEMPLO_SUSCRIPCION,
  type EstadoMarca,
  estadoDeLaMarca,
  simularEstado,
} from "@/lib/cobro-pantallas";

// La muestra de cada caso de equipo/pruebas-cobro.md, para revisar los mensajes y para que Rodrigo sepa qué tiene
// que ver en cada prueba. Todo con datos de ejemplo.

function Caso({
  n,
  id = n,
  titulo,
  prueba,
  children,
}: {
  n: string;
  /** Para el link #caso-…, si el número no sirve */
  id?: string;
  titulo: string;
  /** Qué tiene que pasar, según pruebas-cobro.md */
  prueba: string;
  children: React.ReactNode;
}) {
  return (
    <section id={`caso-${id}`} data-entra className="flex scroll-mt-24 flex-col gap-4" aria-labelledby={`t-${id}`}>
      <div className="flex flex-col gap-1">
        <p className="label">Caso {n}</p>
        <h2 id={`t-${id}`} className="text-[1.6rem]">
          {titulo}
        </h2>
        <p className="max-w-[48em] text-[0.9375rem] text-muted-foreground">{prueba}</p>
      </div>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  );
}

const ESTADOS: { estado: EstadoMarca; nombre: string }[] = [
  { estado: "sin-pagar", nombre: "Sin pagar" },
  { estado: "pendiente", nombre: "Pago pendiente" },
  { estado: "pagada", nombre: "Pagada" },
  { estado: "devuelta", nombre: "Pago devuelto" },
];

function Simular() {
  const [actual, setActual] = useState<EstadoMarca | null>(null);
  useEffect(() => {
    estadoDeLaMarca()
      .then((e) => setActual(e.estado))
      .catch(() => {});
  }, []);
  return (
    <section data-entra className="flex flex-col gap-4 rounded-[14px] border border-dashed p-6 sm:p-8" aria-labelledby="t-simular">
      <div className="flex flex-col gap-1">
        <h2 id="t-simular" className="text-2xl">
          Probalo en tu marca
        </h2>
        <p className="max-w-[48em] text-[0.9375rem] text-muted-foreground">
          Elegí un estado y abrí tu marca o «Desbloqueá tu marca» en esta misma pestaña: se ven como en ese caso. Solo
          cambia esta pestaña y solo mientras el cobro sea de mentira.
        </p>
      </div>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Estado de la marca">
        {ESTADOS.map((e) => (
          <button
            key={e.estado}
            type="button"
            role="radio"
            aria-checked={actual === e.estado}
            onClick={() => {
              simularEstado(e.estado);
              setActual(e.estado);
            }}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors duration-300 ease-brandia ${
              actual === e.estado ? "border-foreground bg-foreground text-background" : "hover:bg-muted"
            }`}
          >
            {e.nombre}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <Link href="/crear/marca" className={buttonVariants({ size: "lg" })}>
          Abrir mi marca
        </Link>
        <Link href="/crear/desbloquear" className={buttonVariants({ variant: "outline", size: "lg" })}>
          Abrir «Desbloqueá tu marca»
        </Link>
      </div>
    </section>
  );
}

export function Muestra() {
  // Para volver a ver la baja (caso 09) desde cero
  const [vuelta, setVuelta] = useState(0);

  return (
    <main className="mx-auto w-full max-w-[880px] overflow-x-clip px-4 py-12 sm:py-16">
      <Entrada className="flex flex-col gap-14">
        <header className="flex flex-col gap-5">
          <div data-entra>
            <EnConstruccion texto="Muestra con datos de ejemplo" />
          </div>
          <p data-entra className="label">
            BrandIA · solo para el equipo
          </p>
          <h1 data-entra className="display max-w-3xl text-balance">
            Cada caso del cobro, <Clave>con su mensaje.</Clave>
          </h1>
          <p data-entra className="max-w-2xl text-lg text-muted-foreground">
            Los casos de las pruebas del cobro (equipo/pruebas-cobro.md) y lo que ve la persona en cada uno. Las piezas son
            las mismas que van en «Mi cuenta» y en tu marca; acá salen con datos de ejemplo.
          </p>
        </header>

        <Simular />

        <Caso
          n="01"
          titulo="Pago aprobado"
          prueba="Vuelve a la cuenta, la marca queda desbloqueada (logo en alta, archivos, brandbook) y la factura se ve en «Mi cuenta»."
        >
          <ResultadoDelPago resultado="aprobado" plan="marca" />
          <TusFacturas facturas={EJEMPLO_FACTURAS.filter((f) => f.id === "f1")} />
        </Caso>

        <Caso
          n="01 y 04"
          id="confirmando"
          titulo="Mientras llega el aviso de Mercado Pago"
          prueba="Mercado Pago ya dijo «aprobado» pero el aviso verificado no llegó: no se muestra nada como pago hasta que llegue."
        >
          <ResultadoDelPago resultado="confirmando" plan="marca" />
        </Caso>

        <Caso
          n="02"
          titulo="Pago pendiente (Abitab o Red Pagos)"
          prueba="Vuelve a la cuenta y dice que el pago está pendiente. La marca sigue bloqueada y se desbloquea sola cuando se acredite."
        >
          <ResultadoDelPago resultado="pendiente" plan="marca" />
          <p className="text-sm text-muted-foreground">Y arriba del brandbook, mientras siga pendiente:</p>
          <AvisoPendiente compacto />
        </Caso>

        <Caso
          n="03"
          titulo="Pago rechazado"
          prueba="No se cobra nada, la marca sigue bloqueada y deja probar con otra tarjeta."
        >
          <ResultadoDelPago resultado="rechazado" plan="marca" />
        </Caso>

        <Caso
          n="04"
          titulo="Volvió de Mercado Pago sin pagar"
          prueba="La marca sigue bloqueada. Nunca se desbloquea solo por volver de la pantalla de pago."
        >
          <ResultadoDelPago resultado="sin-pagar" plan="marca" />
        </Caso>

        <Caso
          n="05"
          titulo="Pago repetido"
          prueba="No se cobra dos veces: el botón de pagar se traba desde el primer clic. Con la marca ya paga, nada dice «Comprar mi marca»: dice «Tu marca ya es tuya». Para verlo en «Desbloqueá tu marca», elegí «Pagada» arriba, en «Probalo en tu marca»."
        >
          <p className="text-sm text-muted-foreground">
            Volvió atrás y abrió el pago otra vez, pero no lo terminó (o se lo rechazaron):
          </p>
          <ResultadoDelPago resultado="sin-pagar" plan="marca" marcaYaPagada />
          <p className="text-sm text-muted-foreground">
            Igual entró un segundo cobro (queda en «Para revisar» del panel y se devuelve):
          </p>
          <ResultadoDelPago resultado="repetido" plan="marca" />
        </Caso>

        <Caso
          n="08"
          titulo="Suscripción activa"
          prueba="«Activa», la fecha del próximo cobro y lo usado en el mes. Abajo, la misma en modo prueba."
        >
          <ResultadoDelPago resultado="aprobado" plan="mensual" />
          <TuSuscripcion inicial={EJEMPLO_SUSCRIPCION.activa} />
          <TuSuscripcion inicial={EJEMPLO_SUSCRIPCION.prueba} />
        </Caso>

        <Caso
          n="09"
          titulo="Baja"
          prueba="Un clic y una confirmación. Después: «Activa hasta el [fecha]; no se te va a cobrar más». Tocá «Darme de baja» para verlo."
        >
          <TuSuscripcion key={vuelta} inicial={EJEMPLO_SUSCRIPCION.activa} />
          <div>
            <Button variant="ghost" size="sm" onClick={() => setVuelta((v) => v + 1)}>
              Volver a empezar la baja
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">Ya dada de baja, al volver a «Mi cuenta»:</p>
          <TuSuscripcion inicial={EJEMPLO_SUSCRIPCION.baja} />
        </Caso>

        <Caso
          n="11"
          titulo="Cobro mensual fallido"
          prueba="Aviso en «Mi cuenta» con los días de gracia que quedan y cómo cambiar la tarjeta. Hasta entonces, todo sigue andando."
        >
          <TuSuscripcion inicial={EJEMPLO_SUSCRIPCION.fallida} />
        </Caso>

        <Caso
          n="12"
          titulo="Suscribirse sin haber comprado la marca"
          prueba="La suscripción incluye la marca: queda desbloqueada también. El mensaje de vuelta es el del caso 08."
        >
          <p className="text-[0.9375rem] text-muted-foreground">
            Misma pantalla que el 08: con la suscripción activa, la marca se ve sin marca de agua.
          </p>
        </Caso>

        <Caso
          n="13"
          titulo="Pago devuelto"
          prueba="La marca vuelve a la vista previa, con un mensaje que lo explica. No parece un error. En las facturas aparece la nota de crédito."
        >
          <AvisoDevuelta el={EJEMPLO_FECHAS.devuelta} />
          <TusFacturas facturas={EJEMPLO_FACTURAS.filter((f) => f.id !== "f3")} />
        </Caso>

        <Caso
          n="14"
          titulo="Factura que todavía no salió"
          prueba="El pago se aprueba igual. La factura aparece «en camino» hasta que el proveedor la emite."
        >
          <TusFacturas facturas={EJEMPLO_FACTURAS.filter((f) => f.id === "f3")} />
        </Caso>

        <Caso n="—" id="sin-suscripcion" titulo="Sin suscripción" prueba="Lo que ve en «Mi cuenta» quien todavía no se suscribió.">
          <TuSuscripcion inicial={EJEMPLO_SUSCRIPCION.ninguna} />
          <TusFacturas facturas={[]} />
        </Caso>
      </Entrada>
    </main>
  );
}
