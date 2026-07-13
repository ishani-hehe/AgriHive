from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_health_or_not_found():
    # A generic test that ensures the app starts
    response = client.get("/")
    assert response.status_code in [200, 404]
