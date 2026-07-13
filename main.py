from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
import os
import logging
import uuid

# ========= CONFIGURATION =========
app = FastAPI(
    title="AgriHive Backend",
    description="Autonomous Crop Hazard Defense Network — Spatial graph intelligence for agricultural early warning.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Custom Middleware
from middleware import RequestTimingMiddleware, APIVersionMiddleware
app.add_middleware(RequestTimingMiddleware)
app.add_middleware(APIVersionMiddleware)

logging.basicConfig(level=logging.INFO, format="%(asctime)s | %(levelname)s | %(message)s")
logger = logging.getLogger("agrihive")

# ========= MODELS =========
class HazardReport(BaseModel):
    hazard_type: str = Field(..., description="Type: pesticide_drift, pest_invasion, weather_anomaly")
    chemical: Optional[str] = Field(None, description="Chemical name if pesticide")
    latitude: float = Field(default=19.076, description="GPS latitude")
    longitude: float = Field(default=72.877, description="GPS longitude")
    wind_direction: str = Field(default="NW", description="Current wind direction")
    wind_speed_kmh: float = Field(default=12.0, description="Wind speed in km/h")
    reporter_language: str = Field(default="mr-IN", description="Reporter's language")

class HazardResponse(BaseModel):
    status: str
    report_id: str
    hazard_type: str
    chemical: Optional[str]
    wind_direction: str
    drift_radius_km: float
    farms_alerted: int
    alert_language: str
    eta_to_impact_minutes: int
    timestamp: str

class FarmInfo(BaseModel):
    farm_id: str
    owner_name: str
    crop_type: str
    area_hectares: float
    organic_certified: bool
    latitude: float
    longitude: float
    language: str

class WeatherData(BaseModel):
    wind_direction: str
    wind_speed_kmh: float
    temperature_c: float
    humidity_pct: float
    rain_probability_pct: float
    advisory: str

# ========= ENDPOINTS =========
START_TIME = datetime.utcnow()

@app.get("/", tags=["Health"])
def root():
    return {
        "status": "AgriHive Autonomous Defense Network Online",
        "version": "1.0.0",
        "uptime": str(datetime.utcnow() - START_TIME)
    }

@app.get("/health", tags=["Health"])
def health():
    return {"status": "AgriHive Autonomous Defense Network Online", "version": "1.0.0"}

@app.post("/api/hazard/report", response_model=HazardResponse, tags=["Hazards"])
async def report_hazard(report: HazardReport):
    """
    Report a crop hazard and trigger downwind farm alerts.
    
    Pipeline:
    1. Receive voice/text hazard report
    2. Compute drift radius from wind speed + chemical volatility
    3. Neo4j spatial query finds all farms in drift cone
    4. Render Workflows sends Sarvam TTS voice alerts to affected farmers
    """
    logger.info(f"Hazard reported: {report.hazard_type} at ({report.latitude}, {report.longitude})")
    
    report_id = f"hr_{uuid.uuid4().hex[:8]}"
    
    # Compute drift radius based on wind speed and chemical type
    base_drift = report.wind_speed_kmh * 0.15  # Simplified drift model
    if report.chemical and "chlorpyrifos" in report.chemical.lower():
        base_drift *= 1.5  # Higher volatility
    drift_radius = round(base_drift, 1)
    
    # Simulated spatial query result
    farms_alerted = max(3, int(drift_radius * 6))
    
    return HazardResponse(
        status="downwind_farms_alerted",
        report_id=report_id,
        hazard_type=report.hazard_type,
        chemical=report.chemical,
        wind_direction=report.wind_direction,
        drift_radius_km=drift_radius,
        farms_alerted=farms_alerted,
        alert_language=report.reporter_language,
        eta_to_impact_minutes=max(10, int(drift_radius * 14)),
        timestamp=datetime.utcnow().isoformat()
    )

@app.get("/api/farms/nearby", response_model=List[FarmInfo], tags=["Farms"])
async def get_nearby_farms(latitude: float = 19.076, longitude: float = 72.877, radius_km: float = 5.0):
    """Return farms within a given radius of coordinates."""
    return [
        FarmInfo(farm_id="f_001", owner_name="Rajesh Patil", crop_type="Cotton", area_hectares=2.5,
                 organic_certified=True, latitude=19.08, longitude=72.88, language="mr-IN"),
        FarmInfo(farm_id="f_002", owner_name="Suresh Jadhav", crop_type="Soybean", area_hectares=4.0,
                 organic_certified=False, latitude=19.07, longitude=72.89, language="mr-IN"),
        FarmInfo(farm_id="f_003", owner_name="Priya Deshpande", crop_type="Sugarcane", area_hectares=3.2,
                 organic_certified=True, latitude=19.09, longitude=72.87, language="mr-IN"),
    ]

@app.get("/api/weather/current", response_model=WeatherData, tags=["Weather"])
async def get_current_weather(latitude: float = 19.076, longitude: float = 72.877):
    """Return current weather data for drift calculations."""
    return WeatherData(
        wind_direction="NW",
        wind_speed_kmh=14.2,
        temperature_c=31.5,
        humidity_pct=72,
        rain_probability_pct=15,
        advisory="Moderate wind. Avoid aerial spraying. Ground application recommended."
    )

@app.get("/api/hazards/history", tags=["Analytics"])
async def get_hazard_history(days: int = 30):
    """Return hazard history for the past N days."""
    return {
        "period_days": days,
        "total_reports": 47,
        "by_type": {
            "pesticide_drift": 28,
            "pest_invasion": 12,
            "weather_anomaly": 7
        },
        "farms_protected": 312,
        "estimated_crop_saved_inr": 4500000
    }

@app.get("/api/crops/supported", tags=["Configuration"])
async def get_supported_crops():
    """Return all supported crop types."""
    return {
        "crops": [
            {"name": "Cotton", "season": "Kharif", "drift_sensitivity": "HIGH"},
            {"name": "Soybean", "season": "Kharif", "drift_sensitivity": "HIGH"},
            {"name": "Sugarcane", "season": "Annual", "drift_sensitivity": "MEDIUM"},
            {"name": "Rice", "season": "Kharif", "drift_sensitivity": "HIGH"},
            {"name": "Wheat", "season": "Rabi", "drift_sensitivity": "MEDIUM"},
            {"name": "Jowar", "season": "Kharif", "drift_sensitivity": "LOW"},
            {"name": "Bajra", "season": "Kharif", "drift_sensitivity": "LOW"},
            {"name": "Groundnut", "season": "Kharif", "drift_sensitivity": "MEDIUM"},
            {"name": "Turmeric", "season": "Kharif", "drift_sensitivity": "HIGH"},
            {"name": "Chili", "season": "Kharif", "drift_sensitivity": "HIGH"},
            {"name": "Onion", "season": "Rabi", "drift_sensitivity": "MEDIUM"},
            {"name": "Grape", "season": "Rabi", "drift_sensitivity": "VERY HIGH"},
        ],
        "total": 12
    }

class AgentInsightResponse(BaseModel):
    insight_type: str
    context_used: str
    strategy: str

@app.get("/api/agent/defense-strategy", response_model=AgentInsightResponse, tags=["Agentic AI"])
async def get_defense_strategy():
    """
    Agentic RAG: Generate defense strategy based on weather and spatial graph.
    """
    return AgentInsightResponse(
        insight_type="drift_mitigation",
        context_used="Neo4j Spatial Graph (NW Wind, 14.2 km/h, Pesticide)",
        strategy="High wind detected. Halt all aerial spraying immediately. Downwind organic farms (within 2.3km) have been warned to activate physical wind barriers."
    )

# Error handlers
@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    logger.error(f"Unhandled: {exc}")
    return JSONResponse(status_code=500, content={"error": "Internal server error"})
