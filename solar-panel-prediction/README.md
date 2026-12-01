# Solar Panel Performance Prediction System

A full-stack machine learning app that predicts solar panel power output from environmental and operating conditions.

- **Backend:** FastAPI, scikit-learn, SQLAlchemy (SQLite), ReportLab
- **Frontend:** React, Vite, Tailwind CSS, Recharts
- **Models compared:** Linear Regression, Decision Tree, Random Forest (best by R²)

## Project structure

```
solar-panel-prediction/
├── backend/
│   ├── app/
│   │   ├── main.py            # FastAPI app
│   │   ├── config.py          # paths and constants
│   │   ├── database.py        # SQLAlchemy engine/session
│   │   ├── models.py          # DB tables
│   │   ├── schemas.py         # request/response models
│   │   ├── ml.py              # training pipeline, metrics, cached model loading
│   │   ├── routes/            # dataset, model, predictions, analytics, reports
│   │   └── services/          # business logic behind each route
│   ├── tests/
│   ├── storage/               # generated at runtime (git-ignored): DB, model, exports
│   ├── requirements.txt
│   └── run.py
├── frontend/
│   ├── public/                # hero video and image
│   ├── src/                   # components/, pages/, api.js, App.jsx, main.jsx
│   └── package.json, vite.config.js, tailwind.config.js, ...
└── data/                      # datasets and the synthetic-data generator
```

## Run it (Windows / VS Code)

Backend:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
python run.py
```
API: http://127.0.0.1:8000 · Swagger: http://127.0.0.1:8000/docs

Frontend (second terminal):

```powershell
cd frontend
npm install
npm run dev
```
App: http://127.0.0.1:5173 (proxies `/api` to the backend; override with `VITE_API_BASE_URL`).

**First run:** open the **Train** page and train once. This creates the model in `backend/storage/`, which Predict, Dashboard and Performance need.

## Tests

```powershell
cd backend
pytest -q
```
Tests use a temporary storage folder, so they never touch your real model or database. The training test takes about a minute.

## Dataset

The backend reads `data/sample_solar_data_100k_synthetic.csv` directly (100,000 simulated rows). Columns: `solar_irradiance`, `panel_temperature`, `ambient_temperature`, `humidity`, `wind_speed`, `power_output` (target).
Regenerate it from the 20-row sample with `python data/generate_synthetic_dataset.py` (seed 42; never overwrites an existing file). See `data/README.md`.

> **Academic note:** metrics describe simulated data, not measured experimental performance.

## API endpoints

| Area | Endpoints |
|---|---|
| Dataset | `GET /api/dataset/summary`, `/preview`, `/columns`, `/cleaned/download` |
| Model | `POST /api/model/train`, `GET /api/model/list`, `/metrics` |
| Prediction | `POST /api/predict`, `GET /api/predictions/history`, `DELETE /api/predictions/{id}` |
| Analytics | `GET /api/analytics/overview`, `/performance`, `/feature-importance` |
| Reports | `GET /api/reports/pdf`, `/csv` |

## Training workflow

Remove duplicates and null targets → fixed-seed train/test split → preprocessing fit on the training split only (median/mode imputation, scaling, one-hot) → train and compare models → select best by R² → save pipeline and metadata with Joblib → reuse the same pipeline for inference.
