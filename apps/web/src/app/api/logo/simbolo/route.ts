import { generateImage } from "ai";
import { z } from "zod";

import { leer } from "@/app/api/contenidos/entrada";
import { etiquetar, medir, senalDelPedido } from "@/lib/ia/gastos";
import { MODELO_IMAGEN_RESPALDO } from "@/lib/ia/logo";

// Solo el símbolo del logo elegido: la IA recibe el logo completo (el que dibujó Recraft) y le saca el texto,
// sin redibujar el símbolo (en un sello que quedaría vacío, deja el contenedor con la inicial). Es una de las 4 versiones del logo (completo, solo el nombre, solo el símbolo y
// negativo); las otras tres las arma la pantalla en código. La pantalla la pide UNA vez, cuando se elige el
// logo, y guarda el resultado. Si sale mal (o vacío), la pantalla avisa y usa el símbolo SVG de la identidad.
// Mismo modelo y misma forma que BranderIA (imagen de referencia + pedido): gpt-image-2, ~15 s.

export const maxDuration = 120;

const entrada = z.object({
  logo: z
    .string()
    .regex(/^data:image\/(png|jpeg|webp);base64,/)
    .max(3_000_000)
    .describe("El logo elegido como data URL (1024 × 1024, fondo blanco)"),
  nombre: z.string().max(80),
  tipo: z.enum(["simbolo_y_logotipo", "solo_logotipo", "sello", "monograma"]).optional(),
});

/** La inicial de la marca (la primera letra o número del nombre), para el símbolo de un sello que queda vacío */
function inicialDe(nombre: string) {
  return nombre.match(/[\p{L}\p{N}]/u)?.[0]?.toUpperCase() ?? "";
}

// El sello (el nombre adentro de un bloque, una placa o un escudo) es el caso difícil: si se le saca el nombre,
// muchas veces queda el contenedor vacío o con un detalle chiquito, que no sirve como símbolo. Ahí, como hacen
// las marcas con su ícono de app, el símbolo es el mismo contenedor con la inicial adentro.
function pedido(nombre: string, tipo?: string) {
  if (tipo === "monograma")
    return [
      `Edit this logo. Remove the full brand name "${nombre}" and any other words or taglines.`,
      "This logo is a monogram: keep the monogram (the initials as a graphic mark, with its shape) exactly as it is: same shape, same colors, same proportions, same line weight. Do not redraw it, do not add anything new.",
    ];
  const inicial = inicialDe(nombre);
  if (tipo === "sello" && inicial)
    return [
      `Edit this logo. It is a seal, badge or block: a container shape with the brand name "${nombre}" inside or around it.`,
      "Make the SYMBOL version of it: keep the container shape exactly as it is (same shape, same colors, same proportions, same outline) and remove all the words, letters and taglines.",
      "If the container also has a drawing or icon of its own, big enough to be recognized, keep that drawing in its place, unchanged.",
      `If removing the words would leave the container empty, or with only a tiny detail, place the single letter "${inicial}" inside it, centered and large (filling about half of the container), in the same lettering style, weight and color the name had. Only that one letter.`,
      "The result must never be an empty shape.",
    ];
  return [
    `Edit this logo. Remove ALL the text and lettering: the brand name "${nombre}" and any other words, letters or taglines.`,
    "Keep ONLY the graphic symbol, exactly as it is: same shape, same colors, same proportions, same line weight. Do not redraw it, do not add anything new.",
    tipo === "sello"
      ? "This logo is a seal or badge: keep the graphic emblem (the icon or drawing inside it, or the container shape if there is no icon)."
      : "",
  ];
}

export const POST = medir("logo-simbolo", async (req: Request) => {
  const e = await leer(req, entrada);
  if (e instanceof Response) return e;

  const logo = Buffer.from(e.logo.slice(e.logo.indexOf(",") + 1), "base64");
  const conInicial = e.tipo === "sello" && !!inicialDe(e.nombre);
  const prompt = [
    ...pedido(e.nombre, e.tipo),
    "Center the symbol alone on a plain pure white background, with generous margin around it.",
    `Flat vector, no mockup, no 3D, no gradients, no shadows, ${conInicial ? "no other text" : "no text"}.`,
  ]
    .filter(Boolean)
    .join(" ");

  try {
    const { image } = await generateImage({
      model: MODELO_IMAGEN_RESPALDO, // gpt-image-2: edita a partir de una imagen; Recraft no
      prompt: { images: [logo], text: prompt },
      size: "1024x1024",
      abortSignal: senalDelPedido(),
      providerOptions: etiquetar({ openai: { outputFormat: "jpeg", outputCompression: 90 } }),
    });
    return Response.json({ imagen: `data:${image.mediaType};base64,${image.base64}` });
  } catch (error) {
    console.error("[logo-simbolo] falló:", error);
    return Response.json({ error: "No pudimos separar el símbolo del logo." }, { status: 502 });
  }
});
