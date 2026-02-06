from fastapi import APIRouter, Query, HTTPException, Depends
from typing import Optional
from app.models.action import (
    ActionRecommendationResponse, ActionDetailResponse,
    ActionStartResponse, ChecklistUpdateResponse,
    ChecklistUpdateRequest, StartActionRequest,
)
from app.models.responses import ApiResponse
from app.services.action_service import ActionService
from app.dependencies import get_action_service

router = APIRouter(prefix="/api/action", tags=["action"])


@router.get("/recommendations", response_model=ApiResponse[ActionRecommendationResponse])
async def get_recommendations(
    user_id: str = Query(...),
    action_service: ActionService = Depends(get_action_service),
):
    result = action_service.get_recommendations(user_id)
    return ApiResponse(data=result)


@router.get("/{action_id}", response_model=ApiResponse[ActionDetailResponse])
async def get_action_detail(
    action_id: str,
    user_id: Optional[str] = Query(default=None),
    action_service: ActionService = Depends(get_action_service),
):
    result = action_service.get_action_detail(action_id, user_id)
    if not result:
        raise HTTPException(status_code=404, detail="Action not found")
    return ApiResponse(data=result)


@router.post("/{action_id}/start", response_model=ApiResponse[ActionStartResponse])
async def start_action(
    action_id: str,
    request: StartActionRequest,
    action_service: ActionService = Depends(get_action_service),
):
    result = action_service.start_action(action_id, request.user_id)
    return ApiResponse(data=result)


@router.patch(
    "/{action_id}/checklist/{item_id}",
    response_model=ApiResponse[ChecklistUpdateResponse],
)
async def update_checklist(
    action_id: str,
    item_id: str,
    request: ChecklistUpdateRequest,
    action_service: ActionService = Depends(get_action_service),
):
    result = action_service.update_checklist(
        action_id=action_id,
        item_id=item_id,
        user_id=request.user_id,
        is_completed=request.is_completed,
    )
    return ApiResponse(data=result)
