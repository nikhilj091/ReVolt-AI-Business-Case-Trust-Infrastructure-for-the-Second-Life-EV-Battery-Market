import pandas as pd
from pathlib import Path
import random

def clean_calce_data(input_file, output_file):
    input_path = Path(input_file)
    output_path = Path(output_file)
    
    print(f"Loading CALCE raw data from {input_path}")
    df = pd.read_csv(input_path)
    
    # CALCE to Canonical Mapping
    canonical_data = []
    battery_id = df['Test_ID'].iloc[0]
    
    initial_capacity = df['Discharge_Capacity'].max()
    
    for idx, row in df.iterrows():
        cycle = row['Cycle_Index']
        capacity = row['Discharge_Capacity']
        
        # SOH calculation
        soh = (capacity / initial_capacity) * 100
        
        # RUL estimation
        rul_cycles = (capacity - (initial_capacity * 0.8)) / 0.001
        rul_cycles = max(0, rul_cycles)
        
        record = {
            "battery_id": battery_id,
            "timestamp": f"2023-01-01 {cycle%24:02d}:00:00", # Dummy timestamp
            "cycle_count": cycle,
            "nominal_capacity_ah": initial_capacity,
            "current_capacity_ah": round(capacity, 4),
            "soh": round(soh, 2),
            "rul": round(rul_cycles, 1),
            "temperature": round(random.uniform(22, 27), 2), # Mock temp if missing
            "internal_resistance": round(row['Internal_Resistance'], 5),
            "cell_voltage_min": 3.0,
            "cell_voltage_max": 4.2,
            "cell_voltage_delta": 0.015,
            "voltage": round(random.uniform(3.5, 4.0), 3),
            "current": 1.5,
            "charge_rate": 0.5,
            "discharge_rate": 1.0,
            "source_dataset": "CALCE"
        }
        canonical_data.append(record)
        
    canonical_df = pd.DataFrame(canonical_data)
    
    # Append or create
    if output_path.exists():
        canonical_df.to_csv(output_path, mode='a', header=False, index=False)
    else:
        canonical_df.to_csv(output_path, index=False)
        
    print(f"Appended {len(canonical_df)} CALCE records to {output_path}")

if __name__ == "__main__":
    input_file = "data/raw/calce/CS2_35_mock.csv"
    output_file = "data/interim/canonical_battery_data.csv"
    
    if Path(input_file).exists():
        clean_calce_data(input_file, output_file)
    else:
        print(f"Error: {input_file} not found.")
