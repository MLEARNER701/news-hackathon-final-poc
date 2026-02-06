"""Centralized AI service using Google Gemini API."""
import asyncio
import json
import time
import logging
from typing import Dict, List, Optional

from app.config import settings

logger = logging.getLogger(__name__)

# Rate limiting for Gemini free tier (15 RPM for 2.0 Flash)
MAX_REQUESTS_PER_MINUTE = 15
REQUEST_INTERVAL_SECONDS = 60.0 / MAX_REQUESTS_PER_MINUTE


class GeminiService:
    """Wrapper around Google Generative AI SDK for news analysis."""

    def __init__(self) -> None:
        self._client = None
        self._last_request_time: float = 0.0
        self._configured = False
        self._configure()

    def _configure(self) -> None:
        """Configure the Gemini SDK if API key is available."""
        if not settings.GEMINI_API_KEY:
            logger.warning("GEMINI_API_KEY not set. AI service will return mock data.")
            return

        try:
            from google import genai
            self._client = genai.Client(api_key=settings.GEMINI_API_KEY)
            self._configured = True
            logger.info("Gemini AI service configured with model: %s", settings.AI_MODEL_NAME)
        except Exception as e:
            logger.error("Failed to configure Gemini: %s", e)

    @property
    def is_available(self) -> bool:
        """Check if the Gemini API is configured and ready."""
        return self._configured and self._client is not None

    async def _rate_limited_generate(self, prompt: str) -> Optional[str]:
        """Generate content with rate limiting and error handling."""
        if not self.is_available:
            return None

        elapsed = time.monotonic() - self._last_request_time
        if elapsed < REQUEST_INTERVAL_SECONDS:
            await asyncio.sleep(REQUEST_INTERVAL_SECONDS - elapsed)

        try:
            self._last_request_time = time.monotonic()
            response = await asyncio.to_thread(
                self._client.models.generate_content,
                model=settings.AI_MODEL_NAME,
                contents=prompt,
            )
            return response.text
        except Exception as e:
            logger.error("Gemini API call failed: %s", e)
            return None

    async def analyze_news(self, news_items: List[Dict]) -> Dict:
        """Analyze news for sentiment, key topics, and impact."""
        if not news_items:
            return _mock_analysis()

        headlines = _format_headlines(news_items)
        prompt = (
            "다음 뉴스 목록을 분석해주세요. JSON 형식으로 응답해주세요.\n\n"
            f"뉴스 목록:\n{headlines}\n\n"
            "응답 형식:\n"
            '{"sentiment": "positive|negative|neutral", '
            '"key_topics": ["토픽1", "토픽2", "토픽3"], '
            '"impact_summary": "전체적인 영향 요약", '
            '"confidence": 0.0~1.0}'
        )

        result = await self._rate_limited_generate(prompt)
        if result is None:
            return _mock_analysis()

        return _parse_json_response(result, _mock_analysis())

    async def generate_article(
        self,
        news_cluster: List[Dict],
        style: str = "standard",
    ) -> str:
        """Generate an article from a news cluster."""
        if not news_cluster:
            return _mock_article(style)

        headlines = _format_headlines_with_content(news_cluster)
        style_instruction = _get_style_instruction(style)

        prompt = (
            f"{style_instruction}\n\n"
            f"다음 뉴스들을 바탕으로 종합 기사를 작성해주세요:\n\n"
            f"{headlines}\n\n"
            "요구사항:\n"
            "1. 시간순으로 흐름을 정리\n"
            "2. 핵심 변화와 영향을 설명\n"
            "3. 독자가 알아야 할 행동 포인트 제시\n"
            "4. 한국어로 작성"
        )

        result = await self._rate_limited_generate(prompt)
        if result is None:
            return _mock_article(style)

        return result

    async def match_actions(
        self,
        user_profile: Dict,
        news: List[Dict],
    ) -> List[Dict]:
        """Match relevant policy actions to user based on profile."""
        if not news:
            return _mock_actions()

        headlines = _format_headlines(news)
        profile_text = _format_profile(user_profile)

        prompt = (
            "사용자 프로필과 뉴스를 비교하여 관련 정책/행동을 매칭해주세요.\n"
            "JSON 배열로 응답해주세요.\n\n"
            f"사용자 프로필:\n{profile_text}\n\n"
            f"뉴스 목록:\n{headlines}\n\n"
            "응답 형식:\n"
            '[{"action": "행동 설명", "relevance": "high|medium|low", '
            '"reason": "매칭 이유", "deadline": "기한 (있는 경우)"}]'
        )

        result = await self._rate_limited_generate(prompt)
        if result is None:
            return _mock_actions()

        return _parse_json_response(result, _mock_actions())

    async def generate_investment_insight(
        self,
        industry: str,
        news: List[Dict],
    ) -> Dict:
        """Generate investment analysis for an industry based on news."""
        if not news:
            return _mock_investment_insight(industry)

        headlines = _format_headlines(news)

        prompt = (
            f"'{industry}' 산업에 대한 투자 인사이트를 생성해주세요.\n"
            "JSON 형식으로 응답해주세요.\n\n"
            f"관련 뉴스:\n{headlines}\n\n"
            "응답 형식:\n"
            '{"industry": "산업명", "outlook": "긍정적|부정적|중립", '
            '"summary": "투자 관점 요약", '
            '"key_factors": ["요인1", "요인2"], '
            '"risk_level": "high|medium|low"}'
        )

        result = await self._rate_limited_generate(prompt)
        if result is None:
            return _mock_investment_insight(industry)

        return _parse_json_response(result, _mock_investment_insight(industry))

    async def generate_personalized_insights(
        self,
        news_list: List[Dict],
        user_id: str,
    ) -> str:
        """Generate personalized insights for a specific user."""
        if not news_list:
            return _mock_personalized_insight()

        headlines = _format_headlines(news_list)

        prompt = (
            "다음 뉴스를 바탕으로 사용자에게 맞춤형 인사이트를 제공해주세요.\n"
            "2-3문장으로 간결하게 한국어로 작성해주세요.\n\n"
            f"뉴스 목록:\n{headlines}\n\n"
            "요구사항:\n"
            "- 실질적인 행동 제안 포함\n"
            "- 청년/직장인 관점에서 유용한 정보 강조"
        )

        result = await self._rate_limited_generate(prompt)
        if result is None:
            return _mock_personalized_insight()

        return result


# --- Helper functions (pure, stateless) ---

def _format_headlines(news_items: List[Dict]) -> str:
    """Format news items into a headline list string."""
    lines = [
        f"- [{item.get('published_at', '')[:10]}] {item.get('title', '')}"
        for item in news_items
    ]
    return "\n".join(lines)


def _format_headlines_with_content(news_items: List[Dict]) -> str:
    """Format news items with title, date, and content excerpt."""
    lines = []
    for item in news_items:
        date = item.get("published_at", "")[:10]
        title = item.get("title", "")
        content = item.get("content", "")[:300]
        lines.append(f"### [{date}] {title}\n{content}\n")
    return "\n".join(lines)


def _format_profile(profile: Dict) -> str:
    """Format user profile into readable text."""
    parts = [
        f"- 연령대: {profile.get('age_group', '미설정')}",
        f"- 관심 분야: {', '.join(profile.get('interests', ['일반']))}",
        f"- 직업: {profile.get('occupation', '미설정')}",
    ]
    return "\n".join(parts)


def _get_style_instruction(style: str) -> str:
    """Return writing style instruction based on difficulty level."""
    instructions = {
        "easy": "쉬운 말로 간결하게 작성해주세요. 전문 용어는 풀어서 설명해주세요.",
        "standard": "일반 독자가 이해할 수 있는 수준으로 작성해주세요.",
        "detailed": "전문적이고 상세하게 분석하여 작성해주세요. 데이터와 수치를 포함해주세요.",
    }
    return instructions.get(style, instructions["standard"])


def _parse_json_response(text: str, fallback: any) -> any:
    """Parse JSON from Gemini response text, returning fallback on failure."""
    cleaned = text.strip()
    if cleaned.startswith("```json"):
        cleaned = cleaned[7:]
    if cleaned.startswith("```"):
        cleaned = cleaned[3:]
    if cleaned.endswith("```"):
        cleaned = cleaned[:-3]
    cleaned = cleaned.strip()

    try:
        return json.loads(cleaned)
    except (json.JSONDecodeError, ValueError) as e:
        logger.warning("Failed to parse Gemini JSON response: %s", e)
        return fallback


# --- Mock data functions (used when API is unavailable) ---

def _mock_analysis() -> Dict:
    """Return mock analysis when Gemini is unavailable."""
    return {
        "sentiment": "neutral",
        "key_topics": ["경제", "정책", "시장"],
        "impact_summary": "AI 분석이 현재 사용 불가합니다. API 키를 설정해주세요.",
        "confidence": 0.0,
    }


def _mock_article(style: str) -> str:
    """Return mock article when Gemini is unavailable."""
    return (
        "AI 기사 생성이 현재 사용 불가합니다. "
        "GEMINI_API_KEY를 .env 파일에 설정해주세요."
    )


def _mock_actions() -> List[Dict]:
    """Return mock action matches when Gemini is unavailable."""
    return [
        {
            "action": "관련 정책 확인 필요",
            "relevance": "medium",
            "reason": "AI 매칭 서비스가 현재 사용 불가합니다.",
            "deadline": None,
        }
    ]


def _mock_investment_insight(industry: str) -> Dict:
    """Return mock investment insight when Gemini is unavailable."""
    return {
        "industry": industry,
        "outlook": "중립",
        "summary": "AI 분석이 현재 사용 불가합니다. API 키를 설정해주세요.",
        "key_factors": [],
        "risk_level": "medium",
    }


def _mock_personalized_insight() -> str:
    """Return mock personalized insight when Gemini is unavailable."""
    return "회원님의 관심사와 관련된 내용입니다. 청년 정책의 경우 자격 조건을 확인해보세요."
