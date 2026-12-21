# Plan: inicio de sesión, búsqueda y menú de usuario

Cada fase termina con `npm run check` en verde y un commit.

## Decisiones

- **Sin atajos de prueba en producción:** las pruebas usan un Supabase Auth falso y local que firma tokens de verdad. El backend los verifica igual que los reales.
- **`.env` solo lo cargan `npm run dev`, `npm run seed` y Docker.** El código no lo lee, así que `npm run check` no depende de él. Sin `DATABASE_URL`, la aplicación se detiene con un error claro.
- **Tablas cerradas a la clave pública:** cada migración de Postgres activa RLS sin políticas. Sin esto, la API de datos de Supabase podría exponer las tablas a quien tenga la clave. Requiere una línea de DDL en la migración, única excepción a "sin SQL en crudo".
- **Nombre del usuario:** `full_name` de sus metadatos o, si no tiene, su email. De ahí salen también las iniciales.
- **Datos de ejemplo:** no tienen autor y se muestran como "Añadido por: Datos de ejemplo".
- **Rutas sin sesión:** solo `/api/health` (la usa Render) y `/api/config` (URL y clave pública para el navegador). El resto devuelve 401.
- **Dependencias nuevas:** `psycopg[binary]` (Postgres), `alembic` (migraciones), `pyjwt[crypto]` (tokens) y `@supabase/supabase-js` (sesión y su renovación).

## Fase 1: base de datos

- `backend/config.py` y `db.py`: `DATABASE_URL` sustituye a `ACCOUNTABLE_DB_PATH`; Postgres con `psycopg` y `pool_pre_ping`, y SQLite para las pruebas.
- `backend/migrations/`: una sola migración inicial, con las tablas actuales, `users`, `created_by` y `updated_by`, porque todavía no hay ninguna base Postgres que actualizar. Al arrancar se migra y, si la base es nueva, se cargan los ejemplos en la misma transacción.
- `backend/seed.py`: el reset avisa, muestra el servidor de destino sin contraseña y exige escribir `si`; sin terminal, exige `--yes`. Deshace y rehace las migraciones, que vuelven a activar RLS y dan siempre los mismos IDs.
- Pruebas: las migraciones dan el mismo esquema que `metadata`, y un reset sin confirmar no borra nada.

## Fase 2: sesión y autoría en el backend

- `backend/auth.py`: verifica firma ES256 (la que ya usa tu proyecto), emisor, audiencia y caducidad con las claves públicas de Supabase, en caché.
- Los routers exigen usuario. Los servicios reciben el autor y guardan `created_by` y `updated_by`, también al mover acuerdos y en los cambios de etapa automáticos.
- `users` guarda id, email y nombre, y se actualiza al escribir. Las respuestas incluyen `created_by_name` y `updated_by_name`.
- Pruebas: 401 en cada ruta sin token y con token caducado, de otro emisor o mal firmado; un autor enviado en el cuerpo se ignora.

## Fase 3: frontend

- Pantalla de inicio de sesión para cualquier ruta, con errores en español. Tras entrar se queda en la ruta pedida.
- `api/client.ts` envía el token. Un 401 devuelve al inicio de sesión, y cerrar sesión vacía la caché de datos.
- `UserMenu` con iniciales, nombre, email y "Cerrar sesión", usable con teclado.
- "Añadido por" en los detalles de organización, contacto y acuerdo, y en cada actividad.

## Fase 4: búsqueda global

- `GET /api/search?q=`: busca en nombres de organizaciones, contactos (nombre completo) y acuerdos, con un máximo de 5 por tipo.
- Compara en Python sin mayúsculas ni acentos, como las tablas actuales. Así SQLite y Postgres dan lo mismo, y con unos 500 contactos es rápido.
- Buscador en la barra superior, agrupado por tipo, con flechas, Enter y Escape. Se comprueba que cabe desde 1024 px.

## Fase 5: pruebas end-to-end y Render

- `e2e/`: servidor de Auth falso, sesión iniciada para las 13 pruebas actuales y pruebas nuevas de sesión, menú, autoría y búsqueda. `npm run dev:fake` arranca lo mismo para `ui-check`.
- Las pruebas de extremo a extremo siguen fallando si algo sale de la máquina. Se añade un control para que ninguna prueba unitaria pase de 1 s.
- `render.yaml`: servicio Docker gratuito, `healthCheckPath: /api/health`, `TZ` y las tres variables con `sync: false`. El `Dockerfile` respeta `PORT`.
- `docker-compose.yml` lee `.env` y deja de usar el volumen; el volumen existente no se borra.
- Se actualizan `spec.md`, `TECH_STACK.md`, `STATUS.md` y `.env.example`. Después, revisión, `docs/IMPROVE.md` y merge.

## Lo que tienes que hacer tú

- Comprobar `.env` con `uv run course/check_supabase.py`. `DATABASE_URL` debe ser la del **Session pooler** (puerto 5432), porque Render no admite la conexión directa por IPv6.
- En Supabase, **desactivar el registro de usuarios nuevos** y crear los usuarios. Si queda activo, cualquiera con la clave pública podría registrarse por la API.
- Crear el servicio en Render desde `render.yaml` e introducir las tres variables.

## Verificación final y límites

- Con Supabase real, en local con Docker y en Render: entrar, crear, buscar, ver el autor, salir, y comprobar que la clave pública no lee las tablas.
- La primera carga del esquema y los ejemplos en tu Supabase ocurre en esta verificación, y te avisaré antes. Hoy no tiene tablas en `public`.
- `npm run check` no prueba Postgres, solo SQLite; por eso hace falta esta comprobación manual.
- El plan gratuito de Render se duerme tras 15 minutos sin uso y tarda alrededor de un minuto en despertar.
