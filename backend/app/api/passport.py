from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.battery import Passport as DBPassport
from app.schemas.passport import Passport, PassportCreate, FullPassportResponse
from app.services.passport_service import generate_qr_code

# We reuse the get_prediction endpoint logic
from app.api.predictions import get_prediction
from app.api.batteries import read_battery

router = APIRouter()

@router.post("/{battery_id}", response_model=Passport)
def issue_passport(battery_id: str, db: Session = Depends(get_db)):
    # Verify battery exists
    battery = read_battery(battery_id, db)
    
    # Generate QR
    qr_url = generate_qr_code(battery_id)
    
    db_passport = DBPassport(
        battery_id=battery_id,
        qr_code_url=qr_url,
        certification_status="PROVISIONAL_AI_VERIFIED"
    )
    
    db.add(db_passport)
    db.commit()
    db.refresh(db_passport)
    
    return db_passport

@router.get("/{battery_id}", response_model=FullPassportResponse)
def get_passport(battery_id: str, db: Session = Depends(get_db)):
    db_passport = db.query(DBPassport).filter(DBPassport.battery_id == battery_id).first()
    if not db_passport:
        raise HTTPException(status_code=404, detail="Passport not found")
        
    battery = read_battery(battery_id, db)
    prediction = get_prediction(battery_id, db)
    
    # Pack risk_reasons correctly
    pred_dict = prediction
    
    return {
        "battery": battery,
        "prediction": pred_dict,
        "passport": db_passport,
        "message": "AI-assisted assessment. Final physical certification requires engineering inspection."
    }
