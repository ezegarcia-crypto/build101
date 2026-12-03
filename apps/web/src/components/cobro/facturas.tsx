import { FileText } from "lucide-react";

import type { Factura } from "@/lib/cobro-pantallas";

import { fechaCorta } from "./fecha";

// Las facturas en "Mi cuenta" (caso 01: la factura visible; caso 13: la nota de crédito de una devolución;
// caso 14: la factura que todavía no salió). Uso: <TusFacturas facturas={await misFacturas()} />.

export function TusFacturas({ facturas }: { facturas: Factura[] }) {
  return (
    <section aria-labelledby="titulo-facturas" className="flex flex-col gap-4 rounded-[14px] border bg-card p-6 sm:p-8">
      <div className="flex flex-col gap-1">
        <p className="label">Tus facturas</p>
        <h2 id="titulo-facturas" className="text-2xl">
          Todo lo que pagaste
        </h2>
        <p className="text-muted-foreground">Cada factura también te llega por mail.</p>
      </div>
      {facturas.length === 0 ? (
        <p className="rounded-[14px] border border-dashed p-4 text-[0.9375rem] text-muted-foreground">
          Todavía no tenés facturas. Cuando pagues, te llega por mail y queda acá.
        </p>
      ) : (
        <ul className="flex flex-col divide-y">
          {facturas.map((f) => (
            <li key={f.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3.5">
              <div className="flex min-w-0 items-start gap-3">
                <FileText aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div className="flex min-w-0 flex-col">
                  <span className="font-semibold">{f.concepto}</span>
                  <span className="text-sm text-muted-foreground">
                    {fechaCorta(f.fecha)}
                    {f.numero && ` · ${f.tipo === "nota-de-credito" ? "Nota de crédito" : "Factura"} ${f.numero}`}
                    {f.monto && ` · ${f.monto}`}
                  </span>
                </div>
              </div>
              {f.estado === "emitida" && f.url ? (
                <a
                  href={f.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-semibold text-accent-text underline-offset-4 hover:underline"
                >
                  Ver {f.tipo === "nota-de-credito" ? "nota de crédito" : "factura"}
                </a>
              ) : (
                <span className="text-sm text-muted-foreground">En camino: te llega por mail</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
