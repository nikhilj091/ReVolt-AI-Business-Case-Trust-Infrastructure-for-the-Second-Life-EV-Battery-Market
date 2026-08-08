from fastapi import APIRouter, Depends, HTTPException, File, UploadFile
import pandas as pd
import json
import uuid
import io
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models.battery import Battery as DBBattery
from app.schemas.battery import Battery, BatteryCreate

router = APIRouter()

@router.post("/upload", response_model=Battery)
async def upload_battery_data(file: UploadFile = File(...), db: Session = Depends(get_db)):
    # Read file content
    content = await file.read()
    filename = file.filename.lower()
    
    try:
        if filename.endswith('.csv'):
            df = pd.read_csv(io.BytesIO(content))
        elif filename.endswith('.json'):
            df = pd.read_json(io.BytesIO(content))
        else:
            # Fallback mock for unsupported formats (like .mat in demo)
            df = pd.DataFrame()
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Could not parse file: {str(e)}")

    # Extract metrics or use defaults (mocking extraction for missing columns)
    battery_id = f"BAT-{str(uuid.uuid4())[:6].upper()}"
    
    # We try to get averages if columns exist, otherwise mock
    def get_val(col_names, default):
        for col in col_names:
            if col in df.columns:
                return float(df[col].mean())
        return default

    mock_data = {
        "battery_id": battery_id,
        "manufacturer": "Tesla", # Defaulting string
        "model": "Model Y",
        "chemistry": "Lithium-ion (NMC)",
        "nominal_capacity_ah": get_val(["nominal_capacity", "Capacity"], 82.0),
        "current_capacity_ah": get_val(["current_capacity", "capacity_ah"], 75.5),
        "cycle_count": int(get_val(["cycle", "cycle_count", "Cycle_Index"], 650)),
        "temperature": get_val(["temperature", "temp", "Temperature_measured"], 28.5),
        "internal_resistance": get_val(["internal_resistance", "resistance", "Re"], 0.014),
        "cell_voltage_min": get_val(["cell_voltage_min", "vmin"], 3.5),
        "cell_voltage_max": get_val(["cell_voltage_max", "vmax"], 4.15),
        "cell_voltage_delta": get_val(["cell_voltage_delta", "vdelta"], 0.65),
        "voltage": get_val(["voltage", "Voltage_measured"], 375.0),
        "current": get_val(["current", "Current_measured"], 12.0),
        "charge_rate": get_val(["charge_rate", "crate"], 1.2),
        "discharge_rate": get_val(["discharge_rate", "drate"], 1.5)
    }

    battery_create = BatteryCreate(**mock_data)
    db_battery = DBBattery(**battery_create.model_dump())
    db.add(db_battery)
    db.commit()
    db.refresh(db_battery)
    
    return db_battery

@router.post("/", response_model=Battery)
def create_battery(battery: BatteryCreate, db: Session = Depends(get_db)):
    db_battery = DBBattery(**battery.model_dump())
    db.add(db_battery)
    db.commit()
    db.refresh(db_battery)
    return db_battery

@router.get("/", response_model=List[Battery])
def read_batteries(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    batteries = db.query(DBBattery).offset(skip).limit(limit).all()
    return batteries

@router.get("/{battery_id}", response_model=Battery)
def read_battery(battery_id: str, db: Session = Depends(get_db)):
    battery = db.query(DBBattery).filter(DBBattery.battery_id == battery_id).first()
    if battery is None:
        raise HTTPException(status_code=404, detail="Battery not found")
    return battery
