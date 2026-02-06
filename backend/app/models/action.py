from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from enum import Enum


class ActionType(str, Enum):
    POLICY_APPLICATION = "정책 신청"
    INVESTMENT_INFO = "투자 정보"
    DOCUMENT_PREP = "서류 준비"
    SITE_REDIRECT = "사이트 이동"


class ActionStatus(str, Enum):
    AVAILABLE = "available"
    DEADLINE_SOON = "deadline_soon"
    EXPIRED = "expired"
    NOT_ELIGIBLE = "not_eligible"


class ChecklistItem(BaseModel):
    id: str
    title: str
    description: Optional[str] = None
    how_to_get: Optional[str] = None
    required: bool = True
    is_completed: bool = False


class Action(BaseModel):
    id: str
    title: str
    description: str
    action_type: str
    eligibility_criteria: Dict[str, Any] = {}
    benefit_amount: Optional[str] = None
    benefit_description: Optional[str] = None
    deadline: Optional[str] = None
    deadline_d_day: Optional[int] = None
    application_url: Optional[str] = None
    checklist: List[ChecklistItem] = []
    required_documents: List[str] = []
    match_score: Optional[float] = None
    match_reasons: List[str] = []
    related_news_ids: List[str] = []
    status: ActionStatus = ActionStatus.AVAILABLE


class ActionRecommendationResponse(BaseModel):
    recommendations: List[Action]
    total_potential_benefit: str


class EligibilityResult(BaseModel):
    is_eligible: bool
    criteria_met: List[str]
    criteria_not_met: List[str]


class ActionDetailResponse(BaseModel):
    action: Action
    eligibility: Optional[EligibilityResult] = None
    related_articles: List[str] = []


class ActionStartResponse(BaseModel):
    success: bool
    message: str


class ChecklistUpdateResponse(BaseModel):
    success: bool
    item_id: str
    is_completed: bool


class ChecklistUpdateRequest(BaseModel):
    user_id: str
    is_completed: bool


class StartActionRequest(BaseModel):
    user_id: str
