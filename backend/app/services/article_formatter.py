"""Article formatting utilities extracted from ArticleService."""
from typing import Dict, List, Optional

from app.models.article import ArticleSection

# Content truncation limits by difficulty level
EASY_CONTENT_LIMIT = 200
STANDARD_CONTENT_LIMIT = 400
MAX_KEY_POINTS = 5
MAX_KEY_CHANGES = 3
MAX_ACTION_ITEMS = 3


def format_timeline(news_list: List[Dict], difficulty: str) -> str:
    """Format timeline content from a list of news items."""
    lines = [
        _format_timeline_entry(news)
        for news in news_list
    ]
    return "\n\n".join(lines)


def _format_timeline_entry(news: Dict) -> str:
    """Format a single timeline entry."""
    date = news["published_at"][:10]
    marker = "📌 [최신]" if news.get("is_latest_in_chain") else ""
    summary = news.get("summary") or news["title"]
    return f"**{date}** {marker}\n{summary}"


def format_content(content: str, difficulty: str) -> str:
    """Format content based on difficulty level."""
    if difficulty == "easy":
        return _truncate(content, EASY_CONTENT_LIMIT)
    if difficulty == "detailed":
        return content
    return _truncate(content, STANDARD_CONTENT_LIMIT)


def _truncate(text: str, limit: int) -> str:
    """Truncate text to a given limit, appending ellipsis if needed."""
    if len(text) > limit:
        return text[:limit] + "..."
    return text


def generate_key_points(news_list: List[Dict], difficulty: str) -> str:
    """Generate key points from news list."""
    points = [
        f"- {news.get('summary') or news['title']}"
        for news in news_list[:MAX_KEY_POINTS]
    ]
    return "\n".join(points)


def generate_sections(
    news_list: List[Dict],
    difficulty: str,
) -> List[ArticleSection]:
    """Generate article sections from a sorted news list."""
    sections: List[ArticleSection] = []

    if len(news_list) > 1:
        timeline_content = format_timeline(news_list, difficulty)
        sections = [
            *sections,
            ArticleSection(
                title="시간순 정리",
                content=timeline_content,
                source_news_ids=[n["id"] for n in news_list],
                timestamp_range=(
                    f"{news_list[0]['published_at'][:10]}"
                    f" ~ {news_list[-1]['published_at'][:10]}"
                ),
            ),
        ]

    latest = news_list[-1] if news_list else None
    if latest:
        sections = [
            *sections,
            ArticleSection(
                title="최신 현황",
                content=format_content(latest["content"], difficulty),
                source_news_ids=[latest["id"]],
                timestamp_range=latest["published_at"][:10],
            ),
        ]

    sections = [
        *sections,
        ArticleSection(
            title="핵심 포인트",
            content=generate_key_points(news_list, difficulty),
            source_news_ids=[n["id"] for n in news_list[:3]],
        ),
    ]

    return sections


def generate_title(news_list: List[Dict], query: Optional[str]) -> str:
    """Generate article title."""
    if not news_list:
        return "최신 뉴스 브리핑"
    latest = news_list[-1]
    topic = query or latest.get("keywords", ["뉴스"])[0]
    return f"{topic}, 흐름으로 보는 핵심 정리"


def generate_summary(news_list: List[Dict]) -> str:
    """Generate article summary."""
    if not news_list:
        return ""
    latest = news_list[-1]
    return latest.get("summary", latest["content"][:100])


def extract_key_changes(news_list: List[Dict]) -> List[str]:
    """Extract key changes from news timeline."""
    changes: List[str] = []

    if len(news_list) >= 2:
        first = news_list[0]
        last = news_list[-1]
        changes = [
            f"{first['published_at'][:10]} 대비 {last['published_at'][:10]} 변화 확인"
        ]

    for news in news_list:
        if news.get("is_latest_in_chain"):
            changes = [*changes, f"최신: {news['title'][:50]}"]
            break

    return changes[:MAX_KEY_CHANGES]


def generate_action_items(news_list: List[Dict]) -> List[str]:
    """Generate action items based on news."""
    items: List[str] = []

    for news in news_list:
        category = news.get("category", "")
        if category == "정책":
            items = [*items, "관련 정책 신청 자격 확인하기"]
        elif news.get("industry"):
            items = [*items, f"{news['industry']} 관련 투자 정보 확인하기"]

    return list(set(items))[:MAX_ACTION_ITEMS]
