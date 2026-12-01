from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import AnalyticsOverviewResponse, FeatureImportanceResponse
from app.services.analytics import (
    analytics_feature_importance_service,
    analytics_overview_service,
    analytics_performance_service,
)

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])


@router.get("/overview", response_model=AnalyticsOverviewResponse)
def overview(db: Session = Depends(get_db)):
    return analytics_overview_service(db)


@router.get("/performance")
def performance():
    return analytics_performance_service()


@router.get("/feature-importance", response_model=FeatureImportanceResponse)
def feature_importance():
    return analytics_feature_importance_service()
