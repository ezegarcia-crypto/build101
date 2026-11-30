# De quién es la marca generada · BORRADOR (A6)

> **No se publica todavía.** Borrador de Juan Pedro, 30/11/2026. Antes de publicarlo: lo deciden los tres en la
> reunión del jueves y lo revisa el contador (o un abogado de propiedad intelectual).
>
> **Marcas en el texto:**
> - **[A DECIDIR]**: lo tienen que decidir los tres en la reunión.
> - **[CONFIRMAR]**: lo tiene que confirmar el contador o un abogado.
>
> Este texto resuelve la duda que dejó abierta la política de reembolso: si después de una devolución se puede
> seguir usando lo descargado.

---

## Lo que ve la persona (el texto para la web)

### De quién es tu marca

**Cuando la comprás, tu marca es tuya.** El nombre, el logo, sus versiones, la paleta, el brandbook y los
contenidos que BrandIA arma para vos los podés usar como quieras: en tu local, tus redes, tu web, tus productos,
tus facturas o donde sea, sin pagarnos nada más y sin nombrarnos.

### Antes de pagar: la vista previa

Mientras no la compraste, tu marca se ve en vista previa: el logo en baja resolución y con la marca de agua
"BrandIA · vista previa". La vista previa es para que la mires, la compartas con quien quieras y decidas. No es para
usarla en tu negocio: para eso, la comprás.

### Qué te llevás cuando pagás

- Todos los derechos que BrandIA tenga sobre lo que se armó para vos pasan a ser tuyos **[CONFIRMAR: la forma
  correcta de ceder los derechos en Uruguay, ley 9.739 de derechos de autor]**.
- Los archivos en alta, sin marca de agua.
- Las tipografías que usa tu marca son gratuitas y de licencia libre (las de Google Fonts): las podés usar en tu
  negocio, también para vender, sin pagar nada. Lo que no podés es vender la tipografía en sí.

### Lo que tenés que saber

Te lo contamos claro, porque es lo que pasa con cualquier marca, la haga una agencia, una persona o BrandIA:

- **Tu marca no queda registrada por comprarla.** Para que nadie más pueda usar tu nombre o tu logo en tu rubro,
  hay que registrarla en la Dirección Nacional de la Propiedad Industrial (DNPI). Lo hacés vos, o te ayuda un
  escribano o un agente de la propiedad industrial **[A DECIDIR: si más adelante BrandIA ofrece hacer el registro]**.
- **Antes de registrarla o de imprimir mucho, buscá tu nombre.** BrandIA arma nombres nuevos, pero no puede
  asegurarte que nadie use uno parecido. Buscalo en la DNPI, en Google y en las redes.
- **BrandIA usa inteligencia artificial para proponer caminos.** Las ideas parten de lo que nos contaste de tu
  negocio, no de un catálogo, pero la IA puede dar un resultado parecido a algo que ya existe. Si ves algo así,
  avisanos y te lo rehacemos sin costo **[A DECIDIR: hasta cuándo vale este cambio sin costo]**.
- **Lo que vos nos das sigue siendo tuyo.** Si nos mandás fotos, textos o un logo que ya tenías, siguen siendo
  tuyos. Solo los usamos para armar tu marca. Mandanos solo cosas que tengas derecho a usar.

### Si te devolvemos el pago

Si te devolvemos la plata de tu marca, la marca vuelve a la vista previa y deja de ser tuya para usar en tu
negocio **[A DECIDIR, ver abajo]**.

### Lo que BrandIA puede hacer con tu marca

- **No la vendemos ni se la damos a otro negocio.** Lo que armamos para vos es solo tuyo.
- **[A DECIDIR]** Mostrarla como ejemplo de lo que hace BrandIA (en la web, en redes o en una presentación),
  **solo si nos das permiso**.
- **[A DECIDIR]** Usar lo que pasó en tu conversación con BrandIA, sin tu nombre ni tus datos de contacto, para
  mejorar cómo funciona. Lo explica la política de privacidad.

---

## Para el equipo (no va en la web)

### Lo que hay que decidir en la reunión

1. **¿Se puede seguir usando la marca después de una devolución?** Opciones:
   - **a) No** (lo que dice el borrador): la marca vuelve a la vista previa y deja de poder usarse. Es coherente con
     "pagás y es tuya", pero no hay forma de controlar lo que ya se descargó.
   - **b) Sí, si se devuelve porque BrandIA falló:** quien tuvo una falla no pierde lo que ya usa.
   - **c) Sí siempre:** más simple, pero invita a comprar, descargar y arrepentirse.

   Propuesta: **a) para el arrepentimiento y b) para la falla**. Lo que se decida va también en la política de
   reembolso (las dos dudas marcadas ahí).
2. **¿BrandIA puede mostrar las marcas como ejemplo?** Propuesta: solo con permiso, con una casilla que venga sin
   marcar al comprar.
3. **¿Hasta cuándo vale "te la rehacemos" si sale parecida a otra marca?** Propuesta: 30 días desde la compra.
4. **¿BrandIA ofrece registrar la marca en la DNPI más adelante?** Es un servicio posible, no para el 20/12.

### Lo que hay que preguntarle al contador o a un abogado

1. Cómo ceder bien los derechos de lo que arma BrandIA (ley 9.739). Si algo hecho con IA tiene derechos de autor en
   Uruguay, y qué se le puede prometer al cliente.
2. Si el texto "deja de ser tuya" después de una devolución se puede exigir.
3. Qué dicen las condiciones de los modelos que generan las imágenes (`openai/gpt-image-2` y
   `recraft/recraft-v4.1`, por el AI Gateway) sobre el uso comercial de lo generado.

Ya comprobado (30/11): las 206 tipografías del catálogo (`apps/web/src/lib/ia/catalogos/fuentes.json`) tienen
licencia OFL-1.1 (198) o Apache-2.0 (8). Las dos permiten uso comercial.

### Dónde se nombra (cambiar junto con el texto)

- `apps/web/src/components/cobro/aviso-marca.tsx`: el aviso de pago devuelto dice que «lo que ya descargaste queda
  en tu compu». Si se decide a), sumar que no se puede usar en el negocio.
- `apps/web/src/app/crear/desbloquear/desbloquear.tsx`: la bajada dice «pagás una sola vez y es tuya».
- `equipo/legales/politica-de-reembolso.md`: las dos dudas sobre lo descargado.
