"""Korean won amount parsing utility."""
import re
from typing import Optional


def parse_korean_amount(amount_str: Optional[str]) -> int:
    """Parse a Korean-formatted amount string into an integer won value.

    Supports patterns like:
        "240만원" -> 2_400_000
        "5,000만원" -> 50_000_000
        "300만원" -> 3_000_000
        "680만원" -> 6_800_000
        "50만원" -> 500_000
        "1억원" -> 100_000_000
        "1억 5천만원" -> 150_000_000

    Args:
        amount_str: Korean amount string, or None.

    Returns:
        Parsed integer value in won, or 0 if unparseable.
    """
    if not amount_str:
        return 0

    total = 0

    # Extract 억 (100 million)
    eok_match = re.search(r"(\d[\d,]*)\s*억", amount_str)
    if eok_match:
        eok_value = int(eok_match.group(1).replace(",", ""))
        total += eok_value * 100_000_000

    # Extract 천만 (10 million)
    cheonman_match = re.search(r"(\d[\d,]*)\s*천만", amount_str)
    if cheonman_match:
        cheonman_value = int(cheonman_match.group(1).replace(",", ""))
        total += cheonman_value * 10_000_000

    # Extract 만 (10 thousand) - but not if preceded by 천 (already captured as 천만)
    man_match = re.search(r"(?<!천)(\d[\d,]*)\s*만", amount_str)
    if man_match:
        man_value = int(man_match.group(1).replace(",", ""))
        total += man_value * 10_000

    return total


def format_korean_amount(amount: int) -> str:
    """Format a won amount into Korean-readable string.

    Args:
        amount: Integer amount in won.

    Returns:
        Formatted string like "약 5천만원 이상" or "약 240만원".
    """
    if amount >= 100_000_000:
        return f"약 {amount // 100_000_000}억원 이상"
    elif amount >= 10_000_000:
        return f"약 {amount // 10_000_000}천만원 이상"
    elif amount >= 10_000:
        return f"약 {amount // 10_000}만원"
    else:
        return "산정 중"
