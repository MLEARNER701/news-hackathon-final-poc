from fastapi import APIRouter, HTTPException, Depends
from app.models.investment import IndustryOverviewResponse, IndustryDetail, ETFListResponse
from app.models.responses import ApiResponse
from app.services.investment_service import InvestmentService
from app.dependencies import get_investment_service

router = APIRouter(prefix="/api/investment", tags=["investment"])


@router.get("/industries", response_model=ApiResponse[IndustryOverviewResponse])
async def get_industry_overview(
    investment_service: InvestmentService = Depends(get_investment_service),
):
    result = investment_service.get_industry_overview()
    return ApiResponse(data=result)


@router.get("/industry/{industry}", response_model=ApiResponse[IndustryDetail])
async def get_industry_detail(
    industry: str,
    investment_service: InvestmentService = Depends(get_investment_service),
):
    result = investment_service.get_industry_detail(industry)
    if not result:
        raise HTTPException(status_code=404, detail="Industry not found")
    return ApiResponse(data=result)


@router.get("/etf/{industry}", response_model=ApiResponse[ETFListResponse])
async def get_industry_etfs(
    industry: str,
    investment_service: InvestmentService = Depends(get_investment_service),
):
    etfs = investment_service.get_industry_etfs(industry)
    return ApiResponse(data=ETFListResponse(etfs=etfs))
