import joblib
import pandas as pd
from typing import Dict, Any
from app.schemas.battery import BatteryCreate
import os
from pathlib import Path

# Resolve MODELS_DIR relative to this file's location (app/services/prediction_service.py -> ../../../models)
DEFAULT_MODELS_DIR = str((Path(__file__).parent.parent.parent.parent / "models").resolve())
MODELS_DIR = os.getenv("MODELS_DIR", DEFAULT_MODELS_DIR)

# We use global variables to cache models in memory
soh_model = None
rul_model = None
features_list = None

def load_models():
    global soh_model, rul_model, features_list
    try:
        if soh_model is None:
            soh_model = joblib.load(os.path.join(MODELS_DIR, "soh", "soh_model.pkl"))
        if rul_model is None:
            rul_model = joblib.load(os.path.join(MODELS_DIR, "rul", "rul_model.pkl"))
        if features_list is None:
            import json
            with open(os.path.join(MODELS_DIR, "feature_columns.json"), "r") as f:
                features_list = json.load(f)
        return True
    except Exception as e:
        print(f"Error loading models: {e}")
        return False

def engineer_features_single(battery: BatteryCreate) -> pd.DataFrame:
    # A simplified single-record feature engineering to match training
    # For a real system, we'd need historical data for rolling windows
    # For MVP, we mock the rolling/interaction features from single point
    
    data = battery.model_dump()
    df = pd.DataFrame([data])
    
    import numpy as np
    
    # Baseline features
    df['voltage_range'] = df['cell_voltage_max'] - df['cell_voltage_min']
    df['charge_discharge_ratio'] = df['charge_rate'] / np.where(df['discharge_rate'] == 0, 1.0, df['discharge_rate'])
    
    # Interactions
    df['cycle_age_interaction'] = df['cycle_count'] * 365 # Assume 1 cycle per day approximation
    df['temperature_cycle_interaction'] = df['temperature'] * df['cycle_count']
    
    # Mock rolling features (since we only have 1 row)
    df['rolling_capacity_change'] = 0.0
    df['rolling_resistance_change'] = 0.0
    df['temperature_mean'] = df['temperature']
    df['temperature_max'] = df['temperature']
    df['temperature_std'] = 0.0
    df['voltage_mean'] = df['voltage']
    df['voltage_std'] = 0.0
    df['current_mean'] = df['current']
    df['current_std'] = 0.0
    
    df['capacity_retention'] = df['current_capacity_ah'] / df['nominal_capacity_ah']
    df['capacity_fade'] = 1 - df['capacity_retention']
    df['degradation_rate'] = df['capacity_fade'] / np.where(df['cycle_count'] == 0, 1, df['cycle_count'])
    
    df['calendar_age_years'] = df['cycle_count'] / 365.25
    df['fast_charge_ratio'] = np.where(df['charge_rate'] > 1.0, 1, 0)
    
    df.fillna(0, inplace=True)
    return df

def predict_soh(battery: BatteryCreate) -> Dict[str, float]:
    if not load_models():
        return {"soh": 0.0, "confidence": 0.0}
        
    df = engineer_features_single(battery)
    # Ensure columns match training
    X = df[features_list]
    
    # Prediction
    soh_pred = soh_model.predict(X)[0]
    
    # Clamp
    soh_pred = max(0.0, min(100.0, soh_pred))
    
    # Mock confidence based on tree variance if RF, but for MVP just heuristic
    confidence = 0.95 - (abs(100 - soh_pred) / 1000)
    
    return {"soh": round(float(soh_pred), 2), "confidence": round(confidence, 2)}

def predict_rul(battery: BatteryCreate) -> Dict[str, float]:
    if not load_models():
        return {"rul_cycles": 0.0, "rul_years": 0.0, "confidence": 0.0}
        
    df = engineer_features_single(battery)
    X = df[features_list]
    
    rul_cycles = rul_model.predict(X)[0]
    rul_cycles = max(0.0, rul_cycles)
    
    # Convert cycles to years assuming 300 cycles per year
    rul_years = rul_cycles / 300.0
    
    confidence = 0.85
    
    return {
        "rul_cycles": round(float(rul_cycles), 1),
        "rul_years": round(float(rul_years), 2),
        "confidence": round(confidence, 2)
    }
