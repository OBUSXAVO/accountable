"""Request bodies, validated by Pydantic. Messages are in Spanish (see errors.py)."""

import re
from datetime import date, datetime
from typing import Annotated, Any, Literal

from pydantic import AfterValidator, BaseModel, ConfigDict, Field, field_validator

from backend.stages import INDUSTRIES

PROBABILITY_MESSAGE = "La probabilidad debe ser un número entero entre 0 y 100"
MAX_PRICE_CENTS = 1_000_000_000  # fits in a Postgres integer
MAX_LINES = 100
MAX_ID = 2_147_483_647  # the largest Postgres integer
CONTROL_RE = re.compile(r"[\x00-\x1f\x7f]")
PREFIX_RE = re.compile(r"[A-Za-z0-9-]{1,10}")
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
URL_RE = re.compile(r"^(https?://)?([\w-]+\.)+[a-z]{2,}(:\d+)?(/\S*)?$", re.IGNORECASE)

Stage = Literal["new", "qualified", "proposal", "negotiation", "won", "lost"]
ContactStatus = Literal["lead", "qualified", "customer"]
ActivityType = Literal["note", "call", "email"]


def _day_or_moment(value: Any) -> Any:
    """Keep "2026-12-18" as a date, so the service can tell a day from a timestamp."""
    value = _blank_to_none(value)
    if isinstance(value, str) and len(value) == 10:
        try:
            return date.fromisoformat(value)
        except ValueError:
            return value
    return value


def _blank_to_none(value: Any) -> Any:
    if isinstance(value, str):
        value = value.strip()
        return value or None
    return value


def _email(value: str | None) -> str | None:
    if value is not None and not EMAIL_RE.match(value):
        raise ValueError("Escribe un email válido, por ejemplo ana@empresa.com")
    return value


def _whole_number(value: Any, highest: int, message: str) -> int:
    # The type is compared exactly because True is an int too.
    if type(value) is not int or not 0 <= value <= highest:
        raise ValueError(message)
    return value


def _price(value: int) -> int:
    if not 0 <= value <= MAX_PRICE_CENTS:
        raise ValueError("El precio debe estar entre US$ 0,00 y US$ 10.000.000,00")
    return value


class Body(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="ignore")


class OrganizationIn(Body):
    name: str = Field(min_length=1, max_length=200)
    website: str | None = None
    industry: str | None = None
    notes: str | None = None

    @field_validator("website", "industry", "notes", mode="before")
    @classmethod
    def blank(cls, value: Any) -> Any:
        return _blank_to_none(value)

    @field_validator("website")
    @classmethod
    def valid_url(cls, value: str | None) -> str | None:
        if value is not None and not URL_RE.match(value):
            raise ValueError("Escribe una dirección web válida, por ejemplo https://empresa.com")
        return value

    @field_validator("industry")
    @classmethod
    def known_industry(cls, value: str | None) -> str | None:
        if value is not None and value not in INDUSTRIES:
            raise ValueError("Elige un sector de la lista")
        return value


class ContactIn(Body):
    first_name: str = Field(min_length=1, max_length=100)
    last_name: str | None = Field(default=None, max_length=100)
    email: str | None = None
    phone: str | None = Field(default=None, max_length=50)
    job_title: str | None = Field(default=None, max_length=150)
    organization_id: int | None = None
    status: ContactStatus = "lead"

    @field_validator("last_name", "email", "phone", "job_title", mode="before")
    @classmethod
    def blank(cls, value: Any) -> Any:
        return _blank_to_none(value)

    @field_validator("email")
    @classmethod
    def valid_email(cls, value: str | None) -> str | None:
        return _email(value)


def _probability(value: Any) -> int | None:
    if value is None or value == "":
        return None
    if isinstance(value, str):
        try:
            value = float(value.replace(",", "."))
        except ValueError:
            raise ValueError(PROBABILITY_MESSAGE) from None
    # bool is a subclass of int, but True is not a probability. Pydantic turns only
    # ValueError into a 422, so every rejection raises it. The range goes before
    # int(), which fails on infinity and NaN.
    is_number = isinstance(value, (int, float)) and not isinstance(value, bool)
    if not is_number or not 0 <= value <= 100 or value != int(value):
        raise ValueError(PROBABILITY_MESSAGE)
    return int(value)


class DealIn(Body):
    name: str = Field(min_length=1, max_length=200)
    organization_id: int
    contact_id: int
    stage: Stage = "new"
    value: int = Field(ge=0)
    probability: int | None = None
    close_date: date

    @field_validator("probability", mode="before")
    @classmethod
    def valid_probability(cls, value: Any) -> int | None:
        return _probability(value)


class DealMove(Body):
    stage: Stage
    before_id: int | None = None
    after_id: int | None = None


class ProductIn(Body):
    name: str = Field(min_length=1, max_length=200)
    description: str | None = None
    unit_price_cents: int = Field(strict=True)

    @field_validator("description", mode="before")
    @classmethod
    def blank(cls, value: Any) -> Any:
        return _blank_to_none(value)

    @field_validator("unit_price_cents")
    @classmethod
    def price_in_range(cls, value: int) -> int:
        return _price(value)


class LineIn(Body):
    """A line of a quote or an invoice."""

    product_id: int
    description: str = Field(min_length=1, max_length=500)
    quantity_hundredths: int = Field(strict=True)
    unit_price_cents: int = Field(strict=True)

    @field_validator("product_id")
    @classmethod
    def possible_product(cls, value: int) -> int:
        if not 1 <= value <= MAX_ID:
            raise ValueError("Elige un producto")
        return value

    @field_validator("description", mode="before")
    @classmethod
    def one_line(cls, value: Any) -> Any:
        """The form has a single line for it, and Postgres refuses the null character."""
        return " ".join(CONTROL_RE.sub(" ", value).split()) if isinstance(value, str) else value

    @field_validator("quantity_hundredths")
    @classmethod
    def quantity_in_range(cls, value: int) -> int:
        if not 1 <= value <= 9_999_999:
            raise ValueError("La cantidad debe estar entre 0,01 y 99.999,99")
        return value

    @field_validator("unit_price_cents")
    @classmethod
    def price_in_range(cls, value: int) -> int:
        return _price(value)


def _not_too_many(lines: list[LineIn]) -> list[LineIn]:
    if len(lines) > MAX_LINES:
        raise ValueError(f"Un documento tiene como máximo {MAX_LINES} líneas")
    return lines


Lines = Annotated[list[LineIn], AfterValidator(_not_too_many)]


class SettingsIn(Body):
    company_name: str = Field(min_length=1, max_length=200)
    address: str | None = Field(default=None, max_length=500)
    email: str | None = Field(default=None, max_length=200)
    phone: str | None = Field(default=None, max_length=50)
    tax_label: str | None = Field(default=None, max_length=50)
    tax_rate_thousandths: int
    payment_terms_days: int
    quote_prefix: str
    invoice_prefix: str

    @field_validator("address", "email", "phone", "tax_label", mode="before")
    @classmethod
    def blank(cls, value: Any) -> Any:
        return _blank_to_none(value)

    @field_validator("email")
    @classmethod
    def valid_email(cls, value: str | None) -> str | None:
        return _email(value)

    @field_validator("tax_rate_thousandths", mode="before")
    @classmethod
    def valid_rate(cls, value: Any) -> int:
        return _whole_number(value, 100_000, "La tasa debe estar entre 0 y 100 %, con hasta tres decimales")

    @field_validator("payment_terms_days", mode="before")
    @classmethod
    def valid_days(cls, value: Any) -> int:
        return _whole_number(value, 365, "Escribe un número entero de días, de 0 a 365")

    @field_validator("quote_prefix", "invoice_prefix")
    @classmethod
    def valid_prefix(cls, value: str) -> str:
        if not PREFIX_RE.fullmatch(value):
            raise ValueError("Usa de 1 a 10 letras sin acentos, cifras o guiones")
        return value


class ActivityIn(Body):
    type: ActivityType
    description: str = Field(min_length=1)
    contact_id: int | None = None
    deal_id: int | None = None
    occurred_at: datetime | date | None = None
    follow_up_date: date | None = None
    done: bool = False

    @field_validator("follow_up_date", mode="before")
    @classmethod
    def blank(cls, value: Any) -> Any:
        return _blank_to_none(value)

    @field_validator("occurred_at", mode="before")
    @classmethod
    def day_or_moment(cls, value: Any) -> Any:
        return _day_or_moment(value)


class ActivityUpdate(Body):
    """Partial update: only the fields that are sent change."""

    type: ActivityType | None = None
    description: str | None = Field(default=None, min_length=1)
    occurred_at: datetime | date | None = None
    follow_up_date: date | None = None
    done: bool | None = None

    @field_validator("follow_up_date", mode="before")
    @classmethod
    def blank(cls, value: Any) -> Any:
        return _blank_to_none(value)

    @field_validator("occurred_at", mode="before")
    @classmethod
    def day_or_moment(cls, value: Any) -> Any:
        return _day_or_moment(value)
