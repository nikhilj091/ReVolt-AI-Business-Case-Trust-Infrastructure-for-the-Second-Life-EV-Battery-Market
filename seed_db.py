import os
import sys

# Add backend to path so we can import from app
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "backend")))

from app.database import SessionLocal, engine
from app.models import battery as models
from app.services.prediction_service import predict_soh, predict_rul
from app.services.risk_service import assess_risk
from app.services.recommendation_service import assign_grade, recommend_application
from app.services.pricing_service import estimate_price
from app.schemas.battery import BatteryCreate
import uuid

def seed():
    # Ensure tables exist
    models.Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    
    # Clear existing
    db.query(models.MarketplaceListing).delete()
    db.query(models.Passport).delete()
    db.query(models.Prediction).delete()
    db.query(models.Battery).delete()
    db.commit()
    
    # Mock some batteries
    mock_batteries = [
        {"oem": "Nissan", "model": "Leaf 40kWh", "cyc": 1245, "cap": 36.8},
        {"oem": "Tesla", "model": "Model 3 LR", "cyc": 820, "cap": 71.0},
        {"oem": "Chevy", "model": "Bolt 60kWh", "cyc": 2100, "cap": 42.1},
        {"oem": "Ford", "model": "Mach-E 75kWh", "cyc": 450, "cap": 72.3},
        {"oem": "Nissan", "model": "Leaf 30kWh", "cyc": 1800, "cap": 18.2}
    ]
    
    for mb in mock_batteries:
        b_id = f"BAT-{str(uuid.uuid4())[:8].upper()}"
        
        # 1. Create Battery
        db_bat = models.Battery(
            battery_id=b_id,
            manufacturer=mb["oem"],
            model=mb["model"],
            chemistry="Lithium-ion (NMC)",
            nominal_capacity_ah=80.0,  # rough
            current_capacity_ah=(mb["cap"] / 40.0) * 80.0, # scaled mock
            cycle_count=mb["cyc"],
            temperature=25.0,
            internal_resistance=0.015,
            cell_voltage_min=3.2,
            cell_voltage_max=4.1,
            cell_voltage_delta=0.9,
            voltage=360.0,
            current=10.0,
            charge_rate=1.0,
            discharge_rate=1.0
        )
        db.add(db_bat)
        
        # 2. Run Predictions using the schema so we can use existing logic
        bat_schema = BatteryCreate(
            battery_id=b_id,
            manufacturer=mb["oem"],
            model=mb["model"],
            chemistry="Lithium-ion (NMC)",
            nominal_capacity_ah=80.0,
            current_capacity_ah=(mb["cap"] / 40.0) * 80.0,
            cycle_count=mb["cyc"],
            temperature=25.0,
            internal_resistance=0.015,
            cell_voltage_min=3.2,
            cell_voltage_max=4.1,
            cell_voltage_delta=0.9,
            voltage=360.0,
            current=10.0,
            charge_rate=1.0,
            discharge_rate=1.0
        )
        
        soh_res = predict_soh(bat_schema)
        rul_res = predict_rul(bat_schema)
        risk_res = assess_risk(bat_schema)
        grade_res = assign_grade(soh_res['soh'], risk_res['level'])
        app_res = recommend_application(soh_res['soh'], rul_res['rul_years'], grade_res['grade'])
        price = estimate_price(soh_res['soh'], rul_res['rul_years'], grade_res['grade'], risk_res['level'])
        
        db_pred = models.Prediction(
            battery_id=b_id,
            soh=soh_res['soh'],
            soh_confidence=soh_res['confidence'],
            rul_cycles=rul_res['rul_cycles'],
            rul_years=rul_res['rul_years'],
            rul_confidence=rul_res['confidence'],
            risk_score=risk_res['score'],
            risk_level=risk_res['level'],
            risk_reasons="|".join(risk_res['reasons']),
            grade=grade_res['grade'],
            grade_reason=grade_res['reason'],
            recommended_application=app_res['application'],
            application_reason=app_res['reason'],
            estimated_value=price,
            model_version="1.0.0"
        )
        db.add(db_pred)
        
        # 3. Create Passport
        db_pass = models.Passport(
            battery_id=b_id,
            qr_code_url=f"https://api.qrserver.com/v1/create-qr-code/?size=150x150&data={b_id}",
            certification_status="PROVISIONAL_AI_VERIFIED"
        )
        db.add(db_pass)
        
        # 4. Create Marketplace Listing
        db_list = models.MarketplaceListing(
            battery_id=b_id,
            price=price,
            status="AVAILABLE"
        )
        db.add(db_list)
        
    db.commit()
    db.close()
    print("Database seeded successfully with mock EV batteries!")

if __name__ == "__main__":
    seed()
