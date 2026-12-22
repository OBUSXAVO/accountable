# Política de revisión

Cada cambio se somete a una revisión conforme a esta política antes de su integración. El revisor comunica sus hallazgos, pero no modifica el código.

## Aspectos a revisar

Se debe realizar una revisión específica para cada uno de los siguientes puntos:

- **Errores (Bugs):** el código cumple su función, incluso ante situaciones imprevistas o fallos. Comprueba también qué pasa si la red es lenta o si dos peticiones llegan a la vez: las pruebas, con SQLite y respuestas inmediatas, no lo detectan.
- **Seguridad:** no se exponen secretos ni datos personales, y se garantiza que nadie pueda realizar acciones no autorizadas.
- **Conformidad con `spec.md` y `plan.md`:** el cambio se ajusta a lo estipulado en `docs/spec.md` y en el `plan.md` de su carpeta `docs/changes/<nombre-de-la-rama>/`, sin omisiones ni elementos adicionales.
- **Código sin especificar:** se señala el código que hace algo que `docs/spec.md` no describe.
- **Estándares:** el cambio cumple `docs/STANDARDS.md`.

## Hallazgos importantes

Cualquier hallazgo clasificado como importante debe corregirse antes de integrar el cambio. Se considera importante si el cambio altera un comportamiento que debería funcionar correctamente, provoca una fuga de datos o infringe alguna regla establecida en `AGENTS.md`.

## Observaciones menores (Nits)

Una observación menor (nit) hace referencia a detalles de menor relevancia, como el estilo o la nomenclatura, que no impiden la integración del cambio. Se permite incluir un máximo de cinco observaciones de este tipo por revisión.
