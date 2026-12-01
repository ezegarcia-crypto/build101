-- El pago de "Tu marca" queda atado a UNA marca (la que la persona tenía abierta), no a toda la cuenta.
-- Las pantallas de cobro de Juan Pedro preguntan por "la marca que tiene abierta" (lib/cobro-pantallas.ts).
-- Se corre una vez en el SQL Editor de Supabase (proyecto Brandia-app), DESPUÉS de cuentas.sql. Se puede volver a correr.

-- La marca que se pagó. En el plan mensual queda vacía: la suscripción desbloquea todas las marcas de la cuenta.
alter table public.suscripciones
  add column if not exists marca uuid references public.marcas (id) on delete set null;

create index if not exists suscripciones_marca on public.suscripciones (marca);

-- Una misma marca no se puede pagar dos veces (caso 05 de equipo/pruebas-cobro.md): la base lo frena aunque
-- lleguen dos pedidos a la vez.
create unique index if not exists suscripciones_marca_pagada
  on public.suscripciones (marca)
  where plan = 'marca' and estado = 'activa' and marca is not null;

-- La persona puede leer la marca de sus suscripciones (las columnas se dan una por una: ver cuentas.sql)
grant select (marca) on public.suscripciones to authenticated;
