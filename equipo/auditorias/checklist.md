# Checklist de auditoría por línea

Cada punto se marca 🟢 (bien), 🟡 (hay que mirarlo) o 🔴 (está mal, avisar hoy). Todo punto lleva su prueba:
captura, número o link. Si un punto ya no aplica, se tacha y se dice por qué.

## 1. Legal

- [ ] La web tiene **términos y condiciones** y **política de privacidad**, visibles antes de pagar y con fecha de
      última actualización.
- [ ] La política de privacidad dice qué datos guardamos (chat, audios, marca, mail), para qué, cuánto tiempo y
      cómo pedir que se borren.
- [ ] La base de datos personales está **inscripta en la URCDP** (Ley 18.331 de Uruguay), o está anotado por qué
      todavía no.
- [ ] Los audios y textos que se mandan a proveedores de IA (Vercel AI Gateway, ElevenLabs) están mencionados
      en la política de privacidad.
- [ ] Quién es dueño de lo que genera la IA (logo, nombre, textos) está dicho en los términos.
- [ ] Las tipografías e imágenes que usa el motor tienen licencia libre para uso comercial (catálogo de fuentes de
      Google Fonts).
- [ ] La marca **BrandIA** y **BranderIA**: estado del registro en la DNPI.
- [ ] La regla de devoluciones (`equipo/devoluciones-propuesta.md`) está decidida y escrita en los términos.
- [ ] Los mensajes de WhatsApp y mails a anotados tienen forma de darse de baja.

## 2. Comercial

- [ ] Los precios y planes de la portada, de `/crear` y del cobro son **los mismos** en los tres lugares.
- [ ] Todo lo que la portada promete existe en la app; lo que no existe está marcado "en construcción" o
      "próximamente".
- [ ] El recorrido de compra (de la portada al pago) se entiende sin ayuda, en compu y celular.
- [ ] Los textos de la beta (invitación, WhatsApp) coinciden con lo que la persona encuentra al entrar.
- [ ] Planilla de seguimiento de la beta al día: invitados, quiénes entraron, quiénes pagaron.
- [ ] Números del período: marcas creadas, pagos, bajas y por qué.

## 3. Cobros

- [ ] Cada pago aprobado en Mercado Pago aparece en el panel `/admin/cobros` con el mismo monto y la misma cuenta.
- [ ] No hay **cobros dobles** a la misma persona en el mismo período.
- [ ] No hay cuentas **activas sin pago**, ni pagadas que quedaron inactivas.
- [ ] Pagos pendientes o rechazados: la persona vio el aviso correcto y no quedó con acceso de más.
- [ ] El aviso de Mercado Pago (webhook) llega: último aviso recibido y fecha.
- [ ] Modo prueba vs. real: en la web oficial **no** está el modo prueba (`MERCADOPAGO_PRUEBA`) prendido, salvo
      que esté decidido.
- [ ] Devoluciones hechas en el período: cuántas, por qué y si siguieron la regla.
- [ ] Los 18 casos de `equipo/pruebas-cobro.md` se vuelven a pasar cuando cambia algo del cobro.

## 4. Funcionamiento del producto

- [ ] Con una marca **inventada en el momento** (nunca Costa ni los casos de siempre), el recorrido completo anda:
      entrevista escrita, entrevista con audio, ficha, nombre y voz, paleta, tipografías, logo, brandbook.
- [ ] El feed (posteos, carrusel, historias y reel) se genera con la marca aplicada.
- [ ] La web del cliente se genera y acepta cambios por chat.
- [ ] Todo lo anterior también en el **celular**.
- [ ] Ingreso con código por mail (`/ingresar`) anda.
- [ ] Cada página de `equipo/paginas.md` abre y lleva a donde dice.
- [ ] Tiempos: cuánto tarda una marca completa (comparar con la auditoría anterior).

## 5. Costos de la IA

- [ ] Saldo del AI Gateway del team BrandIA (en `/costos`) y cuántos días alcanza al ritmo actual.
- [ ] Costo promedio de una marca completa vs. el precio que cobramos (margen).
- [ ] Gastos raros: picos de un día, un navegador que gasta mucho, modelos que no deberían usarse.
- [ ] El corte de USD 30 por día y la prueba gratis por navegador siguen funcionando.
- [ ] Toda ruta nueva con IA está medida con `medir()` y `etiquetar()`.

## 6. Seguridad y accesos

- [ ] Ninguna clave, contraseña ni token en git (buscar en el historial nuevo).
- [ ] Quién tiene acceso a GitHub, Vercel, Supabase, Mercado Pago y el dominio; sacar a quien ya no corresponde.
- [ ] El admin pide 2FA y la contraseña de `/costos` y `/pruebas` no anda dando vueltas.
- [ ] `npm audit` sin fallas altas o críticas.
- [ ] Supabase: las tablas con datos de clientes no se pueden leer desde afuera.
- [ ] Copias de respaldo de la base: existen y se probó recuperar una.

## 7. Contable e impositivo

- [ ] Cada cobro tiene su factura (CFE) emitida.
- [ ] El total cobrado del mes en Mercado Pago = total facturado = total del panel.
- [ ] Comisiones de Mercado Pago y costos de proveedores registrados.
- [ ] Vencimientos de DGI y BPS del mes, al día.

## 8. Calidad de lo que genera la IA

- [ ] Muestra de 10 generaciones de `/pruebas` del período, de marcas distintas.
- [ ] Datos inventados (precios, direcciones, premios) que la IA no debería inventar.
- [ ] Faltas de ortografía, textos en otro idioma o que no respetan la voz de la marca.
- [ ] Logos rotos, ilegibles o parecidos a marcas conocidas.
- [ ] Contenido inapropiado u ofensivo.
- [ ] Lo que se encontró se pasa como mejora del motor (issue en GitHub).

## 9. Proveedores y vencimientos

- [ ] Dominio `brandiamos.com`: fecha de vencimiento y renovación automática.
- [ ] Vercel (plan Pro), Supabase, ElevenLabs, Mercado Pago: plan, límite de uso y tarjeta asociada vigente.
- [ ] Algún proveedor cambió precios o condiciones.

## 10. Atención al cliente

- [ ] Consultas recibidas y cuántas quedaron sin respuesta más de 24 h.
- [ ] Reclamos repetidos (indican un problema de producto o de comercial).
- [ ] Devoluciones pedidas y cómo se resolvieron.

## 11. BranderIA (cuando haya pedidos reales)

- [ ] Pedidos del período: entregados a tiempo, atrasados, con reclamo.
- [ ] Las fotos de producto que genera la IA coinciden con lo que se entrega.
- [ ] Proveedores: precios y tiempos al día.
