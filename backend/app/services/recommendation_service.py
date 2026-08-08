from typing import Dict, Any

def assign_grade(soh: float, risk_level: str) -> Dict[str, str]:
    if risk_level == "HIGH":
        return {"grade": "RECYCLE", "reason": "High safety risk identified."}
        
    if soh >= 90.0 and risk_level == "LOW":
        return {"grade": "A", "reason": "Excellent health and low risk."}
    elif soh >= 80.0 and risk_level != "HIGH":
        return {"grade": "B", "reason": "Good health, suitable for most stationary applications."}
    elif soh >= 70.0 and risk_level != "HIGH":
        return {"grade": "C", "reason": "Moderate degradation, requires refurbishment or restricted use."}
    else:
        return {"grade": "RECYCLE", "reason": "SOH below useful threshold."}

def recommend_application(soh: float, rul_years: float, grade: str) -> Dict[str, str]:
    if grade == "RECYCLE":
        return {"application": "RECYCLE", "reason": "Battery does not meet second-life safety or performance standards."}
        
    scores = {
        "HOME_SOLAR": 0,
        "UPS": 0,
        "TELECOM": 0,
        "FACTORY_BACKUP": 0,
        "EV_CHARGING_SUPPORT": 0
    }
    
    # Home Solar needs long RUL and good SOH
    if soh > 85: scores["HOME_SOLAR"] += 40
    if rul_years > 5: scores["HOME_SOLAR"] += 40
    
    # UPS needs high power capability (inferred from grade A/B)
    if grade in ["A", "B"]: scores["UPS"] += 50
    
    # Telecom is more forgiving on SOH if stable
    if grade in ["B", "C"]: scores["TELECOM"] += 60
    
    # Factory Backup / EV charging needs high capacity
    if soh > 80:
        scores["EV_CHARGING_SUPPORT"] += 30
        scores["FACTORY_BACKUP"] += 30
        
    # Select best
    best_app = max(scores, key=scores.get)
    
    reasons = {
        "HOME_SOLAR": "High remaining capacity and expected life makes it ideal for daily deep cycling.",
        "UPS": "Good overall health suitable for reliable emergency power.",
        "TELECOM": "Stable degradation profile suitable for steady telecom backup.",
        "FACTORY_BACKUP": "Sufficient capacity for industrial peak shaving.",
        "EV_CHARGING_SUPPORT": "Adequate power retention for buffer charging."
    }
    
    return {
        "application": best_app,
        "reason": reasons.get(best_app, "Matches application requirements based on health profile.")
    }
