"""Deadline and D-day calculation utilities."""
from datetime import datetime, date
from typing import Optional, Tuple

from app.models.action import ActionStatus


def calculate_deadline_info(
    deadline_str: Optional[str],
) -> Tuple[Optional[int], str]:
    """Calculate D-day and status from a deadline date string.

    Args:
        deadline_str: Date string in YYYY-MM-DD format, or None.

    Returns:
        Tuple of (d_day, status).
        d_day is None if no deadline provided.
        status is one of ActionStatus values.
    """
    if not deadline_str:
        return None, ActionStatus.AVAILABLE

    try:
        deadline_date = datetime.strptime(deadline_str, "%Y-%m-%d").date()
    except ValueError:
        return None, ActionStatus.AVAILABLE

    d_day = (deadline_date - date.today()).days

    if d_day < 0:
        status = ActionStatus.EXPIRED
    elif d_day <= 30:
        status = ActionStatus.DEADLINE_SOON
    else:
        status = ActionStatus.AVAILABLE

    return d_day, status
