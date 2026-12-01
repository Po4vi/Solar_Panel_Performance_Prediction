import os
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parents[1]
ROOT_DIR = BACKEND_DIR.parent

# Everything the app generates at runtime (database, trained model, exports)
# lives in one git-ignored folder. Override with SPP_STORAGE_DIR (used by tests).
STORAGE_DIR = Path(os.environ.get("SPP_STORAGE_DIR", BACKEND_DIR / "storage"))
STORAGE_DIR.mkdir(parents=True, exist_ok=True)

DATASET_FILE = ROOT_DIR / "data" / "sample_solar_data_100k_synthetic.csv"

MODEL_FILE = STORAGE_DIR / "best_model.joblib"
METADATA_FILE = STORAGE_DIR / "model_metadata.joblib"
DB_FILE = STORAGE_DIR / "solar_prediction.db"
CLEANED_DATASET_FILE = STORAGE_DIR / "cleaned_dataset.csv"
REPORT_PDF_FILE = STORAGE_DIR / "prediction_report.pdf"
REPORT_CSV_FILE = STORAGE_DIR / "prediction_report.csv"

RANDOM_STATE = 42
