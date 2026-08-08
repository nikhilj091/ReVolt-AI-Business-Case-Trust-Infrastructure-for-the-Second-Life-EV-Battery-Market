from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from app.schemas.battery import Battery
from app.schemas.prediction import Prediction

class MarketplaceListingBase(BaseModel):
    battery_id: str
    price: float
    status: str = "AVAILABLE"

class MarketplaceListingCreate(MarketplaceListingBase):
    pass

class MarketplaceListing(MarketplaceListingBase):
    id: int
    listed_at: datetime

    class Config:
        from_attributes = True

class MarketplaceListingDetailed(BaseModel):
    listing: MarketplaceListing
    battery: Battery
    prediction: Prediction
