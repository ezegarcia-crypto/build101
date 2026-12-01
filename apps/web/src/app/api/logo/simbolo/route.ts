import { generateImage } from "ai";
import { z } from "zod";

import { leer } from "@/app/api/contenidos/entrada";
import { etiquetar, medir, senalDelPedido } from "@/lib/ia/gastos";
import { MODELO_IMAGEN_RESPALDO } from "@/lib/ia/logo";

// Solo el símbolo del logo elegido: la IA recibe el logo completo (el que dibujó Recraft) y le saca el texto,
// sin redibujar el símbolo (si el nombre va adentro de un bloque o sello que quedaría vacío, deja el bloque con la inicial). Es una de las 4 versiones del logo (completo, solo el nombre, solo el símbolo y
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

/** La inicial de la marca (la primera letra o número del nombre), para el símbolo de un contenedor que queda vacío */
function inicialDe(nombre: string) {
  return nombre.match(/[\p{L}\p{N}]/u)?.[0]?.toUpperCase() ?? "";
}

// El caso difícil es el nombre adentro de un contenedor (un bloque, una etiqueta, una placa, un sello): si se le
// saca el nombre, queda el contenedor vacío o con un detalle chiquito, que no sirve como símbolo. Ahí, como hacen
// las marcas con su ícono de app, el símbolo es el mismo contenedor con la inicial adentro. Vale para cualquier
// tipo (la IA del logo a veces llama "solo el nombre" a un bloque con el nombre adentro), salvo el monograma.
function pedido(nombre: string, tipo?: string) {
  if (tipo === "monograma")
    return [
      `Edit this logo. Remove the full brand name "${nombre}" and any other words or taglines.`,
      "This logo is a monogram: keep the monogram (the initials as a graphic mark, with its shape) exactly as it is: same shape, same colors, same proportions, same line weight. Do not redraw it, do not add anything new.",
    ];
  const inicial = inicialDe(nombre);
  // Sello y solo el nombre: la inicial va siempre en el lugar del nombre (la IA no juzga bien si el contenedor
  // "queda vacío": una franja sobre un círculo le parece suficiente). Solo se salva el dibujo propio del sello.
  if ((tipo === "sello" || tipo === "solo_logotipo") && inicial)
    return [
      `Edit this logo. Make its SYMBOL version, like an app icon: keep the container shape (the block, label, badge or seal, with all its colors and parts) exactly as it is, remove the brand name "${nombre}" and any other words, and put the single letter "${inicial}" where the name was: centered, large, in the same lettering style, weight and color the name had.`,
      `If the logo has no container, the symbol is just that letter "${inicial}" in the same lettering style and color.`,
      "Only exception: if the container holds a drawing or icon of its own (an animal, an object, a figure), keep that drawing in its place and do not add the letter.",
      "Do not redraw the container and do not add anything else.",
    ];
  return [
    `Edit this logo. Remove ALL the text and lettering: the brand name "${nombre}" and any other words, letters or taglines.`,
    "Keep ONLY the graphic symbol, exactly as it is: same shape, same colors, same proportions, same line weight. Do not redraw it.",
    inicial
      ? `Special case: if the name sits INSIDE a container shape (a block, label, badge or seal) and, without the words, that container would be left empty or with only small details (dots, tufts, little lines), then the symbol is that same container, unchanged, with the single letter "${inicial}" inside it: centered, large (about half of the container), in the same lettering style, weight and color the name had. That letter is the only text allowed, and the result must never be an empty shape.`
      : "",
    "Apart from that, do not add anything new.",
  ];
}

export const POST = medir("logo-simbolo", async (req: Request) => {
  const e = await leer(req, entrada);
  if (e instanceof Response) return e;

  const logo = Buffer.from(e.logo.slice(e.logo.indexOf(",") + 1), "base64");
  const conInicial = e.tipo !== "monograma" && !!inicialDe(e.nombre);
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
