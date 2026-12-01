from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import ModelListItem, TrainModelRequest, TrainModelResponse
from app.services.model import (
    latest_model_metrics_service,
    list_models_service,
    train_model_service,
)

router = APIRouter(prefix="/api/model", tags=["Model"])


@router.post("/train", response_model=TrainModelResponse)
def train_model(payload: TrainModelRequest, db: Session = Depends(get_db)):
    return train_model_service(
        db=db,
        target_column=payload.target_column,
        feature_columns=payload.feature_columns,
        model_names=payload.model_names,
        test_size=payload.test_size,
    )


@router.get("/list", response_model=list[ModelListItem])
def list_models(db: Session = Depends(get_db)):
    return list_models_service(db)


@router.get("/metrics")
def get_latest_metrics(db: Session = Depends(get_db)):
    return latest_model_metrics_service(db)
