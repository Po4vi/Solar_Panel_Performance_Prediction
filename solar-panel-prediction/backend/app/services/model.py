from __future__ import annotations

from datetime import datetime

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.config import DATASET_FILE, MODEL_FILE
from app.ml import infer_target_column, train_and_select_model
from app.models import Dataset, ModelRecord, TrainingHistory
from app.services.dataset import get_dataset_df


def train_model_service(
    db: Session,
    target_column: str | None,
    feature_columns: list[str] | None,
    model_names: list[str],
    test_size: float,
) -> dict:
    df = get_dataset_df()

    inferred = infer_target_column(df)
    selected_target = target_column or inferred
    if not selected_target or selected_target not in df.columns:
        raise HTTPException(status_code=400, detail="Target column is invalid or could not be inferred.")

    selected_features = feature_columns or [c for c in df.columns if c != selected_target]
    selected_features = [c for c in selected_features if c in df.columns and c != selected_target]

    if not selected_features:
        raise HTTPException(status_code=400, detail="No valid feature columns selected.")

    result = train_and_select_model(df, selected_target, selected_features, model_names, test_size)

    model_rec = ModelRecord(
        model_name=result.selected_model_name,
        artifact_path=MODEL_FILE.name,
        metrics=result.best_metrics,
        feature_columns=result.feature_columns,
        target_column=result.target_column,
    )
    db.add(model_rec)
    db.flush()

    dataset_record = (
        db.query(Dataset)
        .filter(Dataset.file_path == str(DATASET_FILE))
        .order_by(Dataset.created_at.desc())
        .first()
    )
    if dataset_record is None:
        dataset_record = Dataset(
            filename=DATASET_FILE.name,
            file_path=str(DATASET_FILE),
            row_count=int(df.shape[0]),
            column_count=int(df.shape[1]),
            target_column=selected_target,
        )
        db.add(dataset_record)
        db.flush()
    else:
        dataset_record.row_count = int(df.shape[0])
        dataset_record.column_count = int(df.shape[1])
        dataset_record.target_column = selected_target

    training = TrainingHistory(
        dataset_id=dataset_record.id,
        selected_model=result.selected_model_name,
        compared_models=result.metrics,
        duration_seconds=result.duration_seconds,
        notes="Training completed with leakage-safe preprocessing fit only on training split.",
    )
    db.add(training)
    db.commit()

    return {
        "selected_model": result.selected_model_name,
        "target_column": result.target_column,
        "feature_columns": result.feature_columns,
        "metrics": result.metrics,
        "best_metrics": result.best_metrics,
        "training_duration_seconds": result.duration_seconds,
        "trained_at": datetime.utcnow(),
    }


def list_models_service(db: Session) -> list[dict]:
    records = db.query(ModelRecord).order_by(ModelRecord.created_at.desc()).all()
    return [
        {
            "id": r.id,
            "model_name": r.model_name,
            "target_column": r.target_column,
            "created_at": r.created_at,
        }
        for r in records
    ]


def latest_model_metrics_service(db: Session) -> dict:
    model = db.query(ModelRecord).order_by(ModelRecord.created_at.desc()).first()
    if not model:
        raise HTTPException(status_code=404, detail="No trained model found.")
    return {
        "model_name": model.model_name,
        "target_column": model.target_column,
        "metrics": model.metrics,
        "feature_columns": model.feature_columns,
        "created_at": model.created_at,
    }
