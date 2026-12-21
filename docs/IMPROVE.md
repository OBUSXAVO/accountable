# Mejora del proceso
Ejecuta esto durante la fase de despliegue (*Deploy*), después de aplicar las correcciones derivadas de la revisión y antes de realizar la integración (*merge*).

1. Analiza qué falló en este cambio: las observaciones surgidas durante la revisión, qué corrigió la persona responsable y qué detectaron las comprobaciones automáticas.
2. Si un error ha ocurrido en dos ocasiones, añade la corrección a 'AGENTS.md' o a 'docs/REVIEW.md', o bien sugiere un cambio en 'docs/STANDARDS.md'
para que la persona lo aplique. Si es posible detectar el error mediante una herramienta, añádelo a las comprobaciones automáticas.
   Si el cambio toca un hook o una lista de comandos permitidos, prueba también lo que debe rechazar, incluidas las opciones que escriben archivos o ejecutan programas.
3. Elimina cualquier contenido que haya quedado obsoleto.
4. Mejora este archivo para que, en la próxima iteración, el resultado sea aún mejor. Asegúrate de que este sea siempre el último paso.
