"""Errors returned to the frontend, with messages in Spanish.

Every 422 has the shape {"detail": [{"field": "...", "message": "..."}]}.
A 404 or a 409 has {"detail": "..."}.
"""

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse


class FieldError(Exception):
    """A business rule broken by one field of the request."""

    def __init__(self, field: str, message: str):
        self.field = field
        self.message = message


class NotFound(HTTPException):
    def __init__(self, message: str):
        super().__init__(status_code=404, detail=message)


class Blocked(HTTPException):
    """The record cannot be deleted, because of what depends on it."""

    def __init__(self, message: str):
        super().__init__(status_code=409, detail=message)


def _message(error: dict) -> str:
    kind = error.get("type", "")
    ctx = error.get("ctx") or {}
    if kind == "missing":
        return "Este campo es obligatorio"
    if kind == "string_too_short":
        return "Este campo es obligatorio"
    if kind == "string_too_long":
        return f"Máximo {ctx.get('max_length')} caracteres"
    if kind == "value_error":
        return str(ctx.get("error", error.get("msg", "Valor no válido")))
    if kind in ("int_parsing", "int_from_float", "int_type"):
        return "Debe ser un número entero"
    if kind == "greater_than_equal":
        return f"Debe ser mayor o igual que {ctx.get('ge')}"
    if kind == "less_than_equal":
        return f"Debe ser menor o igual que {ctx.get('le')}"
    if kind.startswith("date"):  # also covers datetime_*
        return "Fecha no válida"
    if kind in ("literal_error", "enum"):
        return "Valor no válido"
    if kind in ("bool_parsing", "bool_type"):
        return "Debe ser verdadero o falso"
    return "Valor no válido"


def _field(loc: tuple) -> str:
    parts = [str(p) for p in loc if p not in ("body", "query", "path")]
    return ".".join(parts) or "body"


def install(app: FastAPI) -> None:
    @app.exception_handler(RequestValidationError)
    async def validation_handler(_request: Request, exc: RequestValidationError):
        detail = [{"field": _field(tuple(e.get("loc", ()))), "message": _message(e)} for e in exc.errors()]
        return JSONResponse(status_code=422, content={"detail": detail})

    @app.exception_handler(FieldError)
    async def field_handler(_request: Request, exc: FieldError):
        return JSONResponse(
            status_code=422,
            content={"detail": [{"field": exc.field, "message": exc.message}]},
        )
