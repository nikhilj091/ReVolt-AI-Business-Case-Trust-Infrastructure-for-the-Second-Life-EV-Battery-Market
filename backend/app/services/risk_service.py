import joblib
import pandas as pd
from typing import Dict, Any, List
from app.schemas.battery import BatteryCreate
import os

MODELS_DIR = os.getenv("MODELS_DIR", "./models")
risk_model = None

def load_risk_model():
    global risk_model
    try:
        if risk_model is None:
            risk_model = joblib.load(os.path.join(MODELS_DIR, "risk", "risk_model.pkl"))
        return True
    except:
        return False

def assess_risk(battery: BatteryCreate) -> Dict[str, Any]:
    # Rule-based screening combined with model anomaly detection
    reasons = []
    score = 0.0
    level = "LOW"
    
    # 1. Temperature checks
    if battery.temperature > 50:
        score += 40
        reasons.append("Critical high temperature")
    elif battery.temperature > 40:
        score += 20
        reasons.append("Elevated temperature")
        
    # 2. Voltage checks
    if battery.cell_voltage_delta > 0.1:
        score += 30
        reasons.append(f"High cell voltage imbalance ({battery.cell_voltage_delta}V)")
        
    # 3. Resistance
    if battery.internal_resistance > 0.05:
        score += 20
        reasons.append("High internal resistance")
        
    # Model check
    if load_risk_model():
        df = pd.DataFrame([battery.model_dump()])
        # Provide features matching training: 
        # ['temperature', 'internal_resistance', 'cell_voltage_delta', 'temperature_std', 'voltage_range', 'degradation_rate']
        # Mock missing for single input
        df['temperature_std'] = 0.0
        df['voltage_range'] = df['cell_voltage_max'] - df['cell_voltage_min']
        df['degradation_rate'] = (1 - (df['current_capacity_ah'] / df['nominal_capacity_ah'])) / (df['cycle_count'] + 1)
        
        X_risk = df[['temperature', 'internal_resistance', 'cell_voltage_delta', 'temperature_std', 'voltage_range', 'degradation_rate']]
        
        anomaly = risk_model.predict(X_risk)[0] # -1 for anomaly, 1 for normal
        
        if anomaly == -1:
            score += 30
            reasons.append("AI anomaly detection flagged abnormal behavior")
            
    # Determine level
    if score >= 60:
        level = "HIGH"
    elif score >= 30:
        level = "MEDIUM"
    else:
        if len(reasons) == 0:
            reasons.append("All parameters within normal operating ranges")
            
    # Cap score
    score = min(100.0, score)
    confidence = 0.90 if load_risk_model() else 0.70
    
    return {
        "score": score,
        "level": level,
        "reasons": reasons,
        "confidence": confidence
    }
