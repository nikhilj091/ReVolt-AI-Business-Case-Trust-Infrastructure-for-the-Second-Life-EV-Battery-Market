import pandas as pd
from pathlib import Path

def clean_synthetic_data(input_file, output_dir):
    input_path = Path(input_file)
    output_dir = Path(output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)
    
    print(f"Loading synthetic data from {input_path}")
    df = pd.read_csv(input_path)
    
    print(f"Initial shape: {df.shape}")
    
    # Check for missing values
    missing = df.isnull().sum().sum()
    print(f"Missing values found: {missing}")
    if missing > 0:
        df = df.dropna()
        print(f"Dropped rows with missing values. New shape: {df.shape}")
        
    # Check for duplicates
    duplicates = df.duplicated().sum()
    print(f"Duplicate rows found: {duplicates}")
    if duplicates > 0:
        df = df.drop_duplicates()
        print(f"Dropped duplicate rows. New shape: {df.shape}")
        
    # Validate negative capacity
    invalid_capacity = df[df['current_capacity_ah'] <= 0]
    print(f"Invalid capacity rows found: {len(invalid_capacity)}")
    if len(invalid_capacity) > 0:
        df = df[df['current_capacity_ah'] > 0]
        
    # Validate temperatures (realistic range -20 to 80 C)
    invalid_temp = df[(df['temperature'] < -20) | (df['temperature'] > 80)]
    print(f"Invalid temperature rows found: {len(invalid_temp)}")
    if len(invalid_temp) > 0:
        df = df[(df['temperature'] >= -20) & (df['temperature'] <= 80)]
    
    output_file = output_dir / "canonical_battery_data.csv"
    if output_file.exists():
        df.to_csv(output_file, mode='a', header=False, index=False)
        print(f"Appended dataset to {output_file}. Final shape: {df.shape}")
    else:
        df.to_csv(output_file, index=False)
        print(f"Cleaned dataset saved to {output_file}. Final shape: {df.shape}")

if __name__ == "__main__":
    input_file = "data/raw/synthetic/synthetic_battery_data.csv"
    output_dir = "data/interim/"
    
    if Path(input_file).exists():
        clean_synthetic_data(input_file, output_dir)
    else:
        print(f"Error: {input_file} not found. Please run generate_synthetic_dataset.py first.")
