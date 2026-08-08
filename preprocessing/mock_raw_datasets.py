import pandas as pd
import numpy as np
from pathlib import Path

def create_mock_nasa():
    out_dir = Path("../data/raw/nasa")
    out_dir.mkdir(parents=True, exist_ok=True)
    
    # NASA typically has Cycle, Capacity, Voltage_measured, Temperature_measured, Time
    data = []
    for cycle in range(1, 169):
        data.append({
            "Battery": "B0005",
            "Cycle": cycle,
            "Capacity": max(2.0 - (cycle * 0.005), 1.2), # Starts ~2.0Ah, degrades
            "Voltage_measured": np.random.uniform(3.0, 4.2),
            "Temperature_measured": np.random.uniform(23, 26),
            "Current_measured": np.random.uniform(1.0, 1.5)
        })
    df = pd.DataFrame(data)
    df.to_csv(out_dir / "B0005_mock.csv", index=False)
    print("Created mock NASA raw dataset (B0005_mock.csv)")

def create_mock_calce():
    out_dir = Path("../data/raw/calce")
    out_dir.mkdir(parents=True, exist_ok=True)
    
    # CALCE typically has Cycle_Index, Discharge_Capacity, Internal_Resistance
    data = []
    for cycle in range(1, 500):
        data.append({
            "Test_ID": "CS2_35",
            "Cycle_Index": cycle,
            "Discharge_Capacity": max(1.1 - (cycle * 0.001), 0.7),
            "Internal_Resistance": np.random.uniform(0.015, 0.025),
            "Test_Time_s": cycle * 3600
        })
    df = pd.DataFrame(data)
    df.to_csv(out_dir / "CS2_35_mock.csv", index=False)
    print("Created mock CALCE raw dataset (CS2_35_mock.csv)")

if __name__ == "__main__":
    print("Generating raw mock datasets to substitute for authenticated downloads...")
    create_mock_nasa()
    create_mock_calce()
    print("Done. Proceed to write adapters.")
