# Stage 1: build the React frontend.
FROM node:26-slim AS web
WORKDIR /app
COPY package.json package-lock.json ./
COPY frontend/package.json frontend/
# Without the install scripts: the only one of ours sets up git hooks, and there is no git here.
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY frontend frontend
RUN npm run build -w frontend

# Stage 2: the Python backend, which also serves the built frontend.
FROM python:3.12-slim
RUN apt-get update && apt-get install -y --no-install-recommends tzdata && rm -rf /var/lib/apt/lists/*
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/
WORKDIR /app
ENV UV_COMPILE_BYTECODE=1 UV_LINK_MODE=copy
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project
COPY backend backend
COPY --from=web /app/frontend/dist frontend/dist
EXPOSE 8000
# Render says which port to use in PORT.
CMD ["sh", "-c", "exec uv run --no-sync uvicorn backend.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
