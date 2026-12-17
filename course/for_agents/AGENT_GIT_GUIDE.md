# Guía de git para el agente de programación

Cómo ayudar al estudiante a compartir su trabajo en un pull request (PR), resolver commits que hizo el agente y traer los últimos cambios de Ed. El estudiante también puede seguirla.

El estudiante puede estar en Windows (PowerShell) o en un Mac; todos los comandos de aquí funcionan en ambos.

El curso usa `git checkout` para cambiar de rama, nunca `git switch`, así que usa `git checkout` tú también.

## Cómo usa el curso las ramas

El `main` propio del estudiante contiene su construcción durante todo el curso. Cada cambio tiene su propia rama, como `mvp` en el día 3 de la semana 1, que fusiona en `main` en la etapa Deploy y luego elimina. Las ramas de Ed, como `week1day2-end`, contienen su versión al final de cada día, para ponerse al día. `README.md` explica cómo mover `main` a una de ellas.

## Si el agente ha hecho commit

El curso deja los commits al estudiante: al final de cada etapa ejecuta `git add .` y `git commit -m` con el mensaje de la diapositiva. Aun así, un agente a veces hace commits sobre la marcha, por ejemplo después de cada fase de `docs/plan.md`. Cuando lo hace, no se pierde nada.

1. Si `git commit` dice "nothing to commit, working tree clean", el agente ya ha hecho commit de todo. `git log --oneline` muestra sus commits, del más reciente al más antiguo.
2. `git branch` marca la rama actual con `*`. Comprueba que es la rama de la etapa, como `mvp`, y no `main`.
3. Conserva los commits y continúa. Si `git status` todavía muestra cambios, haz commit de ellos con el mensaje de la diapositiva.

Para tener un commit por etapa, como en las diapositivas, combina los commits del agente antes de fusionar. En `git log --oneline`, busca el último commit de antes de la etapa y usa su hash:

```
git reset --soft <hash>
git add .
git commit -m "Build: the MVP"
```

`--soft` conserva todos los cambios y reemplaza solo los commits. Haz esto solo con commits a los que no se ha hecho push.

Si los commits acabaron en `main` porque no se creó la rama primero, muévelos a la rama. Con `git status` limpio, y `<hash>` el último commit de antes de la etapa:

```
git branch mvp
git reset --hard <hash>
git checkout mvp
```

`git branch mvp` conserva los commits del agente en `mvp`, y `git reset --hard` devuelve `main` a donde estaba antes de la etapa.

## Compartir trabajo en un pull request

Ed anima a los estudiantes a compartir su trabajo con un PR que lo añada a `community_contributions/`. Otros estudiantes aprenden de él, y el estudiante aparece en GitHub como colaborador del repositorio. El resumen de Ed de los pasos está en https://edwarddonner.com/pr.

### 1. Haz un fork del repositorio y configura los remotos

Un PR necesita el fork propio del estudiante. El curso crea uno al comienzo del día 3 de la semana 1.

El estudiante clonó `ed-donner/accountable`, así que `origin` es el repositorio de Ed. Mantenlo como `origin`: el curso lee las ramas de Ed como `origin/<branch>`. Añade el fork del estudiante como un segundo remoto al que hacer push.

1. En GitHub, el estudiante hace un fork de https://github.com/ed-donner/accountable en su propia cuenta, dejando marcado **Copy the main branch only**.
2. Añade el fork: `git remote add fork https://github.com/<username>/accountable.git`
3. Compruébalo con `git remote -v`: `origin` es `ed-donner/accountable` y `fork` es el del estudiante.

Si `origin` ya es el fork del estudiante, porque clonó el fork, añade el repositorio de Ed con `git remote add upstream https://github.com/ed-donner/accountable.git`. Luego lee `upstream` donde esta guía dice `origin`, y `origin` donde dice `fork`.

Si el estudiante se atasca:

- **Sin cuenta de GitHub:** primero se registra gratis en https://github.com.
- **Qué botón:** **Fork** arriba a la derecha en la página del repositorio de Ed, y luego **Create fork** en la página siguiente.
- **El nombre de usuario:** pide al estudiante su nombre de usuario de GitHub. Está en la dirección de su fork, `https://github.com/<username>/accountable`.
- **Un error tipográfico en el remoto:** `git remote set-url fork https://github.com/<username>/accountable.git` lo reemplaza.
- **Iniciar sesión en el primer push:** git pide al estudiante que inicie sesión en GitHub, y su contraseña de GitHub no funcionará. En la terminal de VS Code, VS Code ofrece iniciar sesión a través del navegador, y Git for Windows hace lo mismo. Si no, el estudiante crea un token de acceso personal en GitHub (Settings, Developer settings, Personal access tokens) con acceso a su fork, y lo pega él mismo cuando git pide una contraseña. Nunca va en un archivo ni en el chat.
- **`RPC failed; HTTP 400` en un push grande:** el búfer de subida de git es demasiado pequeño para el push. Ejecuta `git config http.postBuffer 157286400` y vuelve a hacer push. El ajuste se aplica solo a este repositorio.
- **GitHub rechaza un push que añade un archivo de workflow:** el inicio de sesión del estudiante no tiene el scope `workflow`. Hay que añadir ese scope a un token de acceso personal. Con la CLI de GitHub, `gh auth refresh -s workflow` lo añade.

### 2. Pon los archivos en una carpeta propia del estudiante

Los archivos van en `community_contributions/<folder>/`, donde `<folder>` es cualquier nombre que le guste al estudiante. Solo entra Markdown. Las capturas de pantalla, el código y los archivos de configuración se quedan en el fork del estudiante, lo que mantiene pequeño el repositorio del curso; en su lugar, un script corto puede ir en un bloque de código. Las ramas de Ed solo revisan esta carpeta en busca de secretos. Las comprobaciones propias del estudiante pueden seguir aplicando lint a todos los archivos de código y configuración del repositorio, así que uno en `community_contributions/` puede hacerlas fallar cuando traiga los cambios de Ed.

- **Los documentos del día:** al final del día 3 de la semana 1, el estudiante comparte lo que escribió ese día: `docs/intent.md`, `docs/spec.md`, `docs/plan.md` y `docs/REVIEW.md`, con un `README.md` corto que diga qué construyó y enlace a su construcción en su fork. Primero haz push de su `main` al fork, con `git push -u fork main`, para que el enlace funcione: `https://github.com/<username>/accountable`.
- **Los estándares del día:** al final del día 4 de la semana 1, el estudiante comparte `docs/STANDARDS.md` y `docs/IMPROVE.md`, sin README.
- **Los subagentes del día:** al final del día 5 de la semana 1, el estudiante comparte sus dos archivos de subagente, `reviewer.md` y `ui-check.md` de `.claude/agents/` en Claude Code (o donde su agente de programación guarde sus subagentes), sin README. Si el archivo de un subagente ejecuta un script de hook, muestra el script en un bloque de código en un `README.md` corto, o enlázalo en el fork.
- **Una pieza pequeña y autocontenida:** una skill, un hook, un subagente, un workflow de CI, o una guía para un agente de programación que el curso no cubre, como `community_contributions/<folder>/skills/release-notes/SKILL.md`. Un hook o un workflow de CI se comparte como un texto explicativo, con su script o YAML en un bloque de código o enlazado en el fork.

El `main` del estudiante contiene toda su construcción, así que el PR sale de una rama nueva que empieza en el último `main` de Ed. No lleva nada más del trabajo del estudiante:

1. Copia los archivos en `community_contributions/<folder>/`.
2. Haz commit o stash de todo lo demás, para que `git status` muestre solo la carpeta nueva.
3. Crea la rama, con cualquier nombre, como `share-day3`. La carpeta nueva viene contigo, ya que git no toca los archivos sin seguimiento:
   ```
   git fetch origin
   git checkout --no-track -b <branch> origin/main
   ```

### 3. Haz commit, revisa y envía

```
git add community_contributions/<folder>
git commit -m "<what it is>"
git diff --numstat origin/main...HEAD
```

`--numstat` lista cada archivo del PR con sus líneas añadidas y eliminadas. Antes de enviar, comprueba todo esto:

- No más de 5 archivos
- Menos de 2.000 líneas cambiadas en total, excepto los documentos del día, que pueden tener cualquier longitud
- Ningún archivo cambiado fuera de `community_contributions/`
- Ninguna línea eliminada
- Sin claves de API ni contenido de `.env`, sin archivos de prueba innecesarios, sin un README o `.env.example` verboso, y sin emojis u otros artefactos típicos de LLM

Si el PR no pasa una comprobación, corrígelo, o comparte un texto explicativo en su lugar (paso 4). Luego haz push de la rama al fork:

```
git push -u fork <branch>
```

En GitHub, la página del fork ofrece **Compare & pull request**. El repositorio base es `ed-donner/accountable` y la rama base `main`. Dale al PR un título corto y una o dos líneas sobre qué es. Con la CLI de GitHub, `gh pr create --repo ed-donner/accountable --base main --head <username>:<branch>` hace lo mismo.

Después, vuelve a la rama propia del estudiante con `git checkout main` (o la rama en la que estaba), y ejecuta `git stash pop` si hizo stash.

### 4. Una pieza más grande: comparte un texto explicativo

La construcción propia de Accountable del estudiante es demasiado grande para fusionarla, así que comparte un texto explicativo en su lugar: un archivo Markdown, en `community_contributions/<folder>/`, con lo que construyó, sus conclusiones y un enlace a su construcción en su fork. Las capturas de pantalla van en el fork, y el texto puede enlazarlas.

1. Haz push de su `main` al fork: `git push -u fork main`. El enlace es `https://github.com/<username>/accountable`.
2. Crea el PR solo con el archivo Markdown, siguiendo los pasos 2 y 3.

### 5. Una corrección de un bug del repositorio

Una corrección al código de Ed o a una guía es bienvenida como PR fuera de `community_contributions/`. A menos que la corrección sea obvia, el estudiante consulta primero con Ed, en la sección de preguntas y respuestas del curso en Udemy o por email a ed@edwarddonner.com.

Crea la rama desde la rama con el bug: `origin/main` para una guía o un documento en `docs/`, o la rama del día para un bug en la construcción de Ed. Haz el cambio más pequeño que lo corrija, y abre el PR contra esa rama, explicando qué estaba mal.

## Hacer push de una rama para ejecutar CI

En el día 4 de la semana 1, el estudiante hace push de cada una de las dos ramas del día a su fork para que GitHub Actions se ejecute en cada una: `git push fork harness`, y luego `git push fork dark-mode`. Las fusiones siguen haciéndose en la máquina del estudiante. Después del push, GitHub ofrece abrir un pull request, con un botón **Compare & pull request** en la página del fork y un enlace en la salida de git. El estudiante puede ignorar ambos: el pull request iría al repositorio de Ed, y no hace falta ninguno. Los workflows no se ejecutan en un fork hasta que el estudiante abre su pestaña **Actions** y los habilita.

En el día 5 de la semana 1, el estudiante hace push de `multi-user` de la misma forma. Después de fusionarla, hace push de su propio `main` con `git push fork main`, porque Render despliega el `main` del fork cuando CI pasa en él. Si git rechaza ese push porque el `main` del fork tiene commits que el suyo no tiene, lo que ocurre cuando el `main` de Ed avanzó entre su clon y su fork, primero trae los últimos cambios de Ed (abajo) y luego vuelve a hacer push.

## Traer los últimos cambios de Ed

Ed añade mejoras al curso con el tiempo, en su `main`. Para traerlas a la construcción del estudiante:

1. `git status` muestra los cambios locales del estudiante.
2. Apártalos, de una de dos formas:
   - Si el estudiante no los necesita: `git stash`. Se quedan en el stash, donde `git stash pop` los recupera y `git stash drop` los elimina.
   - Para conservarlos: `git add -A`, y luego `git commit -m "My changes"`.
3. En su `main`, `git pull --no-rebase origin main` fusiona lo último de Ed en su construcción.
4. Si git informa de conflictos, `git status` lista los archivos. Un documento que el estudiante cambió durante el curso, como `docs/intent.md`, normalmente conserva la versión del estudiante: `git checkout --ours <file>`. Si no, conserva las líneas correctas y elimina los marcadores de conflicto. Luego haz `git add` de cada archivo, y `git commit` termina la fusión. `git merge --abort` vuelve a antes del pull.
5. Ejecuta `npm install` y `uv sync`, por si cambiaron las dependencias.
