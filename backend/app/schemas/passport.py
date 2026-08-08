from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from app.schemas.battery import Battery
from app.schemas.prediction import Prediction

class PassportBase(BaseModel):
    battery_id: str
    qr_code_url: str
    certification_status: str

class PassportCreate(PassportBase):
    pass

class Passport(PassportBase):
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class FullPassportResponse(BaseModel):
    battery: Battery
    prediction: Prediction
    passport: Passport
    message: str = "AI-assisted assessment. Final physical certification requires engineering inspection."
