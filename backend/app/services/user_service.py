from typing import Dict, Optional, List
from datetime import datetime
import uuid

from app.models.user import UserProfile, OnboardingRequest
from app.data.sample_news import SAMPLE_USER_PROFILE, SAMPLE_NEWS, SAMPLE_ACTIONS, INDUSTRY_DATA


class UserService:
    def __init__(self) -> None:
        self.users: Dict[str, UserProfile] = {
            "user_001": UserProfile(**SAMPLE_USER_PROFILE)
        }
        self.activities: List[Dict] = []

    def create_profile(self, request: OnboardingRequest) -> UserProfile:
        """Create user profile from onboarding."""
        user_id = f"user_{uuid.uuid4().hex[:8]}"

        profile = UserProfile(
            id=user_id,
            user_id=user_id,
            age_group=request.age_group,
            region=request.region,
            housing_type=request.housing_type,
            income_level=request.income_level,
            employment_status=request.employment_status,
            interests=request.interests,
            investment_interests=request.investment_interests or [],
            preferred_difficulty="standard",
            created_at=datetime.now().isoformat(),
            updated_at=datetime.now().isoformat(),
        )

        self.users = {**self.users, user_id: profile}
        return profile

    def get_profile(self, user_id: str) -> Optional[UserProfile]:
        """Get user profile by ID."""
        return self.users.get(user_id)

    def update_profile(self, user_id: str, updates: Dict) -> Optional[UserProfile]:
        """Update user profile (immutable pattern)."""
        profile = self.users.get(user_id)
        if not profile:
            return None

        current = profile.model_dump()
        updated_profile = UserProfile(
            **{
                **current,
                **updates,
                "updated_at": datetime.now().isoformat(),
            }
        )

        self.users = {**self.users, user_id: updated_profile}
        return updated_profile

    def get_personalized_feed(self, user_id: str, limit: int = 20) -> Dict:
        """Get personalized feed for user."""
        profile = self.users.get(user_id)
        if not profile:
            profile = UserProfile(**SAMPLE_USER_PROFILE)

        relevant_news = _score_news(profile, SAMPLE_NEWS)
        matching_actions = _match_actions(profile, SAMPLE_ACTIONS)
        relevant_industries = _match_industries(profile, INDUSTRY_DATA)

        return {
            "news": relevant_news[:limit],
            "actions": matching_actions[:3],
            "industries": relevant_industries,
            "profile_summary": {
                "age_group": profile.age_group,
                "region": profile.region,
                "interests": list(profile.interests),
            },
        }

    def log_activity(
        self,
        user_id: str,
        activity_type: str,
        target_type: str,
        target_id: str,
        metadata: Optional[Dict] = None,
    ) -> Dict:
        """Log user activity (immutable append)."""
        activity = {
            "id": f"activity_{uuid.uuid4().hex[:8]}",
            "user_id": user_id,
            "activity_type": activity_type,
            "target_type": target_type,
            "target_id": target_id,
            "metadata": metadata or {},
            "created_at": datetime.now().isoformat(),
        }

        self.activities = [*self.activities, activity]
        return {"success": True, "activity_id": activity["id"]}


def _score_news(profile: UserProfile, news_list: List[Dict]) -> List[Dict]:
    """Score and sort news by relevance to user profile."""
    scored: List[Dict] = []

    for news in news_list:
        relevance_score = 0

        if news.get("category") in profile.interests:
            relevance_score += 2
        if news.get("industry") in profile.investment_interests:
            relevance_score += 2
        for interest in profile.interests:
            if interest.lower() in news["title"].lower():
                relevance_score += 1

        if relevance_score > 0:
            scored.append({**news, "relevance_score": relevance_score})

    return sorted(
        scored,
        key=lambda x: (x["relevance_score"], x["published_at"]),
        reverse=True,
    )


def _match_actions(profile: UserProfile, actions: List[Dict]) -> List[Dict]:
    """Find actions matching user's age group."""
    return [
        action
        for action in actions
        if profile.age_group in action.get("eligibility_criteria", {}).get("age_group", [])
    ]


def _match_industries(profile: UserProfile, industry_data: Dict) -> List[Dict]:
    """Find industries matching user's investment interests."""
    return [
        {
            "industry": key,
            "industry_kr": data["industry_kr"],
            "signal": data["signal"],
            "headline": data["headline"],
        }
        for key, data in industry_data.items()
        if key in profile.investment_interests
    ]
