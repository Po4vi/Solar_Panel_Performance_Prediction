from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.routes import analytics, dataset, model, predictions, reports


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="Solar Panel Performance Prediction API",
    version="1.0.0",
    description="Machine learning powered solar panel performance prediction framework.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def health():
    return {"message": "Solar Panel Performance Prediction API is running."}


for module in (dataset, model, predictions, analytics, reports):
    app.include_router(module.router)
