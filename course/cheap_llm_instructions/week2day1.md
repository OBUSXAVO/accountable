# Instrucciones alternativas para LLM baratos o gratuitos

Estas instrucciones son las mismas que las instrucciones principales de [course/instructions/week2day1.md](../instructions/week2day1.md). En esta vía no cambia nada, porque la demo usa solo git, sin agente de programación.

# Instrucciones de la semana 2, día 1

Mi demo de git worktrees del final del día, por si quieres seguirla. Se ejecuta en un repositorio desechable, así que no toca Accountable.

## Git worktrees

### Prepara un repositorio desechable

En una terminal en tu carpeta `accountable`, sube un nivel, para que la demo quede junto a `accountable` en lugar de dentro:

```
cd ..
git init -b main demo
```

Abre la carpeta `demo` en VS Code (File > Open Folder) y abre su terminal (Terminal > New Terminal). En el Explorador, haz clic derecho y elige New File, llámalo `README.md`, escribe `# Demo` en él y guárdalo. Luego:

```
git add README.md
git commit -m "First commit"
```

### Añade un worktree

```
git worktree add ../demo-feature -b feature
git worktree list
```

Git imprime "Preparing worktree (new branch 'feature')", y la lista muestra dos carpetas: `demo` en `[main]` y `demo-feature` en `[feature]`.

### Trabaja en la segunda carpeta

Abre `demo-feature` en una segunda ventana de VS Code (File > New Window, luego File > Open Folder). En su Explorador, haz clic derecho y crea un archivo nuevo llamado `feature.txt`, escribe una línea en él y guárdalo. Luego, en la terminal de esa ventana:

```
git add feature.txt
git commit -m "Add the feature"
```

### De vuelta en la primera carpeta

En la terminal de la ventana `demo`:

```
ls
```

Solo está `README.md`, porque la primera carpeta sigue teniendo `main` activo.

```
git log --oneline feature
```

El commit "Add the feature" también está ahí. Ambas carpetas comparten un mismo repositorio, así que no hay nada que enviar ni traer entre ellas.

```
git checkout feature
```

Esto falla con "fatal: 'feature' is already checked out at ...", porque una rama solo puede estar activa en una carpeta a la vez.

### Fusiona y limpia

Cierra primero la ventana `demo-feature`, y luego en la terminal de `demo`:

```
git merge feature
git worktree remove ../demo-feature
git branch -d feature
```

La fusión es un fast-forward, y `feature.txt` está ahora en `demo`. Cuando termines, cierra la ventana y elimina la carpeta `demo`.
