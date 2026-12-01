from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Prediction
from app.schemas import PredictionHistoryItem, PredictRequest, PredictResponse
from app.services.predictions import prediction_history_service, predict_service

router = APIRouter(prefix="/api", tags=["Predictions"])


@router.post("/predict", response_model=PredictResponse)
def predict(payload: PredictRequest, db: Session = Depends(get_db)):
    return predict_service(db, payload.inputs)


@router.get("/predictions/history", response_model=list[PredictionHistoryItem])
def get_prediction_history(search: str | None = Query(default=None), db: Session = Depends(get_db)):
    return prediction_history_service(db, search)


@router.delete("/predictions/{prediction_id}")
def delete_prediction(prediction_id: int, db: Session = Depends(get_db)):
    row = db.query(Prediction).filter(Prediction.id == prediction_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Prediction not found.")
    db.delete(row)
    db.commit()
    return {"message": "Prediction deleted."}
