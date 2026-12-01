def test_health(client):
    assert client.get("/").status_code == 200


def test_bundled_dataset_summary_and_preview(client):
    summary = client.get("/api/dataset/summary")
    assert summary.status_code == 200
    body = summary.json()
    assert body["shape"] == [100_000, 6]
    assert body["filename"] == "sample_solar_data_100k_synthetic.csv"
    assert "power_output" in body["columns"]

    preview = client.get("/api/dataset/preview")
    assert preview.status_code == 200
    rows = preview.json()["rows"]
    assert rows
    assert set(rows[0]) == set(body["columns"])
    assert rows[0]["solar_irradiance"] >= 0

    assert client.get("/api/dataset/cleaned/download").status_code == 200


def test_predict_before_training_returns_404(client):
    response = client.post("/api/predict", json={"inputs": {"solar_irradiance": 700}})
    assert response.status_code == 404


def test_training_prediction_history_and_analytics(client):
    train = client.post(
        "/api/model/train",
        json={
            "target_column": "power_output",
            "feature_columns": ["solar_irradiance", "panel_temperature", "ambient_temperature", "humidity"],
            "model_names": ["linear_regression", "decision_tree", "random_forest"],
            "test_size": 0.25,
        },
    )
    assert train.status_code == 200

    predict = client.post(
        "/api/predict",
        json={
            "inputs": {
                "solar_irradiance": 720,
                "panel_temperature": 34,
                "ambient_temperature": 30,
                "humidity": 49,
            }
        },
    )
    assert predict.status_code == 200
    assert isinstance(predict.json()["predicted_output"], float)

    history = client.get("/api/predictions/history")
    assert history.status_code == 200
    items = history.json()
    assert len(items) >= 1

    assert client.get("/api/analytics/overview").status_code == 200
    assert client.get("/api/analytics/performance").status_code == 200
    assert client.get("/api/analytics/feature-importance").status_code == 200

    assert client.get("/api/reports/csv").status_code == 200
    assert client.get("/api/reports/pdf").status_code == 200

    assert client.delete(f"/api/predictions/{items[0]['id']}").status_code == 200
    assert client.delete("/api/predictions/999999").status_code == 404
