from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models.battery import MarketplaceListing as DBListing
from app.schemas.marketplace import MarketplaceListing, MarketplaceListingCreate, MarketplaceListingDetailed
from app.api.batteries import read_battery
from app.api.predictions import get_prediction

router = APIRouter()

@router.post("/", response_model=MarketplaceListing)
def create_listing(listing: MarketplaceListingCreate, db: Session = Depends(get_db)):
    # Verify battery
    read_battery(listing.battery_id, db)
    
    db_listing = DBListing(**listing.model_dump())
    db.add(db_listing)
    db.commit()
    db.refresh(db_listing)
    return db_listing

@router.get("/", response_model=List[MarketplaceListing])
def get_listings(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(DBListing).filter(DBListing.status == "AVAILABLE").offset(skip).limit(limit).all()

@router.get("/{battery_id}", response_model=MarketplaceListingDetailed)
def get_listing_detailed(battery_id: str, db: Session = Depends(get_db)):
    listing = db.query(DBListing).filter(DBListing.battery_id == battery_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
        
    battery = read_battery(battery_id, db)
    prediction = get_prediction(battery_id, db)
    
    return {
        "listing": listing,
        "battery": battery,
        "prediction": prediction
    }
