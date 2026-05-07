"""
app.py — FastAPI REST API server (port 5000).
Replaces the previous Flask implementation.
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional

from dataset_generator import generate_dataset
from train             import train_model
from dff_simulator     import run_simulation

app = FastAPI(title="DFF Voltage Stability API")

# ── CORS ──────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Models ────────────────────────────────────────────────────────────────────
class SimulateRequest(BaseModel):
    mode: Optional[str] = "droop"
    cycles: Optional[int] = 200
    seed: Optional[int] = 42

# ── Root ──────────────────────────────────────────────────────────────────────
@app.get("/")
async def index():
    return {
        "message": "DFF Voltage Stability API (FastAPI) is running",
        "endpoints": [
            "/api/health",
            "/api/generate-dataset",
            "/api/train",
            "/api/simulate",
            "/api/comparison",
            "/api/architecture"
        ],
        "frontend": "http://localhost:5173"
    }

# ── Health ────────────────────────────────────────────────────────────────────
@app.get("/api/health")
async def health():
    return {"status": "ok", "service": "DFF Voltage Stability API"}

# ── Dataset ───────────────────────────────────────────────────────────────────
@app.post("/api/generate-dataset")
async def api_generate_dataset():
    try:
        _, _, stats = generate_dataset(save=True)
        return {"success": True, "stats": stats}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ── Train ─────────────────────────────────────────────────────────────────────
@app.post("/api/train")
async def api_train():
    try:
        history = train_model()
        return {"success": True, "history": history}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ── Simulate ──────────────────────────────────────────────────────────────────
@app.post("/api/simulate")
async def api_simulate(req: SimulateRequest):
    try:
        records = run_simulation(mode=req.mode, n_cycles=req.cycles, seed=req.seed)
        return {"success": True, "cycles": records}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ── Comparison data ───────────────────────────────────────────────────────────
@app.get("/api/comparison")
async def api_comparison():
    return [
        {"technique": "Conventional DFF",  "detection": "None",       "reaction": "Post-fault", "errorRate": 35, "leadTime": 0,   "noise": 2, "luts": 0},
        {"technique": "Comparator-based",  "detection": "Threshold",  "reaction": "Post-fault", "errorRate": 15, "leadTime": 0,   "noise": 5, "luts": 20},
        {"technique": "Proposed DL System","detection": "Conv1D+LSTM","reaction": "Pre-fault",  "errorRate": 0,  "leadTime": 100, "noise": 9, "luts": 160},
    ]

# ── Architecture metadata ─────────────────────────────────────────────────────
@app.get("/api/architecture")
async def api_architecture():
    return [
        {"id": "vdd",   "label": "VDD Supply",     "sub": "Voltage source",   "color": "#6366f1"},
        {"id": "ro",    "label": "Ring Oscillator", "sub": "Voltage sensor",   "color": "#8b5cf6"},
        {"id": "dl",    "label": "DL Predictor",    "sub": "Conv1D + LSTM",    "color": "#0ea5e9"},
        {"id": "dff",   "label": "32×8 DFF Array",  "sub": "Memory storage",   "color": "#f59e0b"},
        {"id": "lkgr",  "label": "LKGR Rectifier",  "sub": "Fault correction", "color": "#22c55e"},
        {"id": "out",   "label": "Safe Output",      "sub": "Error-free data",  "color": "#10b981"},
    ]

if __name__ == "__main__":
    import uvicorn
    print("Starting DFF Voltage Stability API (FastAPI) on http://localhost:5000")
    uvicorn.run(app, host="0.0.0.0", port=5000)
