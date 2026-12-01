from fastapi import APIRouter, Query
from fastapi.responses import FileResponse

from app.schemas import DatasetColumnsResponse, DatasetPreviewResponse, DatasetSummaryResponse
from app.services.dataset import (
    dataset_preview,
    dataset_summary,
    export_cleaned_dataset,
    get_dataset_df,
)

router = APIRouter(prefix="/api/dataset", tags=["Dataset"])


@router.get("/summary", response_model=DatasetSummaryResponse)
def get_dataset_summary():
    return dataset_summary()


@router.get("/preview", response_model=DatasetPreviewResponse)
def get_dataset_preview(limit: int = Query(default=20, ge=1, le=200)):
    return {"rows": dataset_preview(limit)}


@router.get("/columns", response_model=DatasetColumnsResponse)
def get_columns():
    df = get_dataset_df()
    return {"columns": df.columns.tolist()}


@router.get("/cleaned/download")
def download_cleaned_dataset():
    cleaned_file = export_cleaned_dataset()
    return FileResponse(cleaned_file, media_type="text/csv", filename="cleaned_dataset.csv")
