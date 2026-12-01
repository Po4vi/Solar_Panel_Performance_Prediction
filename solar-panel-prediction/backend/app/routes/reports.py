from fastapi import APIRouter, Depends
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.database import get_db
from app.services.reports import generate_csv_report, generate_pdf_report

router = APIRouter(prefix="/api/reports", tags=["Reports"])


@router.get("/pdf")
def report_pdf(db: Session = Depends(get_db)):
    path = generate_pdf_report(db)
    return FileResponse(path, media_type="application/pdf", filename=path.name)


@router.get("/csv")
def report_csv(db: Session = Depends(get_db)):
    path = generate_csv_report(db)
    return FileResponse(path, media_type="text/csv", filename=path.name)
