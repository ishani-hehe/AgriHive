from fastapi import FastAPI
app = FastAPI(title="AgriHive Backend")
@app.post("/api/hazard/report")
async def report_hazard():
    return {"status": "downwind_farms_alerted", "translation": "Marathi"}
