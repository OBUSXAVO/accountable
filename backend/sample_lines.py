"""Lines for the sample quotes and invoices, made of sample products, that add up to the value of a deal.

They draw nothing from the seed's random generator, so they cannot change the other sample data.
"""

from collections.abc import Mapping, Sequence
from typing import Any

from backend.schemas import LineIn


def _line(product: Mapping[str, Any], quantity: int, price: int) -> LineIn:
    return LineIn(
        product_id=product["id"],
        description=product["name"],
        quantity_hundredths=quantity * 100,
        unit_price_cents=price,
    )


def lines_for(value: int, products: Sequence[Mapping[str, Any]], variant: int) -> list[LineIn]:
    """From two to five lines that add up to `value` dollars. Each variant picks other products."""
    left = value * 100
    unused = sorted((p for p in products if p["active"]), key=lambda p: (-p["unit_price_cents"], p["name"]))
    lines = []
    for more in range(2 + variant % 4, 1, -1):
        # Never more than half of what is left, so there is always something for the last line.
        affordable = [p for p in unused if p["unit_price_cents"] <= left // 2]
        if not affordable:
            break
        product = affordable[variant % min(3, len(affordable))]
        price = product["unit_price_cents"]
        quantity = max(1, left // (price * more))
        lines.append(_line(product, quantity, price))
        unused.remove(product)
        left -= quantity * price
    # The last one takes the rest: the product with the closest price, at an adjusted price.
    closest = min(unused, key=lambda p: abs(p["unit_price_cents"] - left))
    return [*lines, _line(closest, 1, left)]
