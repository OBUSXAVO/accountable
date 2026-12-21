"""All the dashboard figures in one call."""

from datetime import date, timedelta
from typing import Any

from sqlalchemy import Connection, and_, select

from backend import config
from backend.db import activities, deals
from backend.services import activities as activity_service
from backend.stages import CLOSED_STAGES, FUNNEL_STAGES, OPEN_STAGES, STAGES

MONTHS = 12
RECENT = 10


def month_start(day: date) -> date:
    return day.replace(day=1)


def add_months(day: date, months: int) -> date:
    index = day.year * 12 + day.month - 1 + months
    return date(index // 12, index % 12 + 1, 1)


def month_starts(today: date) -> list[date]:
    """The first day of each of the last 12 months, oldest first, ending with this month."""
    current = month_start(today)
    return [add_months(current, -offset) for offset in range(MONTHS - 1, -1, -1)]


def _funnel(conn: Connection, since: date) -> list[dict[str, Any]]:
    """Value that reaches each stage, for deals created in the window.

    A deal reaches a stage if it is in it or further along, or if its history
    shows it went through it. A lost deal counts up to the furthest stage it reached.
    """
    created = list(conn.execute(select(deals).where(deals.c.created_at >= since)).mappings())
    furthest: dict[int, int] = {}
    for deal in created:
        furthest[deal["id"]] = FUNNEL_STAGES.index(deal["stage"]) if deal["stage"] != "lost" else 0
    if created:
        history = conn.execute(
            select(activities.c.deal_id, activities.c.from_stage, activities.c.to_stage).where(
                activities.c.type == "stage_change", activities.c.deal_id.in_(list(furthest))
            )
        )
        for deal_id, from_stage, to_stage in history:
            for stage in (from_stage, to_stage):
                if stage in FUNNEL_STAGES:
                    furthest[deal_id] = max(furthest[deal_id], FUNNEL_STAGES.index(stage))

    funnel = []
    for index, stage in enumerate(FUNNEL_STAGES):
        reached = [d for d in created if furthest[d["id"]] >= index]
        funnel.append({"stage": stage, "count": len(reached), "value": sum(d["value"] for d in reached)})
    return funnel


def _followups(conn: Connection, today: date) -> list[dict[str, Any]]:
    horizon = today + timedelta(days=activity_service.UPCOMING_DAYS)
    query = (
        activity_service._query()
        .where(
            and_(
                activities.c.follow_up_date.is_not(None),
                activities.c.done.is_(False),
                activities.c.follow_up_date <= horizon,
            )
        )
        .order_by(activities.c.follow_up_date, activities.c.id)
    )
    return [activity_service.decorate(dict(r), today) for r in conn.execute(query).mappings()]


def summary(conn: Connection) -> dict[str, Any]:
    today = config.today()
    starts = month_starts(today)
    window_start = starts[0]
    this_month = starts[-1]
    month_end = add_months(this_month, 1) - timedelta(days=1)

    all_deals = [dict(r) for r in conn.execute(select(deals)).mappings()]
    open_deals = [d for d in all_deals if d["stage"] in OPEN_STAGES]
    closed = [d for d in all_deals if d["stage"] in CLOSED_STAGES and window_start <= d["close_date"] <= month_end]

    months: list[dict[str, Any]] = []
    for start in starts:
        in_month = [d for d in closed if month_start(d["close_date"]) == start]
        won = [d for d in in_month if d["stage"] == "won"]
        months.append(
            {
                "month": start,
                "won_value": sum(d["value"] for d in won),
                "won_count": len(won),
                "lost_count": len(in_month) - len(won),
            }
        )

    won_12 = sum(m["won_count"] for m in months)
    lost_12 = sum(m["lost_count"] for m in months)
    followups = _followups(conn, today)
    recent_query = activity_service.newest_first(activity_service._query()).limit(RECENT)

    return {
        "today": today,
        "open_count": len(open_deals),
        "open_value": sum(d["value"] for d in open_deals),
        "open_expected": sum(d["value"] * d["probability"] / 100 for d in open_deals),
        "won_this_month": months[-1]["won_value"],
        "won_this_month_count": months[-1]["won_count"],
        "win_rate": round(won_12 / (won_12 + lost_12) * 100) if won_12 + lost_12 else None,
        "overdue_followups": sum(1 for f in followups if f["follow_up_status"] == "overdue"),
        "late_deals": sum(1 for d in open_deals if d["close_date"] < today),
        "negotiation_closing_this_month": sum(
            1 for d in open_deals if d["stage"] == "negotiation" and today <= d["close_date"] <= month_end
        ),
        "months": months,
        "funnel": _funnel(conn, window_start),
        "followups": followups,
        "recent_activity": [activity_service.decorate(dict(r), today) for r in conn.execute(recent_query).mappings()],
        "stages": STAGES,
    }
