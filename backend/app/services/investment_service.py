from typing import List, Optional, Dict

from app.models.investment import IndustrySummary, IndustryDetail, ETFInfo
from app.data.sample_news import INDUSTRY_DATA, SAMPLE_NEWS


def _build_etf(etf_data: Dict, signal: str) -> ETFInfo:
    """Build an ETFInfo model from raw data dict."""
    return ETFInfo(
        name=etf_data["name"],
        ticker=etf_data["ticker"],
        signal=signal,
        return_1m=etf_data.get("return_1m"),
        top_holdings=etf_data.get("top_holdings", []),
        info_url=f"https://finance.naver.com/item/main.naver?code={etf_data['ticker']}",
    )


def _build_news_timeline(industry_news: List[Dict]) -> List[Dict]:
    """Group news by date into a sorted timeline."""
    news_by_date: Dict[str, List[Dict]] = {}
    for news in industry_news:
        news_date = news["published_at"][:10]
        existing = news_by_date.get(news_date, [])
        news_by_date = {**news_by_date, news_date: [*existing, news]}

    return [
        {"date": d, "news": items}
        for d, items in sorted(news_by_date.items())
    ]


class InvestmentService:
    def __init__(self) -> None:
        self.industry_data: Dict = INDUSTRY_DATA
        self.news_data: List[Dict] = SAMPLE_NEWS

    def get_industry_overview(self) -> Dict:
        """Get all industries overview."""
        summaries = [
            IndustrySummary(
                industry=data["industry"],
                industry_kr=data["industry_kr"],
                signal=data["signal"],
                signal_reason=data["signal_reason"],
                news_count=data["news_count"],
                trend=data["trend"],
                headline=data["headline"],
            )
            for data in self.industry_data.values()
        ]

        sorted_summaries = sorted(
            summaries, key=lambda s: s.news_count, reverse=True
        )

        return {
            "industries": sorted_summaries,
            "updated_at": "2025-01-18T12:00:00Z",
        }

    def get_industry_detail(self, industry: str) -> Optional[IndustryDetail]:
        """Get detailed industry analysis."""
        data = self.industry_data.get(industry)
        if not data:
            return None

        industry_news = [
            n for n in self.news_data if n.get("industry") == industry
        ]

        timeline = _build_news_timeline(industry_news)

        etfs = [
            _build_etf(etf_data, data["signal"])
            for etf_data in data.get("etfs", [])
        ]

        return IndustryDetail(
            industry=data["industry"],
            industry_kr=data["industry_kr"],
            signal=data["signal"],
            ai_summary=data["ai_summary"],
            key_points=data["key_points"],
            news_timeline=timeline,
            related_etfs=etfs,
            sentiment_stats=data["sentiment_stats"],
        )

    def get_industry_etfs(self, industry: str) -> List[ETFInfo]:
        """Get ETFs for specific industry."""
        data = self.industry_data.get(industry)
        if not data:
            return []

        return [
            _build_etf(etf_data, data["signal"])
            for etf_data in data.get("etfs", [])
        ]
