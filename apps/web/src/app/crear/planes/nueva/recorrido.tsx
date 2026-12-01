import type { Paso } from "@/app/crear/proximamente/_piezas/piezas";

// PRUEBA ESTÉTICA: los pasos como un recorrido, igual que la sección de pasos de la portada: una línea que los
// une, el número grande en Fraunces itálica y el texto debajo. En el celular, de arriba hacia abajo.
export function Recorrido({ pasos, titulo }: { pasos: Paso[]; titulo: string }) {
  return (
    <section className="flex flex-col gap-10">
      <div data-entra className="flex flex-col gap-2">
        <p className="label">Paso a paso</p>
        <h2 className="text-[clamp(2rem,1.5rem+2vw,3rem)] leading-tight">{titulo}</h2>
      </div>
      <ol className="relative grid gap-8 lg:grid-cols-4 lg:gap-6">
        {/* La línea que une los pasos */}
        <span aria-hidden className="absolute top-6 right-[12%] left-0 hidden h-px bg-border lg:block" />
        <span aria-hidden className="absolute top-0 bottom-0 left-6 w-px bg-border lg:hidden" />
        {pasos.map((p, i) => (
          <li data-entra key={p.titulo} className="relative flex gap-5 lg:flex-col lg:gap-4">
            <span className="relative z-10 grid size-12 shrink-0 place-items-center rounded-full border bg-background font-display text-2xl italic">
              {i + 1}
            </span>
            <div className="flex flex-col gap-1.5 pt-2 lg:pt-0">
              <h3 className="text-xl">{p.titulo}</h3>
              <p className="text-[0.9375rem] text-muted-foreground">{p.texto}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
