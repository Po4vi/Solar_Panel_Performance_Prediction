from __future__ import annotations

import numpy as np
import pandas as pd
from fastapi import HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.config import METADATA_FILE
from app.ml import load_metadata
from app.models import Prediction
from app.services.dataset import get_dataset_df


def analytics_overview_service(db: Session) -> dict:
    df = get_dataset_df()
    avg_pred = db.query(func.avg(Prediction.predicted_output)).scalar() or 0.0

    r2 = None
    mae = None
    if METADATA_FILE.exists():
        metadata = load_metadata()
        best = metadata.get("best_metrics", {})
        r2 = best.get("r2")
        mae = best.get("mae")

    return {
        "total_records": int(df.shape[0]),
        "average_predicted_output": float(avg_pred),
        "model_accuracy_r2": float(r2) if r2 is not None else None,
        "mae": float(mae) if mae is not None else None,
    }


def analytics_performance_service() -> dict:
    df = get_dataset_df()
    if not METADATA_FILE.exists():
        raise HTTPException(status_code=404, detail="Train a model first to view analytics.")
    metadata = load_metadata()
    target = metadata.get("target_column")

    trend = []
    if target in df.columns:
        trend = [
            {"index": int(i), "actual": float(v)}
            for i, v in enumerate(df[target].head(120).tolist())
            if pd.notna(v)
        ]

    corr_matrix = df.select_dtypes(include=[np.number]).corr(numeric_only=True).fillna(0)
    corr_data = {
        "columns": corr_matrix.columns.tolist(),
        "matrix": corr_matrix.values.round(4).tolist(),
    }

    return {
        "target_column": target,
        "actual_vs_predicted": metadata.get("actual_vs_predicted", []),
        "performance_trend": trend,
        "correlation": corr_data,
    }


def analytics_feature_importance_service() -> dict:
    if not METADATA_FILE.exists():
        raise HTTPException(status_code=404, detail="Train a model first to view feature importance.")
    metadata = load_metadata()
    return {"feature_importance": metadata.get("feature_importance", [])}
