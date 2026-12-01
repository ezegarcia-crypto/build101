// PRUEBA ESTÉTICA (rama prueba-estetica): una marca inventada SOLO para comparar pantallas sin gastar IA.
// Nada de esto lo generó la IA y no se usa fuera de /crear/comparar. Las "fotos" de BranderIA son dibujos planos
// hechos acá, marcados como ejemplo en el comparador.

import { CLAVE_IDENTIDAD } from "@/components/brandbook/identidad";
import { CLAVE_BRANDERIA } from "@/components/branderia/branderia";
import { CLAVE_FICHA } from "@/components/entrevista/ficha";

const C = { principal: "#1B2A4A", fondo: "#F2E6D0", acento: "#E0A43A", texto: "#2B2A28" };

const ISOTIPO_DENTRO =
  '<path d="M62 14a38 38 0 1 0 24 62A32 32 0 0 1 62 14z" fill="#1B2A4A"/><circle cx="40" cy="44" r="4" fill="#F2E6D0"/><circle cx="33" cy="60" r="3" fill="#F2E6D0"/><circle cx="48" cy="66" r="3.5" fill="#F2E6D0"/>';
const ISOTIPO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${ISOTIPO_DENTRO}</svg>`;

const BRIEF = {
  marca: { nombre: "Miga de Noche", rubro: "panadería de masa madre" },
  negocio: { que_hace: "Pan de masa madre horneado de noche", donde: "Cordón, Montevideo" },
};

const logo = (x: number, y: number, lado: number, color?: string) =>
  `<svg x="${x}" y="${y}" width="${lado}" height="${lado}" viewBox="0 0 100 100">${color ? ISOTIPO_DENTRO.replace(/#1B2A4A/g, color) : ISOTIPO_DENTRO}</svg>`;

const foto = (fondo: string, cuerpo: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="${fondo}"/><ellipse cx="200" cy="350" rx="130" ry="14" fill="#000" opacity=".12"/>${cuerpo}</svg>`,
  )}`;

const PRODUCTOS = [
  {
    nombre: "Bolsas de papel",
    detalle: "Papel kraft",
    tecnica: "sello",
    estampa: "logo",
    color: "claro",
    foto: foto("#E9DCC4", `<path d="M120 120h160l14 228H106z" fill="#C79A63"/><path d="M160 120c0-40 80-40 80 0" fill="none" stroke="#8A6236" stroke-width="8"/>${logo(160, 190, 80)}`),
  },
  {
    nombre: "Tazas",
    detalle: "Cerámica blanca",
    tecnica: "impreso",
    estampa: "logo-nombre",
    color: "claro",
    foto: foto("#D9E0E6", `<rect x="125" y="150" width="140" height="190" rx="14" fill="#fff"/><path d="M265 190h20a30 30 0 0 1 0 90h-20" fill="none" stroke="#fff" stroke-width="16"/>${logo(160, 200, 70)}`),
  },
  {
    nombre: "Stickers para cerrar",
    detalle: "Vinilo mate",
    tecnica: "impreso",
    estampa: "logo",
    color: "marca",
    foto: foto("#F4EFE6", `<circle cx="160" cy="210" r="80" fill="${C.principal}"/>${logo(110, 160, 100, C.fondo)}<circle cx="270" cy="270" r="60" fill="${C.acento}"/>${logo(232, 232, 76, C.principal)}`),
  },
  {
    nombre: "Delantales",
    detalle: "Gabardina",
    tecnica: "bordado",
    estampa: "logo",
    color: "marca",
    foto: foto("#E7E2DA", `<path d="M150 90h100v40l50 30v190H100V160l50-30z" fill="${C.principal}"/>${logo(170, 180, 60, C.fondo)}`),
  },
  {
    nombre: "Cajas de pan",
    detalle: "Cartón corrugado",
    tecnica: "sello",
    estampa: "logo",
    color: "claro",
    foto: foto("#EFE7D8", `<path d="M90 170l110-40 110 40v150l-110 30-110-30z" fill="#D8B88A"/><path d="M90 170l110 35 110-35" fill="none" stroke="#B48E5E" stroke-width="4"/>${logo(165, 230, 70)}`),
  },
  {
    nombre: "Tarjetas",
    detalle: "Papel de 350 g",
    tecnica: "impreso",
    estampa: "logo-nombre",
    color: "marca",
    foto: foto("#DCD6CC", `<rect x="80" y="150" width="210" height="120" rx="4" fill="${C.principal}" transform="rotate(-8 185 210)"/><rect x="120" y="180" width="210" height="120" rx="4" fill="${C.fondo}" transform="rotate(4 225 240)"/>${logo(150, 205, 70)}`),
  },
];

const IDENTIDAD = {
  nombre: "Miga de Noche",
  eslogan: "Pan de masa madre, horneado mientras dormís",
  paleta: [
    { hex: C.principal, rol: "principal", nombre: "Azul noche" },
    { hex: C.fondo, rol: "fondo", nombre: "Miga" },
    { hex: C.acento, rol: "acento", nombre: "Corteza" },
    { hex: C.texto, rol: "texto", nombre: "Hollín" },
  ],
  tipografias: { titulos: "Young Serif", texto: "Karla" },
  fuentes_url: "https://fonts.googleapis.com/css2?family=Young+Serif&family=Karla:wght@400;600;700&display=swap",
  voz: {
    palabras_si: ["recién salido"],
    ejemplos: { bio_instagram: "Masa madre en Cordón. Horneamos de noche para tu desayuno." },
  },
  logo: { tipo: "simbolo", isotipo_svg: ISOTIPO, explicacion: "Ejemplo" },
  direccion: { id: "A", nombre: "Noche", idea: "", palabras: [], formas: "" },
  comprobaciones: [],
};

/** Guarda la marca de ejemplo (y sus productos de BranderIA) en esta pestaña */
export function guardarEjemplo() {
  const ficha = JSON.stringify(BRIEF);
  sessionStorage.setItem(CLAVE_FICHA, ficha);
  sessionStorage.setItem(CLAVE_IDENTIDAD, JSON.stringify({ ficha, logos: [], elegido: "simbolo", identidad: IDENTIDAD }));
  // La huella tiene que coincidir con la de components/branderia/branderia.tsx (v5) para que no pida a la IA
  const huella = `v5|${ficha}|${IDENTIDAD.nombre}|${IDENTIDAD.paleta.map((c) => c.hex).join()}|simbolo`;
  const productos = PRODUCTOS.map(({ foto: _f, ...p }, i) => ({
    ...p,
    id: `p${i + 1}`,
    por_que: "Ejemplo para comparar pantallas: no lo eligió la IA.",
    escena: "",
    cantidad_minima: 1,
    cantidad_paso: 1,
    cantidad_tipica: 10,
  }));
  sessionStorage.setItem(
    CLAVE_BRANDERIA,
    JSON.stringify({
      huella,
      productos,
      fotos: Object.fromEntries(PRODUCTOS.map((p, i) => [`p${i + 1}`, p.foto])),
      otras: {},
      gustan: [],
    }),
  );
}
