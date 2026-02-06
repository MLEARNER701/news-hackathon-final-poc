"""Shared search and filter utilities for news data."""
from typing import Dict, List, Optional


def matches_query(news: Dict, query_lower: str) -> bool:
    """Check if a news item matches a search query by title, content, or keywords."""
    title_match = query_lower in news["title"].lower()
    content_match = query_lower in news["content"].lower()
    keyword_match = any(
        query_lower in kw.lower() for kw in news.get("keywords", [])
    )
    return title_match or content_match or keyword_match


def filter_news_by_query(
    news_data: List[Dict],
    query: str,
    category: Optional[str] = None,
    industry: Optional[str] = None,
) -> List[Dict]:
    """Filter news items by query, category, and industry."""
    query_lower = query.lower()
    return [
        news for news in news_data
        if matches_query(news, query_lower)
        and (category is None or news.get("category") == category)
        and (industry is None or news.get("industry") == industry)
    ]


def find_news_by_cluster(
    news_data: List[Dict],
    cluster_id: str,
) -> List[Dict]:
    """Find news items belonging to a cluster."""
    return [
        n for n in news_data
        if cluster_id in (n.get("topic_chain_id", ""), n.get("id", ""))
    ]


def sorted_by_date(
    news_list: List[Dict],
    reverse: bool = False,
) -> List[Dict]:
    """Return news sorted by published_at without mutating the original list."""
    return sorted(news_list, key=lambda x: x["published_at"], reverse=reverse)


def group_by_chain_id(news_list: List[Dict]) -> Dict[str, List[Dict]]:
    """Group news items by topic_chain_id."""
    chain_groups: Dict[str, List[Dict]] = {}
    for news in news_list:
        chain_id = news.get("topic_chain_id", news["id"])
        if chain_id not in chain_groups:
            chain_groups[chain_id] = []
        chain_groups[chain_id] = [*chain_groups[chain_id], news]
    return chain_groups


def extract_date_range(news_list: List[Dict]) -> str:
    """Extract a date range string from a list of news items."""
    dates = [n["published_at"][:10] for n in news_list]
    if len(dates) > 1:
        return f"{min(dates)} ~ {max(dates)}"
    return dates[0] if dates else ""
