# Auditorías periódicas · BrandIA

Una revisión de control, cada cierto tiempo, de **todo lo que puede fallar sin que nadie se dé cuenta**: que la app
ande, que se cobre bien, que estemos en regla y que lo que prometemos se cumpla. La lleva Rodrigo, en la rama
`auditorias`.

**Para qué sirve:** que un problema aparezca en la auditoría y no en el reclamo de un cliente, en una multa o en
una factura de la IA que nadie esperaba.

## Las líneas que se auditan

Las tres primeras son las que pidió Rodrigo; las demás son sugeridas y las confirman los socios.

| # | Línea | Qué mira, en una frase | Cada cuánto | Prioridad |
|---|---|---|---|---|
| 1 | **Legal** | Términos, privacidad, datos personales (Ley 18.331), marca y licencias | Mensual | Muy alta |
| 2 | **Comercial** | Que lo que la web y los mensajes prometen sea lo que el producto hace; precios y planes al día | Mensual | Muy alta |
| 3 | **Cobros** | Que cada pago de Mercado Pago quede bien registrado, sin cobros dobles ni cuentas activas sin pagar | Semanal | Muy alta |
| 4 | Funcionamiento del producto | Que el recorrido completo (entrevista → marca → contenidos → web) ande en compu y celular con una marca inventada | Semanal | Muy alta |
| 5 | Costos de la IA | Saldo del AI Gateway, costo por marca, gastos raros (ver `/costos`) | Semanal | Alta |
| 6 | Seguridad y accesos | Claves fuera de git, quién tiene acceso a qué, 2FA del admin, librerías sin fallas (`npm audit`) | Mensual | Alta |
| 7 | Contable e impositivo | Facturas (CFE de DGI) por cada cobro, BPS, que los números del panel cierren con Mercado Pago | Mensual | Alta |
| 8 | Calidad de lo que genera la IA | Revisar una muestra de `/pruebas`: datos inventados, textos raros, logos rotos, contenido inapropiado | Quincenal | Media |
| 9 | Proveedores y vencimientos | Dominio, Vercel, Supabase, ElevenLabs, Mercado Pago: planes, límites, renovaciones y tarjetas | Mensual | Media |
| 10 | Atención al cliente | Consultas sin responder, devoluciones pedidas y cómo se resolvieron | Semanal (cuando haya clientes) | Media |
| 11 | BranderIA (productos) | Cuando se lancen pedidos reales: proveedores, tiempos de entrega, reclamos | Mensual (cuando exista) | Más adelante |

El detalle de qué se revisa en cada línea está en [`checklist.md`](checklist.md).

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
| Semanal | Cobros, Funcionamiento, Costos de la IA, Atención al cliente | Lunes |
| Quincenal | Calidad de la IA | 1.er y 3.er lunes |
| Mensual | Legal, Comercial, Seguridad, Contable, Proveedores, BranderIA | Primer lunes del mes |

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
