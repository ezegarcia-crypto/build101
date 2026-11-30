# Reunión de socios · miércoles 25/11/2026, 16:29 (la segunda del día)

Notas automáticas de Gemini, pasadas en limpio. La primera reunión de ese día (15:09) fijó la beta del 20/12 y
el cronograma de `equipo/plan-beta-20-diciembre.md`. Esta fue más corta: BranderIA, tareas técnicas y la reunión
semanal. Lo que Gemini entendió mal está corregido o marcado **(no está claro)**.

## Decisión

**BranderIA, primera versión:** funciona junto con el sistema de cobros, con un **cotizador** y un **bot** que
confirma el pedido con el cliente y le pide la dirección de entrega. Encaja con el ítem C7 del plan
("BranderIA cobrable"), que sigue siendo lo primero que se recorta si no da el tiempo.

## Tareas

| Quién | Tarea | Para cuándo | Estado al 30/11 |
|---|---|---|---|
| **Los tres** | Agendar la **reunión semanal fija: jueves a las 17:00** | Ya | Pendiente de agendar |
| **Eze** | Arreglar la falla de Next.js que salió en un PR | Antes del 3/12 | Probablemente resuelta: el 26/11 entró a `main` la rama `seguridad-librerias` (Next 16.4.6, 0 fallas). Confirmar con Eze |
| **Eze** | Crear la tabla `admins` en Supabase **antes del merge** de la rama `admin-2fa` de Rodrigo (Gemini escribió "merch": era "merge"). Sin esa tabla, nadie entra a `/costos`, `/pruebas` ni `/pedidos` en la web publicada | Antes del merge | `admin-2fa` todavía no está en `main` |
| **Eze** | Función de pago: que el cobro funcione **en modo prueba el jueves 3/12** | Jue 3/12 (fecha que no se mueve) | En curso |
| **Rodrigo** | Armar un prompt nuevo con todos los requisitos y mandárselo a Eze, después del error en el PR de Next.js | Ya | Pendiente |
| **Juan Pedro** | Contactar proveedores de merchandising para BranderIA | Semana 0–1 (ítem B4) | Pendiente |
| **Juan Pedro** | Armar el plan de trabajo de su parte | Ya | Hecho en buena parte: `/crear/desbloquear`, las pantallas de cada caso del cobro (`/crear/muestra-cobro`) y el borrador de la política de reembolso, en la rama `pantallas-cobro` |

## Detalles

- **BranderIA y proveedores.** Juan Pedro propuso contactar proveedores de merchandising. Rodrigo marcó que la
  prioridad son los cobros de la suscripción; BranderIA viene con el cotizador y el bot. Para dar confianza,
  Juan Pedro propuso **facturar cuando el cliente recibe el producto** y **pedir muestras a los proveedores
  antes**, como se hace en los pedidos corporativos. Esto entra en la regla de devoluciones (D4) y en los
  textos legales (A6): **a decidir los tres**, porque hoy el plan cobra al confirmar el pedido.
- **Idea de contenido.** Juan Pedro sugirió tomar como boceto el estilo de **Creative Medusa**: publicaciones
  semanales de Instagram. Sirve para los posteos del lanzamiento (E2).
- **Herramientas.** Juan Pedro mandó por el grupo el link al artefacto de BrandIA (sin urgencia), porque la compu
  de Eze estaba trabada. Eze seguía con el plan de la beta y revisando unos cambios que no tenían que ver con las
  librerías **(no está claro de dónde venían: Gemini escribió "Mandelo")**.
- **Lista de Rodrigo para antes de la beta cerrada:** arreglar Next.js, tabla `admins` antes del merge, cobro en
  modo prueba el 3/12. Gemini también anotó "cinco respuestas de Eze" y "seis ediciones de la reunión de socios"
  **(no está claro qué son: preguntarle a Rodrigo)**. Antes de la beta cerrada, los socios deciden la oferta
  (precios y qué incluye cada plan, ítems B1 a B3).

## Lo que cambia en el plan de la beta

`equipo/plan-beta-20-diciembre.md` está en la rama `plan-beta-diciembre` (de Rodrigo) y se escribió antes de las
dos reuniones. Para que lo actualice quien lo lleva:

1. **C7 · BranderIA:** suma el cotizador y el bot que confirma el pedido y la dirección de entrega.
2. **D4 y A6:** decidir si BranderIA se factura al entregar y si se piden muestras antes.
3. **Reunión semanal:** jueves 17:00. Las fechas fijas (jue 3/12 y jue 10/12) caen en jueves: se revisan ahí.
4. **De la primera reunión (15:09), todavía no reflejado en el plan:** A1 pasa a **unipersonal** al principio
   (no SAS) y A3 pasa a **registrarse como emisor propio de factura electrónica** en vez de contratar un
   proveedor, para no tener costos fijos. Confirmar con el contador.
