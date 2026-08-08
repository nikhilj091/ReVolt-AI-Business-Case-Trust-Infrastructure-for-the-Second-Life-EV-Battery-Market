from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models.battery import Battery as DBBattery
from app.models.battery import Prediction as DBPrediction
from app.schemas.prediction import PredictionResponse, PredictionCreate, Prediction
from app.schemas.battery import BatteryCreate

from app.services.prediction_service import predict_soh, predict_rul
from app.services.risk_service import assess_risk
from app.services.recommendation_service import assign_grade, recommend_application
from app.services.pricing_service import estimate_price

router = APIRouter()

@router.post("/analyze/{battery_id}", response_model=PredictionResponse)
def analyze_battery(battery_id: str, db: Session = Depends(get_db)):
    db_battery = db.query(DBBattery).filter(DBBattery.battery_id == battery_id).first()
    if not db_battery:
        raise HTTPException(status_code=404, detail="Battery not found")
        
    battery_create = BatteryCreate(
        battery_id=db_battery.battery_id,
        manufacturer=db_battery.manufacturer,
        model=db_battery.model,
        chemistry=db_battery.chemistry,
        nominal_capacity_ah=db_battery.nominal_capacity_ah,
        current_capacity_ah=db_battery.current_capacity_ah,
        cycle_count=db_battery.cycle_count,
        temperature=db_battery.temperature,
        internal_resistance=db_battery.internal_resistance,
        cell_voltage_min=db_battery.cell_voltage_min,
        cell_voltage_max=db_battery.cell_voltage_max,
        cell_voltage_delta=db_battery.cell_voltage_delta,
        voltage=db_battery.voltage,
        current=db_battery.current,
        charge_rate=db_battery.charge_rate,
        discharge_rate=db_battery.discharge_rate
    )
    
    soh_result = predict_soh(battery_create)
    rul_result = predict_rul(battery_create)
    risk_result = assess_risk(battery_create)
    
    grade_result = assign_grade(soh_result['soh'], risk_result['level'])
    app_result = recommend_application(soh_result['soh'], rul_result['rul_years'], grade_result['grade'])
    
    value = estimate_price(soh_result['soh'], rul_result['rul_years'], grade_result['grade'], risk_result['level'])
    
    # Save Prediction
    db_prediction = DBPrediction(
        battery_id=battery_id,
        soh=soh_result['soh'],
        soh_confidence=soh_result['confidence'],
        rul_cycles=rul_result['rul_cycles'],
        rul_years=rul_result['rul_years'],
        rul_confidence=rul_result['confidence'],
        risk_score=risk_result['score'],
        risk_level=risk_result['level'],
        risk_reasons="|".join(risk_result['reasons']),
        grade=grade_result['grade'],
        grade_reason=grade_result['reason'],
        recommended_application=app_result['application'],
        application_reason=app_result['reason'],
        estimated_value=value,
        model_version="1.0.0"
    )
    
    # Upsert logic (for simplicity, delete existing if any)
    db.query(DBPrediction).filter(DBPrediction.battery_id == battery_id).delete()
    db.add(db_prediction)
    db.commit()
    
    return {
        "battery_id": battery_id,
        "soh": soh_result['soh'],
        "rul_years": rul_result['rul_years'],
        "rul_cycles": rul_result['rul_cycles'],
        "risk": {
            "score": risk_result['score'],
            "level": risk_result['level'],
            "reasons": risk_result['reasons']
        },
        "grade": grade_result['grade'],
        "recommended_application": app_result['application'],
        "estimated_value": value,
        "confidence": {
            "soh": soh_result['confidence'],
            "rul": rul_result['confidence'],
            "risk": risk_result['confidence']
        }
    }
    
@router.get("/{battery_id}", response_model=Prediction)
def get_prediction(battery_id: str, db: Session = Depends(get_db)):
    pred = db.query(DBPrediction).filter(DBPrediction.battery_id == battery_id).first()
    if not pred:
        raise HTTPException(status_code=404, detail="Prediction not found")
        
    # Unpack risk reasons from string
    pred_dict = pred.__dict__.copy()
    pred_dict['risk_reasons'] = pred.risk_reasons.split("|") if pred.risk_reasons else []
    
    return pred_dict
