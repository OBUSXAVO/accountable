"""Who is making the request, from the Supabase Auth token and never from anything else in it."""

from dataclasses import dataclass
from functools import cache
from typing import Annotated

import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from backend import config

# Clocks are never exactly in step: a token issued a moment "in the future" is still good.
LEEWAY_SECONDS = 30


@dataclass(frozen=True)
class User:
    id: str
    email: str
    name: str


@cache
def _signing_keys(url: str) -> jwt.PyJWKClient:
    """Supabase's public keys, kept in memory and fetched again when a new one appears."""
    return jwt.PyJWKClient(url, timeout=10)


def verify(token: str) -> User:
    issuer = f"{config.supabase_url()}/auth/v1"
    try:
        key = _signing_keys(f"{issuer}/.well-known/jwks.json").get_signing_key_from_jwt(token)
        claims = jwt.decode(
            token,
            key,
            algorithms=["ES256"],
            audience="authenticated",
            issuer=issuer,
            leeway=LEEWAY_SECONDS,
            options={"require": ["exp", "sub", "email"]},
        )
    except jwt.PyJWKClientConnectionError as error:
        raise HTTPException(503, "No se pudo comprobar tu sesión. Inténtalo de nuevo en un momento.") from error
    except jwt.PyJWTError as error:
        raise HTTPException(401, "Tu sesión no es válida o ha caducado. Inicia sesión de nuevo.") from error
    name = (claims.get("user_metadata") or {}).get("full_name")
    return User(id=claims["sub"], email=claims["email"], name=name or claims["email"])


def current_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(HTTPBearer(auto_error=False))],
) -> User:
    if credentials is None:
        raise HTTPException(401, "Inicia sesión para continuar.")
    return verify(credentials.credentials)
