Este proyecto usará el siguiente stack técnico de alto nivel:

1. Node.js 26, la LTS actual (sirve la 24 o posterior) / TypeScript para el frontend, con React y Vite, en `frontend/`
2. Python 3.12 para el backend con uv, con FastAPI, en `backend/`, con `pyproject.toml` y `uv.lock` en la raíz del repositorio
3. Se debe ejecutar la solución en Docker de forma local creando un docker-compose para administrar las instancias Crear Dockerfile en la raíz para el contenedor del backend y frontend

   Configurar backend/ con FastAPI y un archivo principal (`app.py` o `main.py`)

   Añadir una ruta de prueba: /api/health o /api/ping

   Servir HTML estático al acceder a /

   Añadir scripts de inicio/parada en scripts/

   Verificar que el contenedor se construye y responde en local

El frontend obtiene sus datos de la API JSON del backend. El backend guarda los datos en un archivo de base de datos SQLite local, usando SQLAlchemy Core sin SQL en crudo, y la llena con los datos de ejemplo cuando la base de datos es nueva.

Prefiere librerías populares y bien mantenidas antes que código propio, por ejemplo para las tablas de datos, los gráficos y el pipeline de arrastrar y soltar. No reimplementes a mano lo que una librería madura ya hace bien.

Por ahora se ejecuta en local. Más adelante, Supabase proporcionará el inicio de sesión y la base de datos, y la aplicación se desplegará en Render.

Los comandos son scripts de npm en un `package.json` en la raíz del repositorio, con `frontend/` como workspace de npm, para que funcionen igual en Mac, Linux y Windows:

- `npm run dev` arranca el backend y el frontend a la vez
- `npm test` ejecuta todas las pruebas y falla si alguna prueba falla
- `npm run seed` restablece la base de datos a los datos de ejemplo

`docs/STATUS.md` explica cómo ejecutar la aplicación. `README.md` es la guía propia del curso, así que déjalo como está.

Las pruebas cubrirán:

1. Pruebas unitarias del frontend, con Vitest
2. Pruebas unitarias del backend, con pytest
3. Pruebas end-to-end de toda la aplicación en un navegador, en `e2e/`, con Playwright Test (`@playwright/test`) y el Google Chrome instalado. Arrancan la aplicación por sí mismas, así que `npm test` no necesita nada más en ejecución.

Las pruebas usan su propia base de datos, así que ejecutarlas nunca modifica tus datos.
