from typing import Dict, List, Optional, Tuple
from datetime import datetime

from app.models.action import Action, ChecklistItem, ActionStatus
from app.data.sample_news import SAMPLE_ACTIONS, SAMPLE_USER_PROFILE
from app.services.deadline_utils import calculate_deadline_info
from app.services.amount_parser import parse_korean_amount, format_korean_amount


DOCUMENT_GUIDES: Dict[str, str] = {
    "주민등록등본": "정부24(gov.kr)에서 무료 발급 가능",
    "소득확인서류": "국세청 홈택스에서 발급",
    "임대차계약서 사본": "현재 거주 중인 집의 계약서 사본 준비",
    "통장 사본": "지원금 수령용 본인 명의 계좌",
    "신분증": "주민등록증 또는 운전면허증",
    "재직증명서": "회사 인사팀에 요청",
    "구직등록증": "워크넷(work.go.kr)에서 발급",
    "소득증빙서류": "홈택스에서 소득금액증명원 발급",
    "차량 계약서": "차량 구매 계약서 사본",
}


def _match_criteria(
    criteria: Dict, user_profile: Dict,
) -> Tuple[List[str], List[str]]:
    """Match user profile against criteria. Returns (met, not_met) lists."""
    met: List[str] = []
    not_met: List[str] = []

    for key, allowed_values in criteria.items():
        user_value = user_profile.get(key)
        if user_value and user_value in allowed_values:
            met.append(f"{key}: {user_value}")
        elif user_value:
            not_met.append(f"{key}: {user_value}")

    return met, not_met


def _build_action(
    action_data: Dict,
    *,
    match_score: Optional[float] = None,
    match_reasons: Optional[List[str]] = None,
    checklist: Optional[List[ChecklistItem]] = None,
) -> Action:
    """Build an Action model from raw data dict."""
    d_day, status = calculate_deadline_info(action_data.get("deadline"))

    return Action(
        id=action_data["id"],
        title=action_data["title"],
        description=action_data["description"],
        action_type=action_data["action_type"],
        eligibility_criteria=action_data.get("eligibility_criteria", {}),
        benefit_amount=action_data.get("benefit_amount"),
        benefit_description=action_data.get("benefit_description"),
        deadline=action_data.get("deadline"),
        deadline_d_day=d_day,
        application_url=action_data.get("application_url"),
        checklist=checklist or [],
        required_documents=action_data.get("required_documents", []),
        match_score=match_score,
        match_reasons=match_reasons or [],
        related_news_ids=action_data.get("related_news_ids", []),
        status=status,
    )


class ActionService:
    def __init__(self) -> None:
        self.actions_data: List[Dict] = SAMPLE_ACTIONS
        self.user_actions: Dict[str, Dict] = {}

    def get_recommendations(self, user_id: str) -> Dict:
        """Get personalized action recommendations."""
        user_profile = {**SAMPLE_USER_PROFILE}

        matched_actions: List[Action] = []
        for action_data in self.actions_data:
            met, _ = _match_criteria(
                action_data.get("eligibility_criteria", {}),
                user_profile,
            )
            criteria_count = len(action_data.get("eligibility_criteria", {})) or 1
            score = len(met) / criteria_count

            if score > 0:
                reasons = [f"{m} 조건 충족" for m in met]
                action = _build_action(
                    action_data, match_score=score, match_reasons=reasons
                )
                matched_actions.append(action)

        sorted_actions = sorted(
            matched_actions, key=lambda a: a.match_score or 0, reverse=True
        )

        total_benefit = self._calculate_total_benefit(sorted_actions)

        return {
            "recommendations": sorted_actions,
            "total_potential_benefit": total_benefit,
        }

    def get_action_detail(
        self, action_id: str, user_id: Optional[str] = None
    ) -> Optional[Dict]:
        """Get action detail with checklist."""
        action_data = next(
            (a for a in self.actions_data if a["id"] == action_id), None
        )
        if not action_data:
            return None

        user_profile = SAMPLE_USER_PROFILE if user_id else None

        checklist = self._generate_checklist(action_data)

        if user_id and user_id in self.user_actions:
            user_progress = self.user_actions[user_id].get(action_id, {})
            checklist = [
                ChecklistItem(
                    **{
                        **item.model_dump(),
                        "is_completed": user_progress.get(item.id, False),
                    }
                )
                for item in checklist
            ]

        eligibility = None
        if user_profile:
            met, not_met = _match_criteria(
                action_data.get("eligibility_criteria", {}), user_profile
            )
            eligibility = {
                "is_eligible": len(not_met) == 0,
                "criteria_met": [f"{m} \u2713" for m in met],
                "criteria_not_met": [f"{m} \u2717" for m in not_met],
            }

        action = _build_action(action_data, checklist=checklist)

        return {
            "action": action,
            "eligibility": eligibility,
            "related_articles": [],
        }

    def start_action(self, action_id: str, user_id: str) -> Dict:
        """Start tracking action progress (immutable update)."""
        existing = self.user_actions.get(user_id, {})
        self.user_actions = {
            **self.user_actions,
            user_id: {
                **existing,
                action_id: {
                    "started_at": datetime.now().isoformat(),
                    "status": "in_progress",
                },
            },
        }
        return {"success": True, "message": "Action tracking started"}

    def update_checklist(
        self, action_id: str, item_id: str, user_id: str, is_completed: bool
    ) -> Dict:
        """Update checklist item status (immutable update)."""
        user_data = self.user_actions.get(user_id, {})
        action_data = user_data.get(action_id, {})
        self.user_actions = {
            **self.user_actions,
            user_id: {
                **user_data,
                action_id: {**action_data, item_id: is_completed},
            },
        }
        return {"success": True, "item_id": item_id, "is_completed": is_completed}

    def _generate_checklist(self, action_data: Dict) -> List[ChecklistItem]:
        """Generate checklist for action."""
        docs = action_data.get("required_documents", [])
        items = [
            ChecklistItem(
                id=f"check_{action_data['id']}_{i}",
                title=f"{doc} 준비",
                how_to_get=DOCUMENT_GUIDES.get(doc, "관련 기관에 문의"),
                required=True,
                is_completed=False,
            )
            for i, doc in enumerate(docs)
        ]

        apply_item = ChecklistItem(
            id=f"check_{action_data['id']}_apply",
            title="신청서 작성 및 제출",
            how_to_get=f"{action_data.get('application_url', '신청 사이트')}에서 신청",
            required=True,
            is_completed=False,
        )

        return [*items, apply_item]

    @staticmethod
    def _calculate_total_benefit(actions: List[Action]) -> str:
        """Calculate total potential benefit from non-expired actions."""
        total = sum(
            parse_korean_amount(action.benefit_amount)
            for action in actions
            if action.status != ActionStatus.EXPIRED
        )
        return format_korean_amount(total)
