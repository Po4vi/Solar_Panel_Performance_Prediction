from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field


# ---- Dataset ----
class DatasetSummaryResponse(BaseModel):
    filename: str
    shape: list[int]
    columns: list[str]
    dtypes: dict[str, str]
    missing_values: dict[str, int]
    duplicate_rows: int
    describe: dict[str, Any]
    inferred_target_column: str | None
    uploaded_at: datetime


class DatasetPreviewResponse(BaseModel):
    rows: list[dict[str, Any]]


class DatasetColumnsResponse(BaseModel):
    columns: list[str]


# ---- Model training ----
class TrainModelRequest(BaseModel):
    target_column: str | None = None
    feature_columns: list[str] | None = None
    model_names: list[str] = Field(default_factory=lambda: ["linear_regression", "decision_tree", "random_forest"])
    test_size: float = 0.2


class ModelMetric(BaseModel):
    model_name: str
    mae: float
    mse: float
    rmse: float
    r2: float


class TrainModelResponse(BaseModel):
    selected_model: str
    target_column: str
    feature_columns: list[str]
    metrics: list[ModelMetric]
    best_metrics: ModelMetric
    training_duration_seconds: float
    trained_at: datetime


class ModelListItem(BaseModel):
    id: int
    model_name: str
    target_column: str
    created_at: datetime


# ---- Predictions ----
class PredictRequest(BaseModel):
    inputs: dict[str, float | int | str | None] = Field(default_factory=dict)


class PredictResponse(BaseModel):
    prediction_id: int
    model_name: str
    target_column: str
    predicted_output: float
    timestamp: datetime
    inputs: dict[str, Any]


class PredictionHistoryItem(BaseModel):
    id: int
    model_name: str
    predicted_output: float
    created_at: datetime
    inputs: dict[str, Any]


# ---- Analytics ----
class AnalyticsOverviewResponse(BaseModel):
    total_records: int
    average_predicted_output: float
    model_accuracy_r2: float | None
    mae: float | None


class FeatureImportanceResponse(BaseModel):
    feature_importance: list[dict[str, float | str]]
