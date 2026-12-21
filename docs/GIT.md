# Ramas y remotos

```mermaid
flowchart LR
    up["upstream<br/>ed-donner/accountable"] -. "solo fetch" .-> mvp
    subgraph local [Local]
        mvp["rama del cambio<br/>mvp, harness…"] -- "merge" --> main["main<br/>versión integrada"]
    end
    mvp -- "push" --> fmvp["fork/rama"]
    main -- "push" --> fmain["fork/main"]
    subgraph gh ["fork: OBUSXAVO/accountable"]
        fmvp -. "pull request" .-> fmain
    end
```

- Cada cambio se hace en su propia rama, con el mismo nombre que su carpeta `docs/changes/<nombre-de-la-rama>/`. Se trabaja y se hace commit ahí.
- `main`: recibe la rama del cambio por merge (local o por pull request en GitHub) cuando `npm test` pasa.
- `fork`: tu repositorio en GitHub. `main` y las ramas de los cambios se suben aquí.
- `upstream`: el repositorio del curso. Solo se lee de él, nunca se sube.
- Después de integrar, la rama del cambio y `main` deben apuntar al mismo commit.
