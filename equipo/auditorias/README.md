# Auditorías periódicas · BrandIA

Una revisión de control, cada cierto tiempo, de **todo lo que puede fallar sin que nadie se dé cuenta**: que la app
ande, que se cobre bien, que estemos en regla y que lo que prometemos se cumpla. La lleva Rodrigo, en la rama
`auditorias`.

**Para qué sirve:** que un problema aparezca en la auditoría y no en el reclamo de un cliente, en una multa o en
una factura de la IA que nadie esperaba.

## Las líneas que se auditan

Las tres primeras son las que pidió Rodrigo; las demás son sugeridas y las confirman los socios.

| # | Línea | Qué mira, en una frase | Cada cuánto (ajustado el 2/12) | Prioridad |
|---|---|---|---|---|
| 1 | **Legal** | Términos, privacidad, datos personales (Ley 18.331), marca y licencias | **Quincenal** hasta publicar términos y privacidad; después mensual | Muy alta |
| 2 | **Comercial** | Que lo que la web y los mensajes prometen sea lo que el producto hace; precios y planes al día | **Semanal** hasta que termine la beta (18/12); después mensual | Muy alta |
| 3 | **Cobros** | Que cada pago de Mercado Pago quede bien registrado, sin cobros dobles ni cuentas activas sin pagar | Semanal; **diaria del 14 al 18/12** | Muy alta |
| 4 | Funcionamiento del producto | Que el recorrido completo (entrevista → marca → contenidos → web) ande en compu y celular con una marca inventada | Semanal | Muy alta |
| 5 | Costos de la IA | Saldo del AI Gateway, costo por marca, gastos raros (ver `/costos`) | Semanal | Alta |
| 6 | Seguridad y accesos | Claves fuera de git, quién tiene acceso a qué, 2FA del admin, librerías sin fallas (`npm audit`) | **Quincenal** hasta la beta paga; después mensual | Alta |
| 7 | Contable e impositivo | Facturas (CFE de DGI) por cada cobro, BPS, que los números del panel cierren con Mercado Pago | Mensual, **desde el primer cobro real** | Alta |
| 8 | Calidad de lo que genera la IA | Revisar una muestra de `/pruebas`: datos inventados, textos raros, logos rotos, contenido inapropiado | **Semanal** mientras se cambia el motor de marca; después quincenal | Alta |
| 9 | Proveedores y vencimientos | Dominio, Vercel, Supabase, ElevenLabs, Mercado Pago: planes, límites, renovaciones y tarjetas | Mensual | Media |
| 10 | Atención al cliente | Consultas sin responder, devoluciones pedidas y cómo se resolvieron | Desde el 14/12: **diaria durante la beta**, después semanal | Media |
| 11 | BranderIA (productos) | Cuando se lancen pedidos reales: proveedores, tiempos de entrega, reclamos | Mensual, cuando haya pedidos reales | Más adelante |

El detalle de qué se revisa en cada línea está en [`checklist.md`](checklist.md).

### Por qué se ajustaron las frecuencias (2/12/2026)

Se miró en qué se trabajó del 2/11 al 2/12: 44 commits en todas las ramas, casi todos desde el 25/11. Lo que más
se movió, más seguido se audita:

| Área | Commits | Qué se tocó | Cambio |
|---|---|---|---|
| Motor de marca (estilos, fuentes, logo, entrevista) | 24 | Catálogo de 15 estilos y de 206 fuentes | Calidad de la IA pasa de quincenal a **semanal** |
| Cobros | 15 | Mercado Pago, `/crear/desbloquear`, `api/cobros`, panel de cobros | Sigue semanal y suma **diaria en la beta** |
| Comercial (planes, beta, comparar) | 12 | `/crear/planes`, `/crear/comparar`, invitaciones de la beta | Pasa de mensual a **semanal** hasta el 18/12 |
| Legal | 4 (+6 archivos) | Términos, privacidad, reembolso y "de quién es la marca", en borrador | Pasa de mensual a **quincenal** |
| Seguridad y accesos | 5 | 2FA del admin, `proxy.ts`, `api/admin`, cuentas en Supabase | Pasa de mensual a **quincenal** |
| BranderIA | 7 | Pedidos por WhatsApp, en una rama aparte | Sin cambio: todavía no hay pedidos reales |
| Contenidos y web del cliente | 0 | Nada | Dentro de Funcionamiento, se recorren pero sin ir a fondo |

### Auditorías extra, por cambios

Además del calendario, toca una auditoría extra de la línea cuando entra a `main` un cambio en:

| Si cambia… | Se audita |
|---|---|
| `api/cobros`, `lib/mercadopago.ts`, `crear/desbloquear`, `suscripcion-activa.ts`, `cuentas.sql` | Cobros |
| `crear/planes`, `crear/comparar`, la portada (`brandia.html`), textos de la beta | Comercial |
| `equipo/legales/`, cualquier pantalla que pida datos personales | Legal |
| `lib/ia/` (prompts, catálogos, modelos) | Calidad de la IA y Costos de la IA |
| `proxy.ts`, `app/admin`, `api/admin`, tablas de Supabase, librerías nuevas | Seguridad y accesos |

## Equipo de agentes

Las auditorías las hace un equipo de agentes de Claude que se reúne según el calendario y les pide acciones a los
socios. Organigrama acordado el 4/12:

| Agente | Archivo | Líneas | Le pide a |
|---|---|---|---|
| **Coordinador** | [`.claude/skills/reunion-auditoria/SKILL.md`](../../.claude/skills/reunion-auditoria/SKILL.md) | Ninguna: convoca, cruza y escribe el informe | Según el tema |
| Auditor de **Dinero** | [`.claude/agents/auditor-dinero.md`](../../.claude/agents/auditor-dinero.md) | Cobros, Costos de la IA, Contable | Eze |
| Auditor de **Producto** | [`.claude/agents/auditor-producto.md`](../../.claude/agents/auditor-producto.md) | Funcionamiento, Calidad de la IA | Rodrigo y Eze |
| Auditor de **Mercado** | [`.claude/agents/auditor-mercado.md`](../../.claude/agents/auditor-mercado.md) | Comercial, Atención al cliente, BranderIA | Juan Pedro |
| Auditor de **Cumplimiento** | [`.claude/agents/auditor-cumplimiento.md`](../../.claude/agents/auditor-cumplimiento.md) | Legal, Seguridad y accesos, Proveedores | Rodrigo y Eze |
| **Abogado del diablo** | [`.claude/agents/abogado-del-diablo.md`](../../.claude/agents/abogado-del-diablo.md) | Ninguna: discute las conclusiones | Nadie |

Las reglas que valen para todos (qué no se hace nunca, cómo se marca cada punto, a quién se le pide qué y el
formato de los reportes) están en [`agentes/reglas-comunes.md`](agentes/reglas-comunes.md).

**Cómo les llegan los pedidos a los socios:** como issues de GitHub asignados a cada uno, que GitHub avisa por
mail. Se ven todos en
https://github.com/ezegarcia-crypto/build101/issues?q=is%3Aissue+is%3Aopen+label%3Apedido-auditoria. Cada pedido
dice qué hacer, por qué, para cuándo (`urgencia: hoy` o `urgencia: esta semana`) y cómo se va a comprobar. Para
responder: comentar qué se hizo (**nunca** contraseñas ni claves) y cerrarlo. Si no te toca, comentalo y dejalo
abierto. La reunión siguiente comprueba lo cerrado y sigue lo abierto.

El mail lo garantiza una automatización de GitHub,
[`.github/workflows/aviso-pedidos-auditoria.yml`](../../.github/workflows/aviso-pedidos-auditoria.yml): cuando se
abre un pedido, un robot comenta mencionando a los asignados. Hace falta porque GitHub no le avisa a una persona de
lo que hace su propio usuario, y los agentes crean los pedidos con la cuenta de Rodrigo: sin el robot, los pedidos
para Rodrigo no le llegarían. **Empieza a andar recién cuando está en `main`.**

**Cómo se corre una reunión:** en una conversación nueva de Claude Code, parado en la rama `auditorias`, escribir
`/reunion-auditoria semanal` (o `diaria`, `mensual`, `extraordinaria <motivo>`). El coordinador convoca a los
auditores, cruza lo que encontraron, lo pasa por el abogado del diablo y deja el informe en `informes/`.

**Cómo corren solas (decidido el 4/12):** como tareas programadas de Claude Code en la nube de Anthropic, con la
**cuenta de Rodrigo** (gastan el uso de su plan de Claude, no la plata de la IA de BrandIA). No necesitan ninguna
compu prendida. Cada corrida baja el repo de GitHub, hace la reunión, sube el informe a la rama `auditorias` y deja
la sesión guardada en claude.ai/code. Antes de programarlas (paso 5) hace falta:

| # | Qué | Quién | Estado |
|---|---|---|---|
| 1 | Que la app de Claude en GitHub tenga acceso al repo `build101` | Eze (dueño del repo) | ⬜ |
| 2 | Que `.claude/agents/`, `.claude/skills/reunion-auditoria/`, `equipo/auditorias/` y `.github/workflows/aviso-pedidos-auditoria.yml` estén en `main`: cada sesión en la nube arranca desde `main`, y el aviso de pedidos solo corre desde `main` | Eze (hace los merges) | ⬜ |
| 3 | Que el entorno de la nube pueda entrar a `app.brandiamos.com` y a GitHub | Rodrigo, al programar | ⬜ |

**Avance del plan:**

1. ✅ Organigrama y reparto de pedidos (4/12).
2. ✅ Los agentes escritos en `.claude/` (4/12).
3. ✅ Canal de pedidos a los socios (4/12): issues de GitHub con la etiqueta `pedido-auditoria`, creados por el
   coordinador con [`agentes/pedido.sh`](agentes/pedido.sh). Probado con el pedido de prueba #5.
4. ⬜ Primera reunión semanal corrida a mano y revisión del informe.
5. ⬜ Reuniones programadas en la nube (lunes y diaria de la beta).
6. ⬜ Informes y pedidos abiertos en el tablero.

## Tablero de auditorías

El panel para revisar las auditorías es https://claude.ai/artifact/G9brYHyHBQxyFujo3WJxkj (su código está en
[`tablero.html`](tablero.html)). Lo que marca un socio lo ven los otros dos al instante. Muestra:

- **Hoy:** auditorías atrasadas, las que tocan en 2 días, puntos en rojo, las que esperan revisión y los días que
  faltan para la beta paga.
- **Mapa de control:** las 11 líneas, cada una con un anillo de verdes, amarillos y rojos; las atrasadas, primero.
- **Próximas 4 semanas:** qué auditoría toca cada día, con la beta marcada.
- **Dónde se trabajó:** los commits del último mes por área y cómo cambió la frecuencia.
- **Historial:** cada auditoría cerrada, con quién la hizo y quién la revisó.

Tocando una línea se abre su checklist. El recorrido es: **1.** el que audita marca cada punto (Bien, Mirar o Mal)
con su prueba y la cierra; **2.** otro socio la revisa y la aprueba o pide cambios; **3.** "Empezar nueva ronda"
la deja lista para la próxima. Si se cambia `checklist.md`, hay que cambiar también la lista de `tablero.html` y
volver a publicarlo.

## Cómo se hace una auditoría

1. `git pull` y pararse en la rama `auditorias`.
2. Copiar [`plantilla-informe.md`](plantilla-informe.md) a `informes/AAAA-MM-DD-<línea>.md` (por ejemplo
   `informes/2026-12-09-cobros.md`).
3. Recorrer los puntos de esa línea en `checklist.md`, siempre en **https://app.brandiamos.com** (la dirección
   oficial) y, cuando corresponda, también en el celular. Cada punto queda en verde, amarillo o rojo, con una
   prueba (captura, número o link).
4. Lo que da rojo se le avisa al socio responsable **el mismo día**, con qué pasó y qué hay que hacer.
5. Commit del informe en la rama. El resumen (cuántos verdes, amarillos y rojos) se anota en la tabla de abajo.

Con Claude: alcanza con pedirle "hacé la auditoría de **cobros** de esta semana siguiendo
`equipo/auditorias/`". Claude **nunca** entra contraseñas ni toca pagos: lo que pide una sesión iniciada lo hace la
persona y Claude la guía.

## Calendario

| Frecuencia | Líneas | Día sugerido |
|---|---|---|
| Diaria (14 al 18/12) | Cobros, Atención al cliente | Cada día de la beta |
| Semanal | Cobros, Comercial, Funcionamiento, Costos de la IA, Calidad de la IA | Lunes |
| Quincenal | Legal, Seguridad y accesos | 1.er y 3.er lunes |
| Mensual | Contable, Proveedores, BranderIA | Primer lunes del mes |

Primera ronda completa: **antes de que pague la primera persona real** (beta del 14 al 18/12).

## Registro de auditorías

| Fecha | Línea | 🟢 | 🟡 | 🔴 | Informe |
|---|---|---|---|---|---|
| | | | | | |

## Para decidir entre los socios

1. ¿Sumamos las líneas sugeridas (4 a 11) o arrancamos solo con Legal, Comercial y Cobros?
2. ¿Quién es responsable de arreglar cada línea cuando da rojo? (propuesta: Cobros, Costos, Seguridad y Contable →
   Eze; Comercial y Atención → Juan Pedro; Legal, Funcionamiento y Calidad → Rodrigo).
3. ¿Hace falta un contador o abogado que revise la parte Legal y Contable una vez antes de la beta paga?
