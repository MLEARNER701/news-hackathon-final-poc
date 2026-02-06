"""RSS feed parser for MK (매일경제) news feeds."""
import hashlib
import time
from datetime import datetime, timezone, timedelta
from typing import Dict, List, Optional, Tuple

import feedparser
import httpx

RSS_FEEDS: Dict[str, str] = {
    "헤드라인": "https://www.mk.co.kr/rss/30000001/",
    "경제": "https://www.mk.co.kr/rss/30100041/",
    "정치": "https://www.mk.co.kr/rss/30200030/",
    "사회": "https://www.mk.co.kr/rss/30300018/",
    "기업경영": "https://www.mk.co.kr/rss/50000001/",
    "증권": "https://www.mk.co.kr/rss/50100032/",
    "부동산": "https://www.mk.co.kr/rss/50200011/",
}

CATEGORY_TO_INDUSTRY: Dict[str, Optional[str]] = {
    "헤드라인": None,
    "경제": None,
    "정치": None,
    "사회": None,
    "기업경영": "business",
    "증권": "securities",
    "부동산": "construction",
}

CACHE_TTL_SECONDS = 600  # 10 minutes

_cache: Dict[str, Tuple[float, List[Dict]]] = {}


def _generate_id(link: str) -> str:
    """Generate a stable, unique ID from the article link."""
    return hashlib.md5(link.encode("utf-8")).hexdigest()[:12]


def _parse_pub_date(pub_date_str: str) -> str:
    """Parse RSS pubDate string into ISO 8601 format."""
    try:
        from email.utils import parsedate_to_datetime
        dt = parsedate_to_datetime(pub_date_str)
        return dt.isoformat()
    except Exception:
        pass
    try:
        dt = datetime.strptime(pub_date_str[:25], "%a, %d %b %Y %H:%M:%S")
        kst = timezone(timedelta(hours=9))
        return dt.replace(tzinfo=kst).isoformat()
    except Exception:
        pass
    return datetime.now(timezone(timedelta(hours=9))).isoformat()


def _extract_image_url(entry: Dict) -> Optional[str]:
    """Extract image URL from media:content or enclosure."""
    media_content = entry.get("media_content", [])
    if media_content and len(media_content) > 0:
        return media_content[0].get("url")

    enclosures = entry.get("enclosures", [])
    if enclosures and len(enclosures) > 0:
        return enclosures[0].get("href")

    return None


def _extract_keywords(title: str, description: str) -> List[str]:
    """Extract simple keywords from title and description."""
    combined = f"{title} {description}"
    keyword_markers = [
        "반도체", "D램", "HBM", "AI", "배터리", "이차전지", "전기차",
        "부동산", "아파트", "재건축", "청년", "월세", "지원금",
        "금리", "환율", "코스피", "코스닥", "삼성전자", "SK하이닉스",
        "현대차", "LG에너지솔루션", "바이오", "신약", "FDA",
        "정책", "보조금", "투자", "증권", "ETF",
    ]
    return [kw for kw in keyword_markers if kw in combined]


def _generate_chain_id(title: str, category: str) -> str:
    """Generate a simple chain_id by hashing category + first meaningful words."""
    words = title[:20].strip()
    raw = f"{category}_{words}"
    return f"chain_{hashlib.md5(raw.encode('utf-8')).hexdigest()[:8]}"


def _entry_to_news_dict(entry: Dict, feed_category: str) -> Dict:
    """Convert a single feedparser entry to our News dict format."""
    link = entry.get("link", "")
    title = entry.get("title", "")
    description = entry.get("summary", entry.get("description", ""))
    pub_date = entry.get("published", "")
    author = entry.get("author", "매일경제")
    article_no = entry.get("no", "")

    news_id = article_no if article_no else _generate_id(link)
    image_url = _extract_image_url(entry)
    keywords = _extract_keywords(title, description)
    chain_id = _generate_chain_id(title, feed_category)
    industry = CATEGORY_TO_INDUSTRY.get(feed_category)

    return {
        "id": f"rss_{news_id}",
        "title": title,
        "content": description,
        "summary": None,
        "published_at": _parse_pub_date(pub_date),
        "source": author if author else "매일경제",
        "category": feed_category,
        "sub_category": None,
        "keywords": keywords,
        "url": link,
        "industry": industry,
        "entities": [],
        "topic_chain_id": chain_id,
        "is_latest_in_chain": True,
        "sentiment": None,
        "image_url": image_url,
    }


async def fetch_feed(category: str) -> List[Dict]:
    """Fetch and parse a single RSS feed by category name."""
    url = RSS_FEEDS.get(category)
    if not url:
        return []

    cache_key = category
    now = time.time()
    cached = _cache.get(cache_key)
    if cached:
        cached_time, cached_data = cached
        if now - cached_time < CACHE_TTL_SECONDS:
            return list(cached_data)

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(url)
            response.raise_for_status()
    except (httpx.HTTPError, httpx.TimeoutException) as exc:
        if cached:
            return list(cached[1])
        raise RuntimeError(f"Failed to fetch RSS feed for {category}: {exc}") from exc

    feed = feedparser.parse(response.text)
    if feed.bozo and not feed.entries:
        if cached:
            return list(cached[1])
        raise RuntimeError(f"Malformed RSS feed for {category}")

    articles = [_entry_to_news_dict(entry, category) for entry in feed.entries]

    _cache[cache_key] = (now, list(articles))
    return articles


async def fetch_all_feeds() -> List[Dict]:
    """Fetch all configured RSS feeds and return merged, deduplicated articles."""
    all_articles: List[Dict] = []
    errors: List[str] = []

    for category in RSS_FEEDS:
        try:
            articles = await fetch_feed(category)
            all_articles = [*all_articles, *articles]
        except RuntimeError as exc:
            errors.append(str(exc))

    seen_ids: set = set()
    unique: List[Dict] = []
    for article in all_articles:
        if article["id"] not in seen_ids:
            seen_ids.add(article["id"])
            unique = [*unique, article]

    sorted_articles = sorted(
        unique, key=lambda x: x["published_at"], reverse=True
    )
    return sorted_articles


async def fetch_feeds_by_categories(categories: List[str]) -> List[Dict]:
    """Fetch RSS feeds for specific categories."""
    all_articles: List[Dict] = []

    for category in categories:
        try:
            articles = await fetch_feed(category)
            all_articles = [*all_articles, *articles]
        except RuntimeError:
            continue

    seen_ids: set = set()
    unique: List[Dict] = []
    for article in all_articles:
        if article["id"] not in seen_ids:
            seen_ids.add(article["id"])
            unique = [*unique, article]

    return sorted(unique, key=lambda x: x["published_at"], reverse=True)


def get_available_categories() -> List[Dict[str, str]]:
    """Return list of available RSS feed categories."""
    return [
        {"key": key, "name": key, "url": url}
        for key, url in RSS_FEEDS.items()
    ]


def clear_cache() -> None:
    """Clear the RSS feed cache."""
    _cache.clear()
