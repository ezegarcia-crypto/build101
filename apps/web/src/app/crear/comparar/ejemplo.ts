// PRUEBA ESTÉTICA (rama prueba-estetica): la marca de ejemplo para comparar pantallas sin gastar IA.
// Es Pizca, una marca de prueba del equipo (/pruebas, 16/11): todo lo generó la IA en esa prueba (la marca, el
// logo, las fotos de BranderIA, las imágenes del feed y la web). Se guardó en pizca.json y las imágenes, achicadas,
// en public/ejemplo-pizca/. Sin datos de contacto. Solo se usa en /crear/comparar y en las propuestas /nueva,
// siempre marcado como ejemplo.

import { CLAVE_IDENTIDAD } from "@/components/brandbook/identidad";
import { CLAVE_BRANDERIA } from "@/components/branderia/branderia";
import { CLAVE_FICHA } from "@/components/entrevista/ficha";

import PIZCA from "./pizca.json";

/** Marca la pestaña como "con la marca de ejemplo", para que las pantallas lo digan */
export const CLAVE_EJEMPLO = "brandia:ejemplo";

export const EJEMPLO = {
  nombre: PIZCA.identidad.nombre,
  feed: PIZCA.feed,
  web: PIZCA.web,
  fotos: Object.values(PIZCA.fotos),
  productos: PIZCA.productos.map((p) => ({ nombre: p.nombre, url: (PIZCA.fotos as Record<string, string>)[p.id]! })),
};

/** Guarda la marca de ejemplo (y sus productos de BranderIA) en esta pestaña */
export function guardarEjemplo() {
  const ficha = JSON.stringify(PIZCA.brief);
  const { identidad, logos } = PIZCA;
  sessionStorage.setItem(CLAVE_FICHA, ficha);
  sessionStorage.setItem(CLAVE_IDENTIDAD, JSON.stringify({ ficha, logos, elegido: 0, identidad }));
  sessionStorage.setItem(CLAVE_EJEMPLO, "pizca");
  // La huella tiene que coincidir con la de components/branderia/branderia.tsx (v5) para que no pida a la IA
  const huella = `v5|${ficha}|${identidad.nombre}|${identidad.paleta.map((c) => c.hex).join()}|${logos[0]!.imagen.slice(-48)}`;
  sessionStorage.setItem(
    CLAVE_BRANDERIA,
    JSON.stringify({ huella, productos: PIZCA.productos, fotos: PIZCA.fotos, otras: {}, gustan: [] }),
  );
}

/** Si la marca de esta pestaña es la de ejemplo */
export function esEjemplo() {
  try {
    const m = JSON.parse(sessionStorage.getItem(CLAVE_IDENTIDAD) ?? "null");
    return sessionStorage.getItem(CLAVE_EJEMPLO) === "pizca" && m?.identidad?.nombre === PIZCA.identidad.nombre;
  } catch {
    return false;
  }
}
