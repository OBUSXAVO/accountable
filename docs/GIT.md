# Ramas y remotos

```mermaid
flowchart LR
    up["upstream<br/>ed-donner/accountable"] -. "solo fetch" .-> mvp
    subgraph local [Local]
        mvp["mvp<br/>trabajo diario"] -- "merge" --> main["main<br/>versión integrada"]
    end
    mvp -- "push" --> fmvp["fork/mvp"]
    main -- "push" --> fmain["fork/main"]
    subgraph gh ["fork: OBUSXAVO/accountable"]
        fmvp -. "pull request" .-> fmain
    end
```

- `mvp`: se trabaja aquí y se hace commit aquí.
- `main`: recibe `mvp` por merge (local o por pull request en GitHub) cuando `npm test` pasa.
- `fork`: tu repositorio en GitHub. Las dos ramas se suben aquí.
- `upstream`: el repositorio del curso. Solo se lee de él, nunca se sube.
- Después de integrar, `mvp` y `main` deben apuntar al mismo commit.
