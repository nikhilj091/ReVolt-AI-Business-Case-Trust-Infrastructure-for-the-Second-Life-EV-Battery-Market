def estimate_price(soh: float, rul_years: float, grade: str, risk_level: str, original_value: float = 10000.0) -> float:
    # MVP transparent pricing formula
    
    if grade == "RECYCLE" or risk_level == "HIGH":
        # Scrap value
        return 200.0
        
    capacity_factor = 1.0 # Base
    health_factor = soh / 100.0
    
    # Life factor: penalize if less than 3 years, max out around 10
    life_factor = min(1.0, rul_years / 10.0) 
    if rul_years < 3:
        life_factor *= 0.5
        
    # Grade modifier
    grade_modifier = {
        "A": 1.0,
        "B": 0.8,
        "C": 0.5
    }.get(grade, 0.1)
    
    # Base estimated value
    estimated_value = original_value * capacity_factor * health_factor * life_factor * grade_modifier
    
    return round(max(200.0, estimated_value), 2)
