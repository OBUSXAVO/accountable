"""A quote or an invoice as a PDF, and as the preview that looks just like it: both come from one template."""

import json
import re
from collections.abc import Mapping
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Literal

import typst
from fastapi import Response

from backend.services.lines import totals

BACKEND = Path(__file__).resolve().parent.parent
TEMPLATE = BACKEND / "templates" / "document.typ"
# Only the brand's fonts and the ones inside Typst, so a document looks the same on every machine.
FONTS = typst.Fonts(include_system_fonts=False, font_paths=[BACKEND / "fonts"])
# Longer words than these may be cut. The description has the narrowest column.
LONGEST_WORD = 40
LONGEST_IN_LINE = 20


@dataclass(frozen=True)
class View:
    """What the page shows. Quotes and invoices only differ in these values."""

    title: str
    number: str | None
    stamp: str | None
    facts: list[tuple[str, str]]
    company: Mapping[str, Any]
    recipient_label: str
    recipient: list[str]
    lines: list[dict[str, Any]]
    tax_label: str | None
    tax_rate_thousandths: int


def _decimal(value: int, digits: int) -> str:
    """150 with two digits is "1,5": without the zeros at the end."""
    whole, rest = divmod(value, 10**digits)
    decimals = f"{rest:0{digits}d}".rstrip("0")
    thousands = f"{whole:,}".replace(",", ".")
    return f"{thousands},{decimals}" if decimals else thousands


def _money(cents: int) -> str:
    return f"US$ {cents // 100:,}".replace(",", ".") + f",{cents % 100:02d}"


def _breakable(text: str, longest: int = LONGEST_WORD) -> str:
    """Let a very long word go on in the next line, with an invisible space, instead of leaving the page."""
    return re.sub(rf"\S{{{longest + 1},}}", lambda word: "\u200b".join(re.findall(r".{1,10}", word[0])), text)


def _data(view: View) -> dict[str, str]:
    amounts = totals(view.lines, view.tax_rate_thousandths)
    company = view.company
    details = [*(company["address"] or "").splitlines(), company["email"], company["phone"]]
    document = {
        "title": view.title,
        "number": view.number,
        "stamp": view.stamp,
        "facts": view.facts,
        "company": {
            "name": company["company_name"] and _breakable(company["company_name"]),
            "details": [_breakable(detail) for detail in details if detail],
        },
        "recipient_label": view.recipient_label,
        "recipient": [_breakable(text) for text in view.recipient],
        "lines": [
            {
                "description": _breakable(line["description"], LONGEST_IN_LINE),
                "quantity": _decimal(line["quantity_hundredths"], 2),
                "price": _money(line["unit_price_cents"]),
                "amount": _money(line["amount_cents"]),
            }
            for line in view.lines
        ],
        "subtotal": _money(amounts["subtotal_cents"]),
        "tax": f"{view.tax_label or 'Impuesto'} ({_decimal(view.tax_rate_thousandths, 3)} %)",
        "tax_amount": _money(amounts["tax_cents"]),
        "total": _money(amounts["total_cents"]),
    }
    return {"document": json.dumps(document)}


def _compile(view: View, kind: Literal["pdf", "svg"]) -> list[bytes]:
    made = typst.compile(TEMPLATE, format=kind, font_paths=FONTS, sys_inputs=_data(view))
    # One page comes on its own, and more than one in a list.
    return made if isinstance(made, list) else [made]


def pdf(view: View) -> bytes:
    return _compile(view, "pdf")[0]


def preview(view: View) -> dict[str, Any]:
    """Each page as an SVG image, and the amounts for the form next to it."""
    return {
        "pages": [page.decode() for page in _compile(view, "svg")],
        "lines": [line["amount_cents"] for line in view.lines],
        **totals(view.lines, view.tax_rate_thousandths),
    }


def pdf_response(view: View, name: str) -> Response:
    safe = re.sub(r"[^A-Za-z0-9-]", "", name)
    headers = {"Content-Disposition": f'attachment; filename="{safe}.pdf"'}
    return Response(pdf(view), media_type="application/pdf", headers=headers)
