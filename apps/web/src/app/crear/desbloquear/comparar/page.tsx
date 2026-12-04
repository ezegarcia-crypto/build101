import type { Route } from "next";
import { redirect } from "next/navigation";

// PRUEBA ESTÉTICA: el comparador ahora es uno solo, para todas las pantallas
export default function Pagina() {
  redirect("/crear/comparar?p=desbloquear" as Route);
}
