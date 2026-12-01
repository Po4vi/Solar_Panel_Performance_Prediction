from __future__ import annotations

import pandas as pd
from fastapi import HTTPException
from sqlalchemy.orm import Session, joinedload

from app.ml import load_model_and_metadata
from app.models import ModelRecord, Prediction


def predict_service(db: Session, inputs: dict) -> dict:
    try:
        model, metadata = load_model_and_metadata()
    except Exception as exc:
        raise HTTPException(status_code=404, detail="No trained model artifact found.") from exc

    features = metadata.get("feature_columns", [])
    missing = [f for f in features if f not in inputs]
    if missing:
        raise HTTPException(status_code=400, detail=f"Missing required features: {missing}")

    row = {f: inputs.get(f) for f in features}
    df = pd.DataFrame([row])
    prediction_value = float(model.predict(df)[0])

    latest_model = db.query(ModelRecord).order_by(ModelRecord.created_at.desc()).first()
    if latest_model is None:
        raise HTTPException(status_code=404, detail="No model record found in database.")

    record = Prediction(
        model_id=latest_model.id,
        input_payload=inputs,
        predicted_output=prediction_value,
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    return {
        "prediction_id": record.id,
        "model_name": metadata.get("selected_model"),
        "target_column": metadata.get("target_column"),
        "predicted_output": prediction_value,
        "timestamp": record.created_at,
        "inputs": inputs,
    }


def prediction_history_service(db: Session, search: str | None = None) -> list[dict]:
    query = db.query(Prediction).options(joinedload(Prediction.model)).order_by(Prediction.created_at.desc())
    rows = query.all()
    items = [
        {
            "id": r.id,
            "model_name": r.model.model_name,
            "predicted_output": r.predicted_output,
            "created_at": r.created_at,
            "inputs": r.input_payload,
        }
        for r in rows
    ]
    if search:
        s = search.lower()
        items = [i for i in items if s in i["model_name"].lower() or s in str(i["inputs"]).lower()]
    return items
