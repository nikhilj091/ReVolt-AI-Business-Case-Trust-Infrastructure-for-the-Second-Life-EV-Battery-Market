import pandas as pd
import numpy as np
from pathlib import Path

def engineer_features(input_file, output_file):
    input_path = Path(input_file)
    output_path = Path(output_file)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    
    print(f"Loading data for feature engineering from {input_path}")
    df = pd.read_csv(input_path)
    
    df['timestamp'] = pd.to_datetime(df['timestamp'])
    df = df.sort_values(by=['battery_id', 'cycle_count']).reset_index(drop=True)
    
    print("Engineering features...")
    
    # Baseline features
    df['voltage_range'] = df['cell_voltage_max'] - df['cell_voltage_min']
    df['charge_discharge_ratio'] = df['charge_rate'] / df['discharge_rate'].replace(0, np.nan)
    
    # Interactions
    df['cycle_age_interaction'] = df['cycle_count'] * (df['timestamp'] - df['timestamp'].min()).dt.days
    df['temperature_cycle_interaction'] = df['temperature'] * df['cycle_count']
    
    # Grouped rolling features per battery
    df['rolling_capacity_change'] = df.groupby('battery_id')['current_capacity_ah'].diff(10).fillna(0)
    df['rolling_resistance_change'] = df.groupby('battery_id')['internal_resistance'].diff(10).fillna(0)
    df['temperature_mean'] = df.groupby('battery_id')['temperature'].rolling(10, min_periods=1).mean().reset_index(level=0, drop=True)
    df['temperature_max'] = df.groupby('battery_id')['temperature'].rolling(10, min_periods=1).max().reset_index(level=0, drop=True)
    df['temperature_std'] = df.groupby('battery_id')['temperature'].rolling(10, min_periods=1).std().reset_index(level=0, drop=True).fillna(0)
    
    df['voltage_mean'] = df.groupby('battery_id')['voltage'].rolling(10, min_periods=1).mean().reset_index(level=0, drop=True)
    df['voltage_std'] = df.groupby('battery_id')['voltage'].rolling(10, min_periods=1).std().reset_index(level=0, drop=True).fillna(0)
    
    df['current_mean'] = df.groupby('battery_id')['current'].rolling(10, min_periods=1).mean().reset_index(level=0, drop=True)
    df['current_std'] = df.groupby('battery_id')['current'].rolling(10, min_periods=1).std().reset_index(level=0, drop=True).fillna(0)
    
    # Initial capacity per battery
    init_cap = df.groupby('battery_id')['nominal_capacity_ah'].transform('first')
    df['capacity_retention'] = df['current_capacity_ah'] / init_cap
    df['capacity_fade'] = 1 - df['capacity_retention']
    
    # Degradation rate (slope over last 10 cycles)
    df['degradation_rate'] = (df.groupby('battery_id')['current_capacity_ah'].diff(10) / 10).fillna(0)
    
    # Calendar age in years (approx)
    df['calendar_age_years'] = (df['timestamp'] - df['timestamp'].min()).dt.days / 365.25
    
    # Fast charge ratio (mock logic for fast charge based on charge_rate)
    df['fast_charge_ratio'] = (df['charge_rate'] > 1.0).astype(int)
    
    # Fill NAs
    df.fillna(0, inplace=True)
    
    df.to_csv(output_path, index=False)
    print(f"Feature engineering complete. Saved to {output_path}. Shape: {df.shape}")
    
if __name__ == "__main__":
    input_file = "data/interim/canonical_battery_data.csv"
    output_file = "data/processed/featured_battery_data.csv"
    
    if Path(input_file).exists():
        engineer_features(input_file, output_file)
    else:
        print(f"Error: {input_file} not found. Please run clean_synthetic.py first.")
