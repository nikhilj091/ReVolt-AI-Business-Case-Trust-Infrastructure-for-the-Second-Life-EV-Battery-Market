from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models.battery import Battery, Prediction

router = APIRouter()

@router.get("/stats")
def get_dashboard_stats(db: Session = Depends(get_db)):
    total_assets = db.query(func.count(Battery.id)).scalar() or 0
    total_cycles = db.query(func.sum(Battery.cycle_count)).scalar() or 0
    
    # Pass rate: SOH >= 80
    passed_assets = db.query(func.count(Prediction.id)).filter(Prediction.soh >= 80.0).scalar() or 0
    pass_rate = (passed_assets / total_assets * 100) if total_assets > 0 else 0.0

    # Recent certifications
    recent = db.query(Prediction, Battery).join(Battery, Prediction.battery_id == Battery.battery_id)\
               .order_by(Prediction.created_at.desc()).limit(6).all()
    
    recent_certifications = []
    for pred, bat in recent:
        recent_certifications.append({
            "battery_id": bat.battery_id,
            "manufacturer": bat.manufacturer,
            "model": bat.model,
            "soh": pred.soh,
            "created_at": str(pred.created_at) if pred.created_at else None
        })
        
    # Fleet SOH distribution
    predictions = db.query(Prediction.soh).all()
    soh_distribution = [
        {"name": "90-100%", "count": sum(1 for p in predictions if p.soh >= 90)},
        {"name": "80-90%", "count": sum(1 for p in predictions if p.soh >= 80 and p.soh < 90)},
        {"name": "70-80%", "count": sum(1 for p in predictions if p.soh >= 70 and p.soh < 80)},
        {"name": "<70%", "count": sum(1 for p in predictions if p.soh < 70)},
    ]
        
    return {
        "kpis": {
            "total_assets": total_assets,
            "pass_rate": round(pass_rate, 1),
            "total_cycles": total_cycles,
            "co2_offset_t": int(total_assets * 0.05) # mock heuristic
        },
        "recent_certifications": recent_certifications,
        "soh_distribution": soh_distribution
    }
