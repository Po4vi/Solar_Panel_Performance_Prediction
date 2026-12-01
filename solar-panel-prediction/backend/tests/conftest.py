import os
import tempfile

# Must be set before `app` is imported so tests never touch real models/DB.
os.environ["SPP_STORAGE_DIR"] = tempfile.mkdtemp(prefix="spp_test_")

import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture(scope="session")
def client():
    with TestClient(app) as test_client:
        yield test_client
