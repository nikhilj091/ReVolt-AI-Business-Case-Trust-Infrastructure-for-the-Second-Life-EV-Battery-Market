from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class BatteryBase(BaseModel):
    battery_id: str
    manufacturer: str
    model: str
    chemistry: str
    nominal_capacity_ah: float
    current_capacity_ah: float
    cycle_count: int
    temperature: float
    internal_resistance: float
    cell_voltage_min: float
    cell_voltage_max: float
    cell_voltage_delta: float
    voltage: float
    current: float
    charge_rate: float
    discharge_rate: float

class BatteryCreate(BatteryBase):
    pass

class Battery(BatteryBase):
    id: int
    status: str
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True
