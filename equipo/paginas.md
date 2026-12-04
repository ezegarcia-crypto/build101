# Las páginas de BrandIA · app.brandiamos.com

**La dirección oficial es https://app.brandiamos.com.** Todo se prueba y se comparte ahí. La misma web responde
también en https://build101-bice.vercel.app (la dirección automática de Vercel), pero no se usa para mostrar.

Cada push a `main` se publica solo en las dos. **Toda página nueva se suma a este registro**: qué es, cómo se
llega, a dónde lleva y qué necesita para funcionar.

Relevado el sábado 17/10 a las 17:30, sobre `main`. Las 15 páginas cargan en app.brandiamos.com. A las 17:50 se
conectó la portada con la app: sus botones "BrandIAmos" llevan a `/crear`.

## El mapa

Las flechas son botones o links. Las punteadas son "volver" o "empezá por acá" (aparecen si falta un paso anterior).

```mermaid
flowchart LR
  portada["/ · Portada<br/>(web original)"]
  espera["/lista-de-espera"]
  crear["/crear<br/>Paso 1 · Contanos<br/>(chat, escrito o con audio)"]
  marca["/crear/marca<br/>Paso 2 · Tu marca<br/>nombres, caminos, brandbook"]
  contenido["/crear/contenido<br/>Paso 3 · Tu contenido<br/>feed"]
  branderia["/crear/branderia<br/>Paso 4 · Tus productos<br/>BranderIA"]
  web["/crear/web<br/>Tu web"]
  publicada["/w/[slug]<br/>La web publicada<br/>(link y QR)"]
  prox["/crear/proximamente<br/>Lo que viene"]
  proxweb["/crear/proximamente/web"]
  proxotras["/crear/proximamente/<br/>redes · pauta · newsletter ·<br/>linkedin · x · branderia"]
  admin["/admin<br/>(ingreso del equipo: mail, contraseña<br/>y Google Authenticator)"]
  costos["/costos<br/>(solo administradores)"]
  pedidos["/pedidos<br/>(solo administradores)"]
  pilotos["/pilotos<br/>(solo administradores)"]
  planes["/crear/planes<br/>Planes<br/>(precios y pagar)"]
  cuenta["/crear/cuenta<br/>Tu cuenta<br/>(entrar, tus marcas, tu plan)"]
  mp["Mercado Pago<br/>(página de pago)"]
  desbloquear["/crear/desbloquear<br/>Desbloqueá tu marca<br/>(lo gratis y lo pago)"]

  crear -->|Armar mi marca| marca
  marca -->|Ver mis contenidos| contenido
  marca -->|Crear mi sitio web · pestaña nueva| web
  contenido -->|Ver mis productos| branderia
  contenido -->|Crear mi sitio web · pestaña nueva| web
  branderia -->|Crear mi sitio web · pestaña nueva| web
  web -->|Ver cómo va a funcionar| proxweb
  web -->|Me gusta, quiero publicarla| publicada
  proxweb -->|Armar mi web| web
  prox --> proxweb
  prox --> proxotras
  proxotras -.->|Lo que viene| prox
  proxweb -.->|Lo que viene| prox
  prox -->|Mirá los planes| planes
  planes -->|Suscribirme · Comprar mi marca| mp
  ingresar["/ingresar<br/>Entrar<br/>(correo y código)"]
  planes -.->|si no entró| ingresar
  ingresar -->|Entrar| cuenta
  mp -->|vuelve con ?pago=| cuenta
  cuenta -->|Abrir una marca| marca
  cuenta -->|Ver los planes| planes
  marca -->|Comprar mi marca| desbloquear
  desbloquear -->|Ver los planes| planes

  marca -.->|Volver a la entrevista| crear
  contenido -.->|Volver a tu marca| marca
  branderia -.->|Volver a tu contenido| contenido

  portada -->|BrandIAmos · Quiero BrandIAr mi marca| crear
  espera ~~~ portada
  costos ~~~ espera
  admin -->|Entrar| costos
  branderia -->|Pedir cotización · el pedido llega a| pedidos
  pilotos -.->|la persona entra con ese correo en| ingresar
```

En todas las páginas de la app, el logo de BrandIA de arriba lleva a la portada (`/`). En las de `/crear`, la barra
de arriba suma tres links: **"Lo que viene"** (`/crear/proximamente`), **"Planes"** (`/crear/planes`) y
**"Entrar"** (`/ingresar`) o **"Tu cuenta"** (`/crear/cuenta`); en celular es un ícono de persona.

## Lo que no está conectado (revisar antes de la demo)

1. **La lista de espera no guarda.** `/lista-de-espera` tiene vacíos los datos de Supabase y del webhook: el
   formulario no manda nada. Falta conectarlo (ver `brandia/referencias/landing-waitlist/`).
2. **`/costos`, `/pruebas`, `/pedidos`, `/pilotos`, `/admin/cobros` y `/admin` no tienen links a propósito**: son solo
   para el equipo. Para entrar a los paneles hace falta que la tabla `admins` exista y que cada uno haya activado su
   cuenta en `/admin/alta`.
3. **Los correos para entrar solo les llegan al equipo.** Supabase manda con su servidor de correo de prueba: solo
   a los correos del equipo, pocos por hora y sin el código (solo el enlace). Antes de abrir las cuentas a clientes
   hay que configurar un servidor de correo propio (por ejemplo Resend, con brandiamos.com) en Supabase →
   Authentication → Emails → SMTP Settings, y ahí poner la plantilla con el código.

## La imagen al compartir el link

Cuando se pega un link de app.brandiamos.com en WhatsApp o en redes, aparece `apps/web/public/compartir.png`
(1200 × 630): la B naranja, el logotipo oficial y "Que se vea tan bien como lo que hacés." La portada la declara en
su `<head>` (`brandia.html`) y la app, en `apps/web/src/app/layout.tsx`, para todas sus páginas. **Las webs de los
clientes (`/w/[slug]`) no la usan**: se comparten con su título y descripción, sin la imagen de BrandIA. La lista
de espera todavía no tiene imagen. La fuente de la imagen está en `brandia/marca/compartir/`.

## Todo vive en la pestaña

La ficha, la marca, el feed y lo demás se guardan en el navegador, **solo en esa pestaña** (`sessionStorage`).
Por eso:

- Cada página del recorrido necesita la anterior **en la misma pestaña**. Si alguien abre `/crear/marca` en una
  pestaña nueva, ve "Primero, contanos tu negocio" con un botón a `/crear`.
- Si se cierra la pestaña, se pierde la marca, **salvo que la persona haya entrado a su cuenta** (ver abajo, "La
  marca en la cuenta"). Para la demo: todo en una sola pestaña, de punta a punta.
- Recargar no vuelve a generar lo que ya está terminado (queda guardado en la pestaña). Lo que estaba a medio
  generar sí se pierde: por ejemplo, la web del cliente si se recarga mientras se arma. Si una pantalla se recarga
  más de 3 veces en 2 minutos, deja de pedirle a la IA y muestra un botón para hacerlo a mano (freno de gasto).

Lo que guarda cada paso: `brandia:ficha` (entrevista), `brandia:nombres`, `brandia:direcciones`,
`brandia:identidad` (marca, con el logo elegido y todas las paletas probadas), `brandia:feed` (contenido, con los
feeds anteriores), `brandia:me-gusta` (piezas del feed marcadas), `brandia:branderia` (fotos de productos, sugeridos
para el rubro y fotos anteriores) y
`brandia:web` (web del cliente).

### La marca en la cuenta

Si la persona entró a su cuenta (`/ingresar`), **todo lo de la pestaña se guarda solo en su cuenta** cada pocos
segundos y al irse de la pestaña: cada clave `brandia:…` es un archivo en la carpeta privada `marcas` de Supabase
Storage (`marcas/<su id>/<id de la marca>/<parte>.json`) y en la tabla `marcas` queda el resumen (nombre, rubro,
colores y hasta dónde llegó). Sube directo del navegador a Supabase, sin pasar por nuestro servidor (Vercel corta
los pedidos de más de 4,5 MB y los logos van adentro). Cada pestaña sube solo lo que cambió en ella: así la pestaña
de la web y la de la marca no se pisan. Si entra después de armar la marca, se guarda apenas entra.

En `/crear/cuenta` están sus marcas: **"Abrir"** la baja entera a la pestaña y lleva al último paso al que llegó,
sin pedirle nada a la IA. Si en la pestaña se reinicia la entrevista, la marca nueva se guarda aparte. El código
está en `apps/web/src/lib/marcas-cuenta.ts` y `apps/web/src/components/cuenta/sincronizar-marca.tsx`.

## Página por página

### Fuera de la app

| Dirección | Qué es | Cómo se llega | Lleva a | Estado |
|---|---|---|---|---|
| `/` | La portada: la web original de BrandIA tal cual (`apps/web/public/brandia.html`) | Es la dirección principal | **A la app (`/crear`)** con "BrandIAmos" (barra de arriba), "Quiero BrandIAr mi marca →" (inicio), "BrandIAmos →" y el botón gigante "¿BrandIAmos?" (abajo de todo). Los demás links ("Cómo funciona", "Productos"…) bajan dentro de la misma portada | Funciona. Abajo de todo, un solo botón gigante "¿BrandIAmos?" que lleva a `/crear` (sin formulario ni textos). La sección de productos se llama BranderIA ("lo producimos y te lo mandamos", sin proveedores) |
| `/lista-de-espera` | La landing de lista de espera, tal cual (`public/lista-de-espera.html`) | Solo con el link | A ningún lado | Carga. El formulario no guarda |
| `/w/[slug]` | **La web publicada de un cliente** (por ejemplo `/w/hoy-rueda`), con SU marca (el logo elegido, sus tipografías y su paleta): sin la barra de BrandIA, solo un "Hecha con BrandIA" chico al final. Si la dirección no existe, "Acá no hay ninguna web" | El link o el QR que entrega `/crear/web` | Los botones de la web (WhatsApp, mapa, Instagram…) · "BrandIA" del pie → `/` | Funciona. Lee la tabla `webs` de Supabase; no usa IA |
| `/costos` | Panel del equipo: saldo del AI Gateway, costo de cada paso, de una marca completa y de cada cliente de punta a punta | Solo con el link. Sin sesión de administrador, lleva a `/admin` | "Salir" → `/admin` | Funciona |
| `/pedidos` | Panel del equipo: los pedidos de BranderIA (marca, colores, productos, cantidades, contacto con link a WhatsApp y a dónde mandarlo). Se cambia el estado de cada uno: recibido, cotizado, en producción, en camino, entregado o cancelado | Solo con el link. Sin sesión de administrador, lleva a `/admin` | "Salir" → `/admin` | Necesita la tabla `pedidos_branderia` de Supabase (`apps/web/supabase/pedidos-branderia.sql`) |
| `/pilotos` | **Panel del equipo: las cuentas piloto.** BrandIA completo y gratis por un tiempo para la gente que invitamos. Se pone el correo de la persona, cuántos días (60 de entrada) y una nota para el equipo que la persona no ve. Si no tenía cuenta, se la crea (sin contraseña); si ya tenía un piloto vigente, lo alarga en vez de sumar otro. Lista todas, con hasta cuándo es gratis cada una, y "Terminar hoy". Por dentro, cada piloto es una fila de `suscripciones` con proveedor `piloto`: todo lo que se destraba pagando se destraba también para un piloto | Solo con el link. Sin sesión de administrador, lleva a `/admin` | La persona entra en `/ingresar` con ese correo · "Salir" → `/admin` | Las tablas `suscripciones` y `perfiles` (`apps/web/supabase/cuentas.sql`). Sin IA. `app/pilotos/acciones.ts` y `lib/pilotos.ts` |
| `/pruebas` | **Panel del equipo: todo lo que se generó en cada prueba.** Un cliente por pestaña que usó la app (con el nombre de su marca, el rubro y por qué pasos pasó), del más nuevo al más viejo | Solo con el link. Sin sesión de administrador, lleva a `/admin` | Cada cliente → `/pruebas/[cliente]` · "Salir" → `/admin` | Funciona. Lee la tabla `pruebas` de Supabase (`apps/web/supabase/pruebas.sql`); no usa IA |
| `/pruebas/[cliente]` | Una prueba entera. Arriba, lo que se generó dibujado como en la app, con los mismos componentes: la entrevista como chat, los nombres en tarjetas, los tres caminos (y cuál eligió), el brandbook con sus logos, el feed, las fotos de BranderIA y la web. Abajo, el historial: cada pedido a la IA con lo que se mandó y lo que volvió. "Bajar todo (JSON)" la descarga entera | Desde `/pruebas` | "Todas las pruebas" → `/pruebas` | Funciona. Las imágenes y audios están en la carpeta `pruebas` de Supabase Storage |
| `/admin` | **La puerta de los paneles del equipo** (`/costos`, `/pruebas` y `/pedidos`). Mail, contraseña y el código de 6 números de Google Authenticator. Solo para la lista cerrada de administradores (tabla `admins`). A los 5 intentos fallidos la cuenta queda frenada 15 minutos. La sesión dura 12 horas | Solo con el link, o al querer abrir un panel sin sesión | "Entrar" → el panel que se quería abrir (o `/costos`) · "¿Primera vez? Activá tu cuenta" → `/admin/alta` | La tabla `admins` de Supabase (`apps/web/supabase/admins.sql`, con los mails reales escritos en el SQL Editor, nunca en el repo). En la compu sin Supabase, los paneles abren sin login | Ninguna. `POST /api/admin/entrar` y `POST /api/admin/salir` (sin IA) |
| `/admin/alta` | Activar la cuenta de administrador, una sola vez por persona: contraseña del equipo (`COSTOS_CLAVE`, la tiene Eze), tu mail de la lista y tu contraseña nueva (10 caracteres o más); después, escanear el QR con Google Authenticator y escribir el primer código | Desde `/admin` | "Activar mi cuenta" → `/costos` · "Ya tengo cuenta" → `/admin` | La tabla `admins` de Supabase y `COSTOS_CLAVE` | Ninguna. `POST /api/admin/alta` (sin IA) |
| `/admin/cobros` | **Panel de cobros del equipo** (C6 del plan de la beta). Arriba, cuatro números: lo cobrado (sin modo prueba y sin lo devuelto), las suscripciones activas (pagas y piloto), los cobros fallidos y las facturas sin emitir. Después, "Para revisar" (cobros fallidos y facturas pendientes o con error, con sus reintentos), "Cada pago" (del más nuevo al más viejo, con su estado en Mercado Pago, su factura y lo que costó la IA de esa cuenta), las suscripciones y compras por estado (activas, pausadas por cobro fallido, pendientes y dadas de baja) y "Cada cliente" (lo que pagó y lo que costó su IA). **Lee los cobros y las suscripciones de verdad. Las facturas y el costo de IA por cliente están "en construcción" y lo avisa arriba** (cada pago aprobado figura como "Factura pendiente") | Solo con el link, o desde los links de arriba de cada panel. Sin sesión de administrador, lleva a `/admin` | Links a Costos, Pedidos y Pruebas · "Salir" → `/admin` | Las tablas `suscripciones`, `cobros` y `perfiles` (`cuentas.sql`), con la clave de servicio, en `leerPanelCobros()` (`apps/web/src/lib/admin/cobros.ts`). Sin base conectada (en la compu), los datos de ejemplo de `cobros-ejemplo.ts`. Faltan las tablas de facturas, reintentos y costo de IA por cuenta | Ninguna |

### El recorrido (la demo)

| Dirección | Qué es | Cómo se llega | Lleva a | Necesita | IA que usa |
|---|---|---|---|---|---|
| `/crear` | **Paso 1 · Contanos.** Entrevista por chat. La persona escribe o manda audios con el micrófono de la caja (se pasan a texto con ElevenLabs); BrandIA contesta por escrito. Termina en la ficha de la marca | Los botones "BrandIAmos" de la portada, directo, o desde los "empezá por acá" de las otras páginas | "Armar mi marca" → `/crear/marca` | Nada | `/api/entrevista` (chat) y `/api/transcribir` (audio a texto) |
| `/crear/marca` | **Paso 2 · Tu marca.** Arriba, "Un nombre con historia": 5 nombres con su porqué y ♥, "Otros nombres" (se suman, no reemplazan, y siguen lo marcado), con una **guía fija** que escribe la persona (vale para todas las vueltas) y un **estilo** para pedir una vuelta de un solo tipo ("Por sigla", "Con tu nombre", "Palabra nueva"…), "Variantes de «el elegido»" y "¿Se te ocurrió otro?" para escribir uno propio. Abajo, los caminos para elegir: cada uno sale de una **familia de estilo distinta** del catálogo de 15 (la tarjeta lo dice en «Estilo:»), con colores sacados del negocio: ♥ al camino y a cada color, "Probar otros colores" en cualquier camino (la variante se suma al lado y conserva los colores marcados) y "Otros caminos" con un pedido en palabras (suma tres más). Después, el brandbook con logos: esencia (con misión y visión), logo (se elige entre las propuestas, el símbolo con el nombre o el símbolo solo, con ♥ en cada uno; "Otros logos" suma más siguiendo lo marcado y un pedido, y "Con las iniciales" pide tres con las iniciales o la sigla como protagonista; si el nombre es una sigla, una de las propuestas siempre es así; ese logo es el que usan el feed, BranderIA y las descargas; debajo, **"Tu logo, en sus 4 versiones"**, que salen siempre del logo elegido arriba: completo, solo el nombre, solo el símbolo y en negativo. Si el elegido es una propuesta de imagen, la IA le saca el texto para dejar solo el símbolo: una sola vez por logo, al elegirlo, y queda guardado; si falla, avisa, usa el símbolo SVG y hay un botón para probar de nuevo), paleta (♥ en cada color y "Otra paleta" con un pedido: los marcados se quedan, cambia el resto; todas las paletas quedan para volver), tipografías, voz y tono y cómo se usa. "Tus archivos": **solo lo final** en un .zip (las 4 versiones del logo elegido, el símbolo SVG si es el de la marca, la paleta y las tipografías que quedaron y el brandbook; las pruebas no viajan) y el brandbook en PDF: A4, tapa en el color principal, capítulos numerados con portadilla a sangre en un color de la paleta y el símbolo gigante de marca de agua, un bloque de color por página y el logo sobre cada color de la paleta; cada sección en hoja nueva y sin cortar nada entre hojas. Los PNG del logo salen de 2048 px | "Armar mi marca" desde `/crear` | "Ver mis contenidos" → `/crear/contenido` · "Crear mi sitio web" → `/crear/web` en pestaña nueva · "Volver a la entrevista" → `/crear` | La ficha (paso 1) | `/api/nombres`, `/api/direcciones`, `/api/identidad`, `/api/logo`, `/api/logo/simbolo` (gpt-image-2, paso `logo-simbolo` en `/costos`), `/api/paleta` |
| `/crear/contenido` | **Paso 3 · Tu contenido.** Con una marca nueva, antes de generar: **«¿Cuál te gusta más?»**, dos estilos de diseño lado a lado (Impacto: foto a sangre y panel de color · Editorial: mucho aire, foto recortada en formas y letras grandes), cada uno con tres piezas de muestra compuestas en el momento con su marca (colores, letras y logo) y dos fotos de su rubro que saca la IA en ese momento (una sola vez por marca; mientras llegan ya se puede elegir), con los textos marcados "Ejemplo". Elige uno y recién ahí se genera; el estilo queda guardado con el feed (si ya hay uno guardado, no se pregunta) y "Sumar otro feed" deja cambiarlo ("Estilo del próximo"). El feed con la marca aplicada: posteos, carrusel, historias y reel. Primero, **el perfil de Instagram dentro de un celular**: usuario, avatar con el logo elegido (o el símbolo), la bio que escribió la IA, una historia destacada por pilar del plan (ícono y nombre corto elegidos por la IA de una lista cerrada; mientras tanto o si falla, el símbolo de la marca) y la grilla de 3 columnas con el primer lienzo de cada pieza (posteo, primera lámina del carrusel, portada del reel; recortado a 4:5): tocar una lleva a su tarjeta. Después, **el calendario del mes**: cada pieza en su día y su hora (los que puso la IA en el plan, sin IA nueva), desde el próximo lunes; en celular, una agenda día por día. Tocar una pieza lleva a su tarjeta; las otras tres semanas quedan para el plan mensual, con link a `/crear/planes`. "Antes de publicar" junta los datos que la IA dejó «[a confirmar]»: cada uno tiene un campo para escribirlo o un botón "No va", y "Aplicar" hace que la IA reescriba solo las piezas que los usan (con el dato tal cual, o sin él); las imágenes no cambian y lo aplicado queda guardado en la pestaña. Cada pieza tiene ♥ (me gusta) y descarga (PNG listos para subir y su texto); "Descargar todo el contenido" baja el feed entero en un .zip. "Sumar otro feed" no borra: los anteriores quedan en "Tus feeds" y lo marcado con ♥ guía al nuevo | "Ver mis contenidos" desde el brandbook | "Ver mis productos" → `/crear/branderia` · "Crear mi sitio web" → `/crear/web` en pestaña nueva · "Volver a tu marca" → `/crear/marca` | La marca (paso 2) | `/api/contenidos/muestra` (gpt-image-2, 2 fotos para elegir el estilo) · `/api/contenidos/lote` (recibe `gustaron` y `estilo`) · `/api/contenidos/destacadas` (Claude Haiku, un pedido por feed, guardado en la pestaña) · `/api/contenidos/completar` (Claude, solo al tocar "Aplicar"; una llamada por pieza afectada) |
| `/crear/branderia` | **Paso 4 · Tus productos (BranderIA).** La barra de arriba dice BranderIA. Al entrar, una pantalla de carga (logo de BranderIA, barra y en qué está) mientras la IA elige 10 productos para ese rubro (con su porqué) y les saca la foto: se muestran completos cuando están todas. Cada producto tiene ♥. "¿Te falta algo?" agrega lo que se pida en palabras y "Otras 5 opciones" suma más en la línea de lo marcado; lo nuevo aparece cuando sus fotos están listas y nada se borra. El logo impreso es el elegido en el brandbook; "Sacar fotos nuevas" deja las anteriores como alternativas: recibe el logo real como referencia y lo imprime siguiendo el material (a diferencia del feed, acá el logo sí lo dibuja la IA). Kit en un carrito con **cantidades libres**: − y + y una barra deslizable, en la escala que propone la IA para cada producto (mínima, de a cuánto y la típica: un cartel desde 1, las tarjetas de a 50 o 100; si no vino, desde 1 y de a 1). **"Pedir cotización"**: la persona deja nombre, WhatsApp o mail, a dónde mandarlo y una nota; el pedido **se guarda de verdad** (tabla `pedidos_branderia`) y **se abre WhatsApp** (wa.me) con el mensaje listo para el WhatsApp de BrandIA: «Hola, soy <marca>. Este es mi pedido: …», cada producto con cantidad y detalle, total, datos y el número BR-xxxx. Si no se pudo guardar, WhatsApp se abre igual. La confirmación muestra el número, los pasos y el botón "Mandar por WhatsApp" (por si el navegador bloqueó la ventana). **El número de BrandIA va en `WHATSAPP_BRANDIA` (`apps/web/src/lib/pedidos.ts`)**, hoy el provisorio 095 829 024: si quedara vacío, el botón dice "Falta configurar el WhatsApp de BrandIA". No se cobra: el equipo lo ve en `/pedidos` | "Ver mis productos" desde el feed | "Volver a tu contenido" → `/crear/contenido` · "Crear mi sitio web" → `/crear/web` en pestaña nueva | La marca (paso 2) | `/api/branderia/sugerir` (Claude) y `/api/branderia` (gpt-image-2, una foto por pedido, 4 a la vez) · `/api/branderia/pedido` guarda el pedido (sin IA) |
| `/crear/web` | **Tu web.** Mini entrevista, la IA arma la web con la marca del cliente (con fotos generadas si la persona lo pide, marcadas como ilustrativas) y se cambia por chat. La web lleva la marca completa del brandbook: el **logo elegido** (sin el fondo blanco; si eligió el símbolo, el isotipo con el nombre), las dos tipografías, la paleta por rol (fondo, texto, principal en botones y bandas, acento solo en detalles, apoyo en las bandas suaves y los números) y la voz con su tono por momento; la IA también recibe el estilo de fotos y lo que la marca nunca hace. "Me gusta, quiero publicarla" la publica en `/w/…` y entrega el link y un QR con los colores de la marca; volver a publicar actualiza el mismo link. El dominio propio sigue en construcción | "Crear mi sitio web" (siempre en pestaña nueva) desde el brandbook, el feed, BranderIA o `/crear/proximamente/web`. La pestaña nueva hereda la marca de la que la abrió | El link publicado → `/w/…` · "Ver cómo va a funcionar" → `/crear/proximamente/web` | La marca (paso 2). Para publicar, la tabla `webs` y la carpeta `webs-fotos` de Supabase (`apps/web/supabase/webs.sql`) | `/api/web/entrevista`, `/api/web/armar`, `/api/web/cambio`, `/api/web/foto` (gpt-image-2, una foto por pedido) · `/api/web/publicar` (sin IA) |

Si falta lo que "Necesita", la página muestra un aviso con un botón a `/crear`.

### "Lo que viene": pantallas en construcción, sin IA

| Dirección | Qué muestra | Cómo se llega |
|---|---|---|
| `/crear/proximamente` | El índice de lo que viene, con una tarjeta por pantalla. Al final, "Mirá los planes" → `/crear/planes` | "Lo que viene" en la barra de arriba de toda la app, o desde cada pantalla |
| `/crear/proximamente/redes` | Todas tus redes en un solo lugar: cuentas y calendario | Desde el índice |
| `/crear/proximamente/pauta` | Pauta en Meta: qué funciona en tu rubro (siguiente etapa) | Desde el índice |
| `/crear/proximamente/newsletter` | Newsletter con tu voz y tu diseño | Desde el índice |
| `/crear/proximamente/linkedin` | Publicaciones de LinkedIn | Desde el índice |
| `/crear/proximamente/x` | Mensajes cortos para X | Desde el índice |
| `/crear/proximamente/web` | Cómo va a funcionar la web, con botón "Crear mi sitio web" → `/crear/web` en pestaña nueva | Desde el índice o desde `/crear/web` |
| `/crear/proximamente/branderia` | Cómo funciona BranderIA, con un kit de muestra (sin pedidos reales) | Desde el índice |

Todos los textos de muestra están marcados como ejemplo: nada de esto lo generó la IA.

### Planes

| Dirección | Qué es | Cómo se llega | Lleva a | Necesita | IA que usa |
|---|---|---|---|---|---|
| `/crear/planes` | Los planes y sus precios: **Tu marca** USD 19,99 una vez, **Tu marca andando** USD 29 por mes y **BranderIA** a cotizar. **Con Mercado Pago conectado** (`MERCADOPAGO_ACCESS_TOKEN`), las dos primeras muestran lo que se cobra en pesos (tabla `planes`) y sus botones dicen **"Comprar mi marca"** y **"Suscribirme"**: si la persona no entró, la manda a `/ingresar` y vuelve; si entró, abre la página de pago de Mercado Pago. BranderIA sigue con el formulario ("Pedí tu cotización"). **Sin Mercado Pago conectado**, como antes: "Quiero este plan" lleva al formulario y el equipo contacta a la persona. En modo prueba, arriba dice "Modo prueba: no se cobra de verdad" | "Planes" en la barra de arriba, "Mirá los planes" desde `/crear/proximamente` o "Ver los planes" desde `/crear/cuenta` | Mercado Pago → vuelve a `/crear/cuenta?pago=…` · Después de anotarse, "Seguir con mi marca" → `/crear` | Las tablas `planes`, `suscripciones` y `cobros` (`apps/web/supabase/cuentas.sql`) y la tabla `interesados` (`interesados.sql`) | Ninguna. `POST /api/cobros/suscribir` arma el pago y `POST /api/planes` guarda a quien se anota (sin IA) |
| `/crear/desbloquear` | **Desbloqueá tu marca (lo gratis y lo pago).** A la izquierda, la vista previa de la marca que la persona armó en esa pestaña: el logo elegido en baja resolución con la marca de agua "BrandIA · vista previa" grabada en la imagen, el nombre en su tipografía y la paleta (si no armó nada, "Armar mi marca gratis" → `/crear`). A la derecha, la tarjeta grafito "Tu marca": un solo pago, el precio (mientras los socios no lo cierren, "Precio de lanzamiento, muy pronto", sin números), lo que te llevás y el botón **"Comprar mi marca"**. Abajo, la tabla "Qué es gratis y qué se paga" y el link a los planes para la suscripción. **De mentira hasta que Eze conecte el cobro:** el precio, el estado y el pago salen de `apps/web/src/lib/cobro-pantallas.ts`, arriba dice "Todavía no se cobra" y el botón "Comprar mi marca" está desactivado, con el mismo aviso abajo: no lleva a ningún lado. Con el pago pendiente o devuelto, arriba aparece el aviso que lo explica y el botón no invita a pagar de nuevo. Con el cobro conectado, mientras la marca no está paga, en `/crear/marca` el logo, sus versiones y el símbolo se ven en baja con marca de agua, arriba hay una línea "Vista previa gratis" y "Tus archivos" aparece con candado. **Mientras el cobro sea de mentira, la marca se ve y se descarga entera, como antes**: la vista previa solo aparece si el equipo simula un estado en `/crear/muestra-cobro` | El aviso "Ya usaste tu prueba gratis", "Comprar mi marca" en el brandbook (arriba y en "Tus archivos") | "Comprar mi marca" → la página de pago de Mercado Pago (mientras sea de mentira, desactivado) · "Ver los planes" → `/crear/planes` · "Volver a mi marca" → `/crear/marca` | La marca (paso 2). El cobro de Eze para que el botón cobre | Ninguna |
| `/crear/muestra-cobro` | **Muestra del cobro (solo para el equipo: sin sesión de administrador lleva a `/admin`; sin links desde la app y sin indexar).** Cada caso de `equipo/pruebas-cobro.md` (01 a 05, 08, 09, 11 a 14) con lo que ve la persona: el mensaje al volver de Mercado Pago (aprobado, confirmando, pendiente, rechazado, volvió sin pagar, pago repetido con «Tu marca ya es tuya»), la suscripción (activa, en modo prueba, la baja con su confirmación, dada de baja, cobro fallido con los días de gracia y "Cambiar mi tarjeta"), las facturas (con la nota de crédito y la que está en camino) y el aviso de pago devuelto. Arriba, "Probalo en tu marca": simula en esa pestaña un estado de la marca (sin pagar, pendiente, pagada, devuelta) para verlo en `/crear/marca` y `/crear/desbloquear`. Es lo único que activa la vista previa con marca de agua mientras el cobro sea de mentira. Las piezas viven en `apps/web/src/components/cobro/` y son las que Eze pone en "Mi cuenta". **Deja de existir cuando el cobro se conecta** (`COBRO_DE_MENTIRA` en false) | Escribiendo la dirección, con la sesión de administrador (`/admin`) | "Abrir mi marca" → `/crear/marca` · "Abrir «Desbloqueá tu marca»" → `/crear/desbloquear` | Nada: todo sale de los datos de ejemplo de `apps/web/src/lib/cobro-pantallas.ts` | Ninguna |
| `/crear/cuenta` | **La cuenta.** Sin sesión, manda a `/ingresar` y vuelve. Adentro: "Hola, …", **Tu plan** (prueba gratis, "Cuenta piloto" con hasta cuándo es gratis y sin botón de cancelar, el plan activo con su próximo cobro, "Cancelar mi plan" en el mensual, o "Confirmando tu pago…" al volver de Mercado Pago), **Tus marcas** (tarjetas con los colores de cada marca, hasta dónde llegó, "Abrir" y borrar) y "Salir de mi cuenta" | "Tu cuenta" en la barra de arriba, al entrar desde `/ingresar` o al volver de Mercado Pago | "Abrir" → el último paso de esa marca · "Ver los planes" → `/crear/planes` · "Armar otra marca" → `/crear` | Las tablas `perfiles`, `marcas`, `suscripciones` y la carpeta `marcas` de Supabase (`apps/web/supabase/cuentas.sql`). Las variables `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Ninguna. `/crear/cuenta/entrar` recibe la vuelta del enlace del correo · `POST /api/cobros/confirmar` y `POST /api/cobros/cancelar` (sin IA) |
| `/ingresar` | **Entrar a tu cuenta** (pantalla de Juan Pedro, conectada a Supabase Auth). A la izquierda, "Todo lo que BrandIAste, en un mismo *lugar*"; a la derecha, la tarjeta en dos pasos: el correo ("Recibir código") y después "Te mandamos un correo": se toca el enlace del correo o se escribe el código si lo trae (6 u 8 números, "Entrar"), con "Cambiar correo" y "Mandame otro código". Sin contraseña y sin registro aparte: la primera vez crea la cuenta. Entra en la misma pestaña, así la marca que estaba armando se guarda sola en su cuenta | "Entrar" en la barra de `/crear` (lleva `?volver=` con la página donde estaba), `/crear/cuenta` sin sesión, o "Suscribirme" en `/crear/planes` sin sesión | Después de entrar, a `volver` o a `/crear/cuenta` · El enlace del correo pasa por `/crear/cuenta/entrar` · "Empezá acá" → `/crear` | Supabase Auth (ver "Lo que no está conectado", punto 3: los correos) | Ninguna. `app/ingresar/acciones.ts` (signInWithOtp y verifyOtp, en el servidor) |

**El aviso de Mercado Pago:** `POST /api/cobros/aviso` (webhook). Se carga en el panel de Mercado Pago (la
aplicación → Webhooks) con los eventos de pagos y de suscripciones. No cree lo que dice el aviso: le pregunta a
Mercado Pago cómo quedó y recién ahí marca la suscripción activa en Supabase. Detalle y comparación con Stripe en
`equipo/cobros.md`.

**Para saber si alguien tiene el plan mensual:** `suscripcionActiva()` o `tieneSuscripcion()` de
`apps/web/src/lib/suscripcion-activa.ts` (solo en el servidor; lee la sesión de las cookies).

Los precios y lo que incluye cada plan se cambian en `apps/web/src/lib/planes.ts`. Arriba dice "Beta abierta:
hoy lo probás gratis" y que son precios de lanzamiento.

### Prueba estética: propuestas de pantallas (solo para el equipo)

Vienen de la rama `prueba-estetica` (Juan Pedro). Son **propuestas** para comparar con la pantalla de ahora: no
tienen links desde la app, Google no las indexa y arriba dicen "PRUEBA ESTÉTICA". No reemplazan a ninguna pantalla
hasta que se decida. Ojo: no piden sesión de administrador, así que las abre cualquiera que sepa la dirección.

| Dirección | Qué es | Cómo se llega | Lleva a | Necesita | IA que usa |
|---|---|---|---|---|---|
| `/crear/comparar` | **El comparador:** la pantalla de ahora y la propuesta lado a lado, en tamaño compu o celular. Se elige la pantalla (Desbloqueá tu marca, Lo que viene, Ingresar, BranderIA, Planes y la espera de la IA). **"Usar marca de ejemplo"** carga Pizca (`comparar/pizca.json`) en la pestaña, para ver las pantallas con una marca armada sin gastar IA | Escribiendo la dirección | Las dos versiones de cada pantalla, adentro del comparador | Nada (con Pizca) o la marca de la pestaña | Ninguna |
| `/crear/comparar/carga` | La espera de "Estamos armando tu marca": `?v=ahora` como es hoy, `?v=nueva` con la B de tarjetas. La espera se simula con botones | Desde el comparador ("Espera de la IA") | — | Nada | Ninguna |
| `/crear/desbloquear/nueva` | Propuesta de **Desbloqueá tu marca**. Mismo cobro que `/crear/desbloquear` (mientras sea de mentira, "Comprar mi marca" desactivado) | Desde el comparador | Igual que `/crear/desbloquear` | La marca de la pestaña o Pizca | Ninguna |
| `/crear/desbloquear/comparar` | Dirección vieja: lleva a `/crear/comparar?p=desbloquear` | — | `/crear/comparar` | — | Ninguna |
| `/crear/planes/nueva` | Propuesta de **Planes**: el moodboard al lado del título, cada plan con lo que te llevás (con la marca de la pestaña) y "Qué pasa cuando te suscribís" por pasos | Desde el comparador | Igual que `/crear/planes` | La marca de la pestaña o Pizca | Ninguna |
| `/crear/proximamente/nueva` | Propuesta de **Lo que viene**: mosaico en vez de tarjetas iguales, una miniatura en cada tarjeta y "Tu marca, andando" con piezas reales de la marca (las de Pizca solo con "Usar marca de ejemplo") | Desde el comparador | Igual que `/crear/proximamente` | La marca de la pestaña o Pizca | Ninguna |
| `/crear/branderia/nueva` | Propuesta de **Tus productos (BranderIA)** | Desde el comparador | Igual que `/crear/branderia` | La marca (paso 2) | **Sí, la misma que `/crear/branderia`:** `/api/branderia/sugerir` y `/api/branderia`. Abrirla gasta IA |
| `/ingresar/nueva` | Propuesta de **Ingresar**: el mismo formulario, con el moodboard de la portada detrás | Desde el comparador | Igual que `/ingresar` | Supabase Auth | Ninguna |

**También cambiaron pantallas que ya existían** (con `prueba-estetica`): todas las esperas de la IA muestran la B
de tarjetas (`components/b-de-tarjetas.tsx`), y hay retoques de estética en la entrevista, la marca (nombres,
otra paleta, otros logos), el feed, BranderIA y la web del cliente. Lo que hace cada una no cambió.

## Los límites de la beta abierta

- **Prueba gratis por navegador:** cada navegador puede hacer el recorrido completo una vez, con algunas vueltas
  (topes por ruta en `apps/web/src/lib/prueba-gratis.ts`: por ejemplo 5 pedidos de nombres, 4 de logos, 2 feeds).
  Al llegar al tope, el pedido no sale y aparece abajo el aviso "Ya usaste tu prueba gratis" con "Comprar mi marca" (→ `/crear/desbloquear`).
  Lo ya generado no se pierde. Los pedidos que fallan no descuentan. Se saltea con otro navegador o una ventana
  privada: es un freno, no una seguridad.
- **Tope diario de gasto:** si en el día (hora UTC) se gastaron USD 30 en IA, el servidor no atiende más pedidos a
  la IA y aparece "BrandIA está a full por hoy". Se cambia en `apps/web/src/lib/ia/tope-diario.ts`.
- **El equipo no tiene límite:** entrar una vez en `/admin` deja ese navegador como del equipo
  (cookie del servidor y marca en el navegador). En `/costos` aparece "Este navegador es del equipo". Hay que
  hacerlo en cada navegador y celular que se use para probar o para la demo.
- **Las cuentas con plan mensual tampoco tienen el tope de la prueba gratis**, sea pago o piloto (`/pilotos`):
  al entrar a su cuenta, el navegador anota hasta cuándo vale (`components/cuenta/plan-de-la-cuenta.tsx`) y al
  salir o vencer se borra. El tope diario de gasto sí les corre.

## Solo en la compu

  propósito).

## Cómo mantener este registro

Cuando sumes o cambies una página:

1. Agregala a la tabla que corresponda y al mapa (cómo se llega, a dónde lleva, qué necesita, qué IA usa).
2. Probala en https://app.brandiamos.com, en compu y en celular, antes de darla por terminada.
3. Si la página llama a la IA sola al cargar, ponele el freno de recargas (`puedoArrancarSolo` de
   `apps/web/src/lib/freno.ts`) y envolvé su ruta con `medir()` (ver `apps/web/src/lib/ia/README.md`).
