from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime

class RiskAssessment(BaseModel):
    score: float
    level: str
    reasons: List[str]

class ConfidenceScores(BaseModel):
    soh: float
    rul: float
    risk: float

class PredictionResponse(BaseModel):
    battery_id: str
    soh: float
    rul_years: float
    rul_cycles: float
    risk: RiskAssessment
    grade: str
    recommended_application: str
    estimated_value: float
    confidence: ConfidenceScores
    
class PredictionBase(BaseModel):
    battery_id: str
    soh: float
    soh_confidence: float
    rul_cycles: float
    rul_years: float
    rul_confidence: float
    risk_score: float
    risk_level: str
    risk_reasons: List[str]
    grade: str
    grade_reason: str
    recommended_application: str
    application_reason: str
    estimated_value: float
    model_version: str

class PredictionCreate(PredictionBase):
    pass

class Prediction(PredictionBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True
