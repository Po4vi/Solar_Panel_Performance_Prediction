from __future__ import annotations

import time
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.inspection import permutation_importance
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.tree import DecisionTreeRegressor
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

from app.config import METADATA_FILE, MODEL_FILE, RANDOM_STATE


@dataclass
class TrainingResult:
    selected_model_name: str
    target_column: str
    feature_columns: list[str]
    metrics: list[dict[str, float | str]]
    best_metrics: dict[str, float | str]
    duration_seconds: float
    actual_vs_predicted: list[dict[str, float]]
    feature_importance: list[dict[str, float | str]]


def regression_metrics(y_true, y_pred) -> dict[str, float]:
    mse = mean_squared_error(y_true, y_pred)
    return {
        "mae": float(mean_absolute_error(y_true, y_pred)),
        "mse": float(mse),
        "rmse": float(np.sqrt(mse)),
        "r2": float(r2_score(y_true, y_pred)),
    }


MODEL_REGISTRY = {
    "linear_regression": lambda: LinearRegression(),
    "decision_tree": lambda: DecisionTreeRegressor(random_state=RANDOM_STATE),
    "random_forest": lambda: RandomForestRegressor(
        n_estimators=250, min_samples_leaf=5, n_jobs=-1, random_state=RANDOM_STATE
    ),
}


def infer_target_column(df: pd.DataFrame) -> str | None:
    priority = ["power_output", "power", "output_power", "ac_power", "target", "y"]
    lower_map = {col.lower(): col for col in df.columns}
    for p in priority:
        if p in lower_map:
            return lower_map[p]
    contains_power = [c for c in df.columns if "power" in c.lower()]
    if contains_power:
        return contains_power[0]
    numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    return numeric_cols[-1] if numeric_cols else None


def build_preprocessor(X: pd.DataFrame) -> ColumnTransformer:
    numerical_features = X.select_dtypes(include=[np.number]).columns.tolist()
    categorical_features = [c for c in X.columns if c not in numerical_features]

    numeric_transformer = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="median")),
            ("scaler", StandardScaler()),
        ]
    )
    categorical_transformer = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="most_frequent")),
            ("encoder", OneHotEncoder(handle_unknown="ignore")),
        ]
    )
    return ColumnTransformer(
        transformers=[
            ("num", numeric_transformer, numerical_features),
            ("cat", categorical_transformer, categorical_features),
        ]
    )


def train_and_select_model(
    df: pd.DataFrame,
    target_column: str,
    feature_columns: list[str],
    model_names: list[str],
    test_size: float,
) -> TrainingResult:
    start = time.perf_counter()

    cleaned = df.drop_duplicates().copy()
    cleaned = cleaned.dropna(subset=[target_column])

    X = cleaned[feature_columns]
    y = cleaned[target_column]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=test_size, random_state=RANDOM_STATE
    )

    metrics_list: list[dict[str, float | str]] = []
    best = None
    best_pipe = None
    best_preds = None

    for name in model_names:
        if name not in MODEL_REGISTRY:
            continue
        preprocessor = build_preprocessor(X_train)
        model = MODEL_REGISTRY[name]()
        pipe = Pipeline(steps=[("preprocessor", preprocessor), ("model", model)])
        pipe.fit(X_train, y_train)
        preds = pipe.predict(X_test)
        current_metrics = regression_metrics(y_test, preds)
        item = {"model_name": name, **current_metrics}
        metrics_list.append(item)
        if best is None or current_metrics["r2"] > best["r2"]:
            best = item
            best_pipe = pipe
            best_preds = preds

    if best is None or best_pipe is None or best_preds is None:
        raise ValueError("No valid model could be trained.")

    importance_result = permutation_importance(
        best_pipe,
        X_test,
        y_test,
        n_repeats=5,
        n_jobs=-1,
        random_state=RANDOM_STATE,
        scoring="r2",
    )

    feature_importance = [
        {
            "feature": feature,
            "importance": float(importance_result.importances_mean[idx]),
        }
        for idx, feature in enumerate(feature_columns)
    ]
    feature_importance.sort(key=lambda x: x["importance"], reverse=True)

    actual_vs_predicted = [
        {"actual": float(a), "predicted": float(p)}
        for a, p in list(zip(y_test.tolist(), best_preds.tolist()))[:120]
    ]

    joblib.dump(best_pipe, MODEL_FILE)
    metadata = {
        "selected_model": best["model_name"],
        "target_column": target_column,
        "feature_columns": feature_columns,
        "metrics": metrics_list,
        "best_metrics": best,
        "actual_vs_predicted": actual_vs_predicted,
        "feature_importance": feature_importance,
    }
    joblib.dump(metadata, METADATA_FILE)

    duration = time.perf_counter() - start
    return TrainingResult(
        selected_model_name=str(best["model_name"]),
        target_column=target_column,
        feature_columns=feature_columns,
        metrics=metrics_list,
        best_metrics=best,
        duration_seconds=duration,
        actual_vs_predicted=actual_vs_predicted,
        feature_importance=feature_importance,
    )


_artifact_cache: dict[Path, tuple[int, Any]] = {}


def _load_cached(path: Path):
    """Load a joblib artifact once and reload it only when the file changes on disk."""
    mtime = path.stat().st_mtime_ns
    cached = _artifact_cache.get(path)
    if cached and cached[0] == mtime:
        return cached[1]
    obj = joblib.load(path)
    _artifact_cache[path] = (mtime, obj)
    return obj


def load_model():
    return _load_cached(MODEL_FILE)


def load_metadata() -> dict:
    return _load_cached(METADATA_FILE)


def load_model_and_metadata():
    return load_model(), load_metadata()
