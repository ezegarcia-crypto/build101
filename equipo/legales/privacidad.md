# Política de privacidad · BORRADOR (A6)

> **No se publica todavía.** Borrador de Juan Pedro, 30/11/2026. Sigue la ley 18.331 de protección de datos
> personales. Antes de publicarlo: lo deciden los tres en la reunión del jueves y lo revisa el contador (o un
> abogado).
>
> **Marcas en el texto:**
> - **[A DECIDIR]**: lo tienen que decidir los tres en la reunión.
> - **[CONFIRMAR]**: lo tiene que confirmar el contador o un abogado, o el servicio que se nombra.
>
> El texto describe lo que la app guarda **hoy** (`main` al 30/11) más lo que suma el cobro de Eze. Si cambia lo
> que se guarda, este texto cambia con eso. Ver "Lo que encontré revisando la app", al final: hay un punto para
> arreglar antes de la beta paga.

---

## Lo que ve la persona (el texto para la web)

### Tu privacidad en BrandIA

Para armarte la marca, nos contás tu negocio. Eso es información tuya y la cuidamos. Acá te contamos, simple, qué
guardamos, para qué y qué podés pedirnos.

**Quién es responsable de tus datos:** **[A DECIDIR: el nombre de quien factura (A1, unipersonal al principio),
su RUT y su dirección]**. Para cualquier cosa sobre tus datos, escribinos a **[A DECIDIR: el mail de soporte, D3]**.

### Qué guardamos

| Qué | Cuándo | Para qué |
|---|---|---|
| Lo que le contás a BrandIA en el chat, escrito o en audio, y lo que BrandIA te responde y te arma (nombres, paleta, logo, contenidos, la web) | Mientras armás tu marca | Para armarla, mostrártela y mejorar cómo funciona BrandIA |
| Tu mail | Cuando creás tu cuenta | Para que entres con un código, sin contraseña, y encuentres tu marca al volver |
| Tu nombre, un contacto (mail o WhatsApp) y la dirección de entrega | Cuando pedís productos de BranderIA o te anotás en un plan | Para cotizarte, producir y mandarte el pedido, o para avisarte cuando abre el plan |
| Lo que pagaste, cuándo y tus facturas | Cuando pagás | Para darte lo que compraste, facturar y, si corresponde, devolverte la plata |
| Un número al azar que identifica a tu navegador (no dice quién sos) | Cuando usás la app | Para contar la prueba gratis y saber qué pedidos son de la misma marca |

**Lo que no guardamos:** los datos de tu tarjeta. Los maneja Mercado Pago, nunca pasan por BrandIA.

**Mandanos solo lo que haga falta para tu marca.** No hace falta que nos cuentes datos de salud, documentos ni
datos de tus clientes.

### Con quién se comparte

No vendemos tus datos ni se los damos a nadie para publicidad. Para que BrandIA funcione, algunos servicios los
procesan por nosotros, solo para eso:

| Servicio | Qué hace |
|---|---|
| Vercel | Aloja la app |
| Supabase | Guarda tus datos y tus archivos |
| Los modelos de IA (Anthropic, OpenAI y Recraft, a través de Vercel AI Gateway) | Leen lo que contás y arman tu marca, los textos y las imágenes |
| ElevenLabs | Pasa tus audios a texto |
| Mercado Pago | Cobra |
| **[A DECIDIR: con quién se mandan los mails, C8]** | Te manda el código para entrar, los avisos de pago y las facturas |

La mayoría de estos servicios están fuera de Uruguay (sobre todo en Estados Unidos), así que tus datos se
procesan allá **[CONFIRMAR: cómo se cumple con la ley 18.331 al mandar datos a otro país, artículo 23, y en qué
región está la base de Supabase]**.

### Cuánto tiempo los guardamos

- **Tu marca y tu conversación con BrandIA:** mientras tengas cuenta. Si nos pedís borrarlas, las borramos.
- **Lo que armaste sin cuenta (en la prueba gratis):** **[A DECIDIR: por ejemplo, 12 meses]**.
- **Pagos y facturas:** el tiempo que pide la ley para la contabilidad, aunque borres tu cuenta **[CONFIRMAR con
  el contador: cuántos años]**.

### En tu navegador

BrandIA no usa cookies de publicidad ni de seguimiento. Guarda en tu navegador tu marca mientras la armás y la
cuenta de la prueba gratis. Si borrás los datos del navegador, eso se borra **[CONFIRMAR con Eze: qué cookie usa el
ingreso con mail, C1]**.

### Tus derechos

Por la ley 18.331, podés pedirnos en cualquier momento, gratis:

- **ver** qué datos tuyos tenemos;
- **corregirlos** si están mal;
- **borrarlos**, salvo los que la ley nos obliga a guardar (pagos y facturas);
- que **dejemos de usarlos** para mejorar BrandIA.

Escribinos a **[A DECIDIR: el mail de soporte, D3]** y te contestamos en **5 días hábiles** como máximo
**[CONFIRMAR: el plazo que pide la ley]**. Si no te contestamos bien, podés reclamar ante la Unidad Reguladora y
de Control de Datos Personales (URCDP).

### Cambios

Si cambiamos esta política, te avisamos por mail antes de que empiece a valer.

---

## Para el equipo (no va en la web)

### Lo que encontré revisando la app (30/11)

1. **Los audios y las imágenes de las pruebas están en una carpeta pública de Supabase** (`pruebas`, ver
   `apps/web/supabase/pruebas.sql`). Cualquiera que tenga el link puede escuchar un audio. El nombre de cada
   archivo es al azar y no se puede adivinar, pero un link que se comparte por error queda abierto para siempre.
   Los audios son la voz de la persona: es un dato personal. **Propuesta: pasar la carpeta a privada y que el
   panel `/pruebas` use links que vencen, antes de la beta paga.** Es de Eze (lib/pruebas.ts); no lo toqué.
2. **La tabla `pruebas` guarda todo** lo que entra y sale de la IA, sin fecha de borrado. Hace falta decidir
   cuánto tiempo se guarda (arriba, "Cuánto tiempo") y tener cómo borrar lo de una persona cuando lo pide.
3. **La lista de espera** (`/lista-de-espera`) tiene lugar para el píxel de Meta, hoy vacío. Si se activa para la
   pauta, este texto tiene que decir que se usa una cookie de Meta para medir los anuncios, y la página tiene que
   pedir permiso antes.

### Lo que hay que decidir en la reunión

1. Quién figura como responsable de los datos (sale de A1) y el mail de soporte (D3).
2. ¿Usamos las conversaciones para mejorar BrandIA? Propuesta: **sí, sin nombre ni contacto**, con la opción de
   pedir que no.
3. Cuánto tiempo se guarda lo que se armó sin cuenta.
4. ¿Pasamos la carpeta de audios a privada antes de la beta paga? (punto 1 de arriba)

### Lo que hay que preguntarle al contador o a un abogado

1. Si hay que **inscribir las bases de datos en la URCDP** antes de abrir (la ley 18.331 lo pide para las bases con
   datos personales) y cómo se hace.
2. Cómo cumplir con el artículo 23 al usar servicios fuera de Uruguay (consentimiento al aceptar o cláusulas con
   cada servicio).
3. Cuántos años hay que guardar pagos y facturas.
4. El plazo para contestar un pedido de la persona sobre sus datos.

### Dónde se nombra (cambiar junto con el texto)

- Cuando se publique: la página simple con link en el pie, junto con términos, reembolso y de quién es la marca.
- La creación de cuenta (C1, Eze): un texto corto con link a esta política al pedir el mail.
- El formulario de BranderIA y el de los planes: un texto corto con link al pedir nombre y contacto.
