from __future__ import annotations

from datetime import datetime, timezone
from pathlib import Path

import pandas as pd
from fastapi import HTTPException

from app.config import CLEANED_DATASET_FILE, DATASET_FILE
from app.ml import infer_target_column


_dataset_cache: tuple[int, pd.DataFrame] | None = None


def get_dataset_df() -> pd.DataFrame:
    """Return the bundled dataset. The CSV is parsed once and re-read only if the file changes."""
    global _dataset_cache
    if not DATASET_FILE.is_file():
        raise HTTPException(status_code=404, detail=f"Bundled dataset not found: {DATASET_FILE}")
    mtime = DATASET_FILE.stat().st_mtime_ns
    if _dataset_cache is None or _dataset_cache[0] != mtime:
        _dataset_cache = (mtime, pd.read_csv(DATASET_FILE))
    return _dataset_cache[1].copy()


def dataset_summary() -> dict:
    df = get_dataset_df()
    describe = df.describe(include="all").fillna("")
    describe_json = describe.to_dict()

    return {
        "filename": DATASET_FILE.name,
        "shape": [int(df.shape[0]), int(df.shape[1])],
        "columns": [str(c) for c in df.columns.tolist()],
        "dtypes": {str(k): str(v) for k, v in df.dtypes.items()},
        "missing_values": {str(k): int(v) for k, v in df.isna().sum().items()},
        "duplicate_rows": int(df.duplicated().sum()),
        "describe": describe_json,
        "inferred_target_column": infer_target_column(df),
        "uploaded_at": datetime.fromtimestamp(DATASET_FILE.stat().st_mtime, timezone.utc),
    }


def dataset_preview(limit: int = 20) -> list[dict]:
    df = get_dataset_df()
    return df.head(limit).where(pd.notnull(df), None).to_dict(orient="records")


def export_cleaned_dataset() -> Path:
    cleaned = get_dataset_df().drop_duplicates()
    for col in cleaned.columns:
        if cleaned[col].dtype.kind in "biufc":
            cleaned[col] = cleaned[col].fillna(cleaned[col].median())
        else:
            cleaned[col] = cleaned[col].fillna(cleaned[col].mode().iloc[0] if not cleaned[col].mode().empty else "unknown")

    cleaned.to_csv(CLEANED_DATASET_FILE, index=False)
    return CLEANED_DATASET_FILE
