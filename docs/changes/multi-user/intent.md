# Intención: inicio de sesión, búsqueda y menú de usuario

## Problema

Accountable funciona en un solo equipo para un único usuario. Un equipo no puede compartirlo, no existe la posibilidad de iniciar sesión y no hay una forma rápida de localizar un registro.

## Resultado propuesto

Un equipo pequeño puede compartir una misma instancia de Accountable a través de la web. Cada usuario inicia sesión y trabaja sobre las mismas organizaciones, contactos y tratos; además, en cada registro se indica quién lo ha añadido. Una barra de búsqueda, situada en la parte superior, permite encontrar cualquier organización, contacto o trato. Un menú, accesible desde tus iniciales, muestra el usuario con la sesión iniciada y permite cerrar sesión.

## Restricciones

- Los datos residen en Postgres, a través de Supabase, utilizando SQLAlchemy Core. Las pruebas emplean sus propias bases de datos SQLite.
- El inicio de sesión utiliza Supabase Auth mediante correo electrónico y contraseña. El navegador solo almacena la clave pública (_publishable key_). El _backend_ verifica el token en cada solicitud y extrae la información del usuario a partir de este, nunca directamente de la solicitud.
- No existe una página de registro; los usuarios se añaden desde el panel de control de Supabase.
- La configuración se gestiona mediante variables de entorno en un archivo `.env`: `DATABASE_URL`, `SUPABASE_URL` y `SUPABASE_PUBLISHABLE_KEY`.
- Cada registro —ya sea una organización, un contacto, una oportunidad de negocio (_deal_) o una actividad— almacena información sobre quién lo creó y quién realizó la última modificación.
- Las pruebas de extremo a extremo (_end-to-end_) y las comprobaciones de la interfaz de usuario (_UI checks_) inician sesión sin utilizar contraseñas reales y no interactúan con Supabase; por tanto, el proceso de integración continua (CI) no requiere credenciales confidenciales.
- La búsqueda no distingue entre mayúsculas y minúsculas, y funciona de manera idéntica tanto en SQLite como en Postgres.
- La aplicación sigue solo en modo claro, sea cual sea el tema del dispositivo.
- Ahora, la aplicación requiere conexión a internet para acceder a Supabase, aunque las pruebas siguen ejecutándose sin necesidad de dicha conexión.
- El desarrollo, Docker en local y Render usan la base de datos de Supabase indicada en `DATABASE_URL`.
- `npm run seed` y `scripts/reset` se conservan, pero avisan de que borran los datos de todo el equipo y exigen una confirmación explícita antes de hacerlo.
- La aplicación se despliega en el plan gratuito de Render como un único servicio web: FastAPI sirve tanto el _frontend_ compilado como la API; las migraciones se ejecutan al iniciar la aplicación, la cual queda accesible a través de una dirección `onrender.com`. La configuración se define en un archivo `render.yaml`, mientras que los parámetros de Supabase se introducen directamente en Render, sin incluirlos en el archivo.
- Cada prueba unitaria —tanto las existentes como las nuevas— se ejecuta en menos de un segundo en este equipo (el límite es por prueba, no para el conjunto), lo cual es relevante dado que el entorno de integración continua (CI) utiliza una máquina considerablemente más lenta.
- No se añadirán nuevas dependencias a menos que exista una justificación clara para ello.

## No incluido en este cambio

- Modo oscuro o selector de tema.
- Roles y permisos: todos los usuarios pueden realizar cualquier acción.
- Migración de los datos del archivo SQLite local a Supabase. Supabase comienza con datos de ejemplo.
- Inicio de sesión mediante Google, enlaces mágicos (_magic links_) o restablecimiento de contraseña.

## Criterios de éxito

1. El comando `npm run check` se ejecuta correctamente sin interactuar en ningún momento con Supabase, independientemente de si existen o no configuraciones en el archivo `.env`.
2. Cuando el usuario no ha iniciado sesión, todas las páginas muestran la pantalla de inicio de sesión y todas las rutas de la API deniegan el acceso. Cuando el usuario ha iniciado sesión, todo funciona como antes.
3. Cada registro y actividad indica quién lo añadió.
4. La función de búsqueda permite localizar una organización, un contacto o una oportunidad (_deal_) a partir de una parte de su nombre, sin distinguir entre mayúsculas y minúsculas.
5. El menú de las iniciales muestra el usuario y cierra la sesión.
6. Restablecer los datos de ejemplo sin confirmación no borra nada.
7. La aplicación compilada funciona en este equipo de la misma manera en que lo hace en Render, con la sesión iniciada en Supabase.
