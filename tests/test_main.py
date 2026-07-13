import sys, os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_root():
    r = client.get("/")
    assert r.status_code == 200
    assert "AgriHive" in r.json()["status"]

def test_health():
    r = client.get("/health")
    assert r.status_code == 200

def test_report_hazard():
    payload = {"hazard_type": "pesticide_drift", "chemical": "Chlorpyrifos", "latitude": 19.07, "longitude": 72.87, "wind_direction": "NW", "wind_speed_kmh": 14.0, "reporter_language": "mr-IN"}
    r = client.post("/api/hazard/report", json=payload)
    assert r.status_code == 200
    d = r.json()
    assert d["status"] == "downwind_farms_alerted"
    assert d["farms_alerted"] > 0
    assert d["drift_radius_km"] > 0
    assert d["chemical"] == "Chlorpyrifos"

def test_drift_radius_scales_with_wind():
    slow = client.post("/api/hazard/report", json={"hazard_type": "pesticide_drift", "wind_speed_kmh": 5.0}).json()
    fast = client.post("/api/hazard/report", json={"hazard_type": "pesticide_drift", "wind_speed_kmh": 25.0}).json()
    assert fast["drift_radius_km"] > slow["drift_radius_km"]

def test_nearby_farms():
    r = client.get("/api/farms/nearby?latitude=19.076&longitude=72.877&radius_km=5")
    assert r.status_code == 200
    assert isinstance(r.json(), list)
    assert len(r.json()) >= 3

def test_weather():
    r = client.get("/api/weather/current")
    assert r.status_code == 200
    d = r.json()
    assert "wind_direction" in d
    assert "advisory" in d

def test_hazard_history():
    r = client.get("/api/hazards/history?days=30")
    assert r.status_code == 200
    assert r.json()["total_reports"] > 0

def test_supported_crops():
    r = client.get("/api/crops/supported")
    assert r.status_code == 200
    assert r.json()["total"] == 12

def test_agent_defense_strategy():
    r = client.get("/api/agent/defense-strategy")
    assert r.status_code == 200
    assert r.json()["insight_type"] == "drift_mitigation"

def test_docs():
    assert client.get("/docs").status_code == 200
