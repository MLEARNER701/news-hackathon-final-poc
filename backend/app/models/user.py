from pydantic import BaseModel
from typing import List, Optional, Dict
from enum import Enum


class AgeGroup(str, Enum):
    TEEN = "10대"
    TWENTIES = "20대"
    THIRTIES = "30대"
    FORTIES = "40대"
    FIFTIES = "50대"
    SIXTIES_PLUS = "60대 이상"


class DifficultyLevel(str, Enum):
    EASY = "easy"
    STANDARD = "standard"
    DETAILED = "detailed"


class UserProfile(BaseModel):
    id: str
    user_id: Optional[str] = None
    age_group: Optional[str] = None
    region: Optional[str] = None
    housing_type: Optional[str] = None
    income_level: Optional[str] = None
    employment_status: Optional[str] = None
    company_size: Optional[str] = None
    interests: List[str] = []
    investment_interests: List[str] = []
    preferred_difficulty: DifficultyLevel = DifficultyLevel.STANDARD
    created_at: Optional[str] = None
    updated_at: Optional[str] = None


class OnboardingRequest(BaseModel):
    age_group: str
    region: str
    interests: List[str]
    housing_type: Optional[str] = None
    employment_status: Optional[str] = None
    income_level: Optional[str] = None
    investment_interests: Optional[List[str]] = []


class ProfileUpdateRequest(BaseModel):
    age_group: Optional[str] = None
    region: Optional[str] = None
    housing_type: Optional[str] = None
    income_level: Optional[str] = None
    employment_status: Optional[str] = None
    company_size: Optional[str] = None
    interests: Optional[List[str]] = None
    investment_interests: Optional[List[str]] = None
    preferred_difficulty: Optional[DifficultyLevel] = None


class ProfileResponse(BaseModel):
    profile: UserProfile


class IndustryFeedItem(BaseModel):
    industry: str
    industry_kr: str
    signal: str
    headline: str


class ProfileSummary(BaseModel):
    age_group: Optional[str] = None
    region: Optional[str] = None
    interests: List[str] = []


class PersonalizedFeedResponse(BaseModel):
    news: List[dict]
    actions: List[dict]
    industries: List[IndustryFeedItem]
    profile_summary: ProfileSummary


class ActivityLogRequest(BaseModel):
    user_id: str
    activity_type: str
    target_type: str
    target_id: str
    metadata: Optional[Dict[str, str]] = None


class ActivityLogResponse(BaseModel):
    success: bool
    activity_id: str
