import type { Metadata } from "next";

import { Moodboard } from "@/app/crear/comparar/moodboard";
import { Entrada } from "@/app/crear/proximamente/_piezas/entrada";
import { Clave } from "@/app/crear/proximamente/_piezas/piezas";

import { Formulario } from "../formulario";

export const metadata: Metadata = {
  title: "Ingresar (prueba) · BrandIA",
  robots: { index: false, follow: false },
};

// PRUEBA ESTÉTICA (rama prueba-estetica): el mismo ingreso, con el moodboard de la portada detrás de la tarjeta
// para entrar. Siempre neutro, con los tonos de la portada: el ingreso es de BrandIA, no de una marca. El formulario es el mismo de /ingresar.
export default function IngresarNueva() {
  return (
    <main className="mx-auto w-full max-w-[1080px] overflow-x-clip px-4 py-12 sm:py-16 lg:py-20">
      <Entrada className="grid items-center gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
        <section className="flex flex-col gap-6">
          <p data-entra className="label flex items-center gap-2.5">
            <span aria-hidden className="size-2 rounded-full bg-naranja" />
            Tu marca, andando
          </p>
          <h1 data-entra className="display max-w-xl text-balance">
            Todo lo que BrandIAste, en un mismo <Clave>lugar</Clave>.
          </h1>
          <p data-entra className="max-w-lg text-lg text-muted-foreground">
            Tu marca, tus contenidos y tus productos quedan guardados en tu cuenta. Entrás desde cualquier lado y
            seguís donde lo dejaste.
          </p>
          <ul data-entra className="mt-2 grid max-w-lg gap-3 border-t pt-5 sm:grid-cols-3">
            {[
              ["Tu marca", "Logo, paleta y brandbook"],
              ["Tus contenidos", "Posteos, historias y reels"],
              ["Tus productos", "Tu kit de BranderIA"],
            ].map(([t, d]) => (
              <li key={t} className="flex flex-col gap-0.5">
                <span className="font-display text-lg">{t}</span>
                <span className="text-xs text-muted-foreground">{d}</span>
              </li>
            ))}
          </ul>
        </section>

        <div className="relative">
          {/* El moodboard detrás de la tarjeta: asoma por los bordes */}
          <div aria-hidden className="pointer-events-none absolute -inset-x-24 -inset-y-16 hidden items-center justify-center lg:flex">
            <Moodboard marca={null} logo={null} />
          </div>
          <div aria-hidden className="pointer-events-none mx-auto -mb-24 w-[85%] lg:hidden">
            <Moodboard marca={null} logo={null} />
          </div>
          <section
            data-entra
            aria-label="Ingresar"
            className="relative rounded-[14px] border bg-card p-6 lg:mx-10 shadow-[0_1px_0_rgb(0_0_0/0.02),0_40px_80px_-30px_rgb(30_30_28/0.45)] sm:p-9"
          >
            <Formulario />
          </section>
        </div>
      </Entrada>
    </main>
  );
}
