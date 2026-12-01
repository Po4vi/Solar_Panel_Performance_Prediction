from __future__ import annotations

import csv
from datetime import datetime
from pathlib import Path

from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from sqlalchemy.orm import Session

from app.config import REPORT_CSV_FILE, REPORT_PDF_FILE
from app.models import ModelRecord, Prediction
from app.services.dataset import dataset_summary


def generate_csv_report(db: Session) -> Path:
    output = REPORT_CSV_FILE

    preds = db.query(Prediction).join(ModelRecord).order_by(Prediction.created_at.desc()).all()

    with output.open("w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(["Prediction ID", "Model", "Predicted Output", "Timestamp", "Inputs"])
        for p in preds:
            writer.writerow([p.id, p.model.model_name, p.predicted_output, p.created_at.isoformat(), p.input_payload])

    return output


def generate_pdf_report(db: Session) -> Path:
    output = REPORT_PDF_FILE

    summary = dataset_summary()
    latest_model = db.query(ModelRecord).order_by(ModelRecord.created_at.desc()).first()
    preds = db.query(Prediction).order_by(Prediction.created_at.desc()).limit(10).all()

    c = canvas.Canvas(str(output), pagesize=A4)
    width, height = A4

    y = height - 40
    c.setFont("Helvetica-Bold", 14)
    c.drawString(40, y, "Solar Panel Performance Prediction Report")

    y -= 24
    c.setFont("Helvetica", 10)
    c.drawString(40, y, f"Generated at: {datetime.utcnow().isoformat()} UTC")

    y -= 24
    c.setFont("Helvetica-Bold", 11)
    c.drawString(40, y, "Dataset Summary")
    y -= 16
    c.setFont("Helvetica", 10)
    c.drawString(40, y, f"Filename: {summary['filename']}")
    y -= 14
    c.drawString(40, y, f"Shape: {summary['shape'][0]} rows x {summary['shape'][1]} columns")
    y -= 14
    c.drawString(40, y, f"Inferred Target: {summary['inferred_target_column']}")

    y -= 24
    c.setFont("Helvetica-Bold", 11)
    c.drawString(40, y, "Model Information")
    y -= 16
    c.setFont("Helvetica", 10)
    if latest_model:
        c.drawString(40, y, f"Model: {latest_model.model_name}")
        y -= 14
        c.drawString(40, y, f"Target Column: {latest_model.target_column}")
        y -= 14
        c.drawString(40, y, f"Best Metrics: {latest_model.metrics}")
    else:
        c.drawString(40, y, "No model trained yet.")

    y -= 24
    c.setFont("Helvetica-Bold", 11)
    c.drawString(40, y, "Recent Predictions")
    y -= 16
    c.setFont("Helvetica", 9)
    for p in preds:
        c.drawString(40, y, f"ID {p.id} | Predicted: {p.predicted_output:.3f} | {p.created_at.isoformat()}")
        y -= 12
        if y < 80:
            c.showPage()
            y = height - 40

    c.save()
    return output
