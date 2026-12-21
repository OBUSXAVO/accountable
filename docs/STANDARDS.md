# Estándares de código

Cómo quiero que se escriba el código en Accountable. Si algo de aquí choca con `docs/spec.md`, manda el spec.

## Lo que me gusta

- **Código simple y directo.** La solución más corta que se entiende a la primera. Funciones pequeñas con un solo propósito y nombres que dicen lo que hacen.
- **Cada cosa en su capa.** Las reglas de negocio viven en `backend/services/`; los routers solo reciben, validan y delegan. El frontend muestra y pide datos, pero no decide reglas ni lee su propio reloj.
- **Librerías maduras antes que código propio.** Si TanStack, dnd-kit, Recharts o SQLAlchemy ya lo resuelven, se usa la librería.
- **Tipos en todas partes.** Type hints en Python, TypeScript estricto en el frontend, Pydantic y Zod en los bordes.
- **Comentarios que explican el porqué**, no el qué. En inglés, igual que los nombres en el código. Todo lo que ve el usuario va en español.
- **Errores claros.** Un error de validación dice qué campo falla y por qué, en español y con un mensaje que el usuario entiende.
- **Causa raíz antes que parche.** Antes de arreglar un fallo, se demuestra con evidencia qué lo provoca, idealmente con una prueba que falla.

## Lo que no voy a aceptar

- Pruebas que fallan, o pruebas debilitadas, saltadas o borradas para que todo pase.
- Secretos, claves o datos personales en el código o en los commits.
- SQL en crudo. Se usa SQLAlchemy Core.
- `pip install` o `python3` directo. Siempre `uv add` y `uv run`.
- Emojis en el código, en los logs o en los mensajes.
- Código muerto, comentado o "por si acaso", y abstracciones para casos que todavía no existen.
- Excepciones capturadas en silencio, o un `any` en TypeScript para que compile.
- Funcionalidad que `docs/spec.md` no describe.
- En la UI: degradados por todas partes, o bordes finos en un solo lado.

## Lo que considero un buen trabajo

- Hace exactamente lo que pide el cambio, con el diff más pequeño posible.
- Lleva pruebas: unitarias para las reglas y end-to-end para lo que hace el usuario.
- `npm test` pasa entero antes de darlo por terminado.
- `docs/spec.md` sigue describiendo el producto tal como queda, y `docs/STATUS.md` está al día.
- Alguien que no lo escribió lo entiende sin que se lo expliquen.
