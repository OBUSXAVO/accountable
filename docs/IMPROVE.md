# Mejora del proceso
Ejecuta esto durante la fase de despliegue (*Deploy*), después de aplicar las correcciones derivadas de la revisión y antes de realizar la integración (*merge*).

1. Comprueba lo que `npm run check` no cubre: si cambian las dependencias, el esquema o el `Dockerfile`, construye la imagen de Docker y pruébala con un Postgres desechable que ya tenga la versión anterior del esquema.
   No arranques una rama con migraciones nuevas contra el Supabase del equipo antes del merge: la base avanza y el código de `main` ya no arranca con ella.
   Si el cambio guarda algo en varios pasos (leer, borrar, insertar), ejecútalo en ese Postgres con dos transacciones a la vez. SQLite no detecta estos fallos.
   Si cambia una pantalla que guarda datos, prueba también una red lenta con `hold()` de `frontend/src/test/fakeApi.ts`: escribir y salir de la página mientras guarda.
2. Analiza qué falló en este cambio: las observaciones surgidas durante la revisión, qué corrigió la persona responsable y qué detectaron las comprobaciones automáticas.
3. Si un error ha ocurrido en dos ocasiones, añade la corrección a 'AGENTS.md' o a 'docs/REVIEW.md', o bien sugiere un cambio en 'docs/STANDARDS.md'
para que la persona lo aplique. Si es posible detectar el error mediante una herramienta, añádelo a las comprobaciones automáticas.
   Si el cambio toca un hook o una lista de comandos permitidos, prueba también lo que debe rechazar, incluidas las opciones que escriben archivos o ejecutan programas.
4. Elimina cualquier contenido que haya quedado obsoleto.
5. Mejora este archivo para que, en la próxima iteración, el resultado sea aún mejor. Asegúrate de que este sea siempre el último paso.
