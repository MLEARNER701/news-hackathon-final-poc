from fastapi import APIRouter, Query, HTTPException, Depends
from app.models.user import (
    OnboardingRequest, ProfileUpdateRequest, ProfileResponse,
    PersonalizedFeedResponse, ActivityLogRequest, ActivityLogResponse,
)
from app.models.responses import ApiResponse
from app.services.user_service import UserService
from app.dependencies import get_user_service

router = APIRouter(prefix="/api/user", tags=["user"])


@router.post("/onboarding", response_model=ApiResponse[ProfileResponse])
async def complete_onboarding(
    request: OnboardingRequest,
    user_service: UserService = Depends(get_user_service),
):
    profile = user_service.create_profile(request)
    return ApiResponse(data=ProfileResponse(profile=profile))


@router.get("/{user_id}/profile", response_model=ApiResponse[ProfileResponse])
async def get_profile(
    user_id: str,
    user_service: UserService = Depends(get_user_service),
):
    profile = user_service.get_profile(user_id)
    if not profile:
        raise HTTPException(status_code=404, detail="User not found")
    return ApiResponse(data=ProfileResponse(profile=profile))


@router.patch("/{user_id}/profile", response_model=ApiResponse[ProfileResponse])
async def update_profile(
    user_id: str,
    updates: ProfileUpdateRequest,
    user_service: UserService = Depends(get_user_service),
):
    update_data = updates.model_dump(exclude_none=True)
    profile = user_service.update_profile(user_id, update_data)
    if not profile:
        raise HTTPException(status_code=404, detail="User not found")
    return ApiResponse(data=ProfileResponse(profile=profile))


@router.get("/{user_id}/feed", response_model=ApiResponse[PersonalizedFeedResponse])
async def get_personalized_feed(
    user_id: str,
    limit: int = Query(default=20, le=50),
    user_service: UserService = Depends(get_user_service),
):
    feed = user_service.get_personalized_feed(user_id, limit)
    return ApiResponse(data=feed)


@router.post("/activity", response_model=ApiResponse[ActivityLogResponse])
async def log_activity(
    request: ActivityLogRequest,
    user_service: UserService = Depends(get_user_service),
):
    result = user_service.log_activity(
        user_id=request.user_id,
        activity_type=request.activity_type,
        target_type=request.target_type,
        target_id=request.target_id,
        metadata=request.metadata,
    )
    return ApiResponse(data=result)
