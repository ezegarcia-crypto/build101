import type { Metadata } from "next";

import { MoodboardDeLaPestana } from "@/app/crear/comparar/moodboard";
import { Entrada } from "@/app/crear/proximamente/_piezas/entrada";
import { Clave, EnConstruccion } from "@/app/crear/proximamente/_piezas/piezas";
import { PLANES } from "@/lib/planes";

import { EleccionNueva } from "./eleccion-nueva";
import { Recorrido } from "./recorrido";

export const metadata: Metadata = {
  title: "Planes (prueba) · BrandIA",
  robots: { index: false, follow: false },
};

// PRUEBA ESTÉTICA (rama prueba-estetica): la misma "Planes" de Eze, sin tocar su archivo, con los cambios de la
// auditoría: el moodboard al lado del título, cada plan con una vista de lo que te llevás (con la marca de esta
// pestaña), precios más grandes y "Qué pasa cuando te suscribís" como recorrido por pasos.
export default function PlanesNueva() {
  return (
    <main className="mx-auto w-full max-w-[1080px] overflow-x-clip px-4 py-12 sm:py-16">
      <Entrada className="flex flex-col gap-20">
        <header className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <div className="flex flex-col gap-5">
            <div data-entra>
              <EnConstruccion texto="Beta abierta: hoy lo probás gratis" />
            </div>
            <p data-entra className="label">
              BrandIA · planes
            </p>
            <h1 data-entra className="display text-balance">
              Elegí cómo{" "}
              <span className="pe-[0.14em]">
                <Clave>BrandIAr</Clave>
              </span>{" "}
              tu marca.
            </h1>
            <p data-entra className="max-w-xl text-lg text-muted-foreground">
              Estos son los precios de lanzamiento. Durante la beta, cada persona arma una marca completa gratis. Elegí
              el plan que te sirve, dejanos tus datos y te escribimos apenas se pueda pagar desde acá.
            </p>
          </div>
          <MoodboardDeLaPestana />
        </header>

        <EleccionNueva planes={PLANES} />

        <Recorrido
          titulo="Qué pasa cuando te suscribís"
          pasos={[
            { titulo: "Elegís tu plan", texto: "Tu marca sola, o tu marca con tus contenidos de cada mes." },
            {
              titulo: "Pagás desde acá",
              texto: "Con tarjeta o como prefieras, por Mercado Pago. El plan mensual se cobra solo cada mes.",
            },
            { titulo: "Tu marca queda guardada", texto: "En tu cuenta: la encontrás siempre, desde cualquier lado." },
            {
              titulo: "Cada mes, lo nuevo",
              texto: "BrandIA arma tu calendario y tus contenidos. Los aprobás o los cambiás pidiéndolo en palabras.",
            },
          ]}
        />
      </Entrada>
    </main>
  );
}
