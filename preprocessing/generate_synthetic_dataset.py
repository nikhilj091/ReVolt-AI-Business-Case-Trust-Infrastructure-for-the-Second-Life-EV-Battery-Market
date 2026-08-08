import pandas as pd
import numpy as np
from pathlib import Path
import os
import random
from datetime import datetime, timedelta

def generate_battery_cycles(battery_id, num_cycles, initial_capacity_ah, base_temp, risk_factor=0.0):
    records = []
    
    current_capacity = initial_capacity_ah
    degradation_rate = np.random.uniform(0.0001, 0.0003) * (1 + risk_factor)
    internal_res = np.random.uniform(0.01, 0.02)
    
    start_date = datetime(2023, 1, 1) + timedelta(days=random.randint(0, 100))
    
    for cycle in range(1, num_cycles + 1):
        # Capacity fade (slightly non-linear)
        capacity_fade = current_capacity * degradation_rate * (1 + (cycle/num_cycles)*0.1)
        current_capacity = max(current_capacity - capacity_fade, initial_capacity_ah * 0.5)
        
        # SOH calculation
        soh = (current_capacity / initial_capacity_ah) * 100
        
        # RUL (assuming 80% EOL)
        eol_capacity = initial_capacity_ah * 0.8
        remaining_capacity_to_fade = max(0, current_capacity - eol_capacity)
        est_cycles_left = remaining_capacity_to_fade / (capacity_fade if capacity_fade > 0 else 0.001)
        
        # Temperature fluctuations
        temp_variation = np.random.normal(0, 2)
        if risk_factor > 0 and cycle > num_cycles * 0.7:
            # Introduce high temperature anomalies for risky batteries
            temp_variation += np.random.normal(5, 5) * risk_factor
            
        temperature = base_temp + temp_variation
        
        # Resistance growth
        internal_res += np.random.uniform(0.00001, 0.00005) * (1 + risk_factor * 2)
        
        # Voltage simulation (min, max, delta)
        v_max = np.random.uniform(4.1, 4.2)
        v_min = np.random.uniform(2.8, 3.1)
        
        if risk_factor > 0:
            cell_v_delta = np.random.uniform(0.05, 0.3)
        else:
            cell_v_delta = np.random.uniform(0.01, 0.05)
            
        # Time progression
        days_passed = cycle * random.uniform(0.5, 2.0)
        timestamp = start_date + timedelta(days=days_passed)
        
        record = {
            "battery_id": battery_id,
            "timestamp": timestamp.strftime("%Y-%m-%d %H:%M:%S"),
            "cycle_count": cycle,
            "nominal_capacity_ah": initial_capacity_ah,
            "current_capacity_ah": round(current_capacity, 4),
            "soh": round(soh, 2),
            "rul": round(est_cycles_left, 1),
            "temperature": round(temperature, 2),
            "internal_resistance": round(internal_res, 5),
            "cell_voltage_min": round(v_min, 3),
            "cell_voltage_max": round(v_max, 3),
            "cell_voltage_delta": round(cell_v_delta, 3),
            "voltage": round((v_max + v_min)/2, 3),
            "current": round(np.random.normal(2.0, 0.5), 2),
            "charge_rate": round(np.random.uniform(0.5, 1.5), 2),
            "discharge_rate": round(np.random.uniform(0.5, 2.0), 2),
            "source_dataset": "synthetic"
        }
        records.append(record)
        
    return records

def create_dataset():
    output_dir = Path("../data/raw/synthetic")
    output_dir.mkdir(parents=True, exist_ok=True)
    
    print("Generating synthetic EV battery dataset...")
    
    all_data = []
    
    # 10 Healthy batteries
    for i in range(1, 11):
        cycles = random.randint(300, 800)
        cap = random.choice([50.0, 60.0, 75.0])
        data = generate_battery_cycles(f"SYN-H-{i:03d}", cycles, cap, base_temp=25.0, risk_factor=0.0)
        all_data.extend(data)
        
    # 5 Degraded batteries (older, lower capacity)
    for i in range(1, 6):
        cycles = random.randint(800, 1500)
        cap = random.choice([40.0, 50.0])
        data = generate_battery_cycles(f"SYN-D-{i:03d}", cycles, cap, base_temp=30.0, risk_factor=0.2)
        all_data.extend(data)
        
    # 3 High Risk batteries (high temp, voltage delta)
    for i in range(1, 4):
        cycles = random.randint(500, 1000)
        cap = 60.0
        data = generate_battery_cycles(f"SYN-R-{i:03d}", cycles, cap, base_temp=35.0, risk_factor=0.8)
        all_data.extend(data)
        
    df = pd.DataFrame(all_data)
    
    output_path = output_dir / "synthetic_battery_data.csv"
    df.to_csv(output_path, index=False)
    
    print(f"Generated {len(df)} records across {df['battery_id'].nunique()} batteries.")
    print(f"Saved to {output_path}")

if __name__ == "__main__":
    create_dataset()
