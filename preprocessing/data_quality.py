import pandas as pd
from pathlib import Path

def check_data_quality(input_file, output_report):
    input_path = Path(input_file)
    output_path = Path(output_report)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    
    print(f"Running data quality checks on {input_path}")
    df = pd.read_csv(input_path)
    
    report = []
    
    def add_issue(check_name, count, details=""):
        report.append({
            "Check": check_name,
            "Violations": count,
            "Details": details
        })

    # Missing values
    missing = df.isnull().sum()
    total_missing = missing.sum()
    add_issue("Missing Values", total_missing, "Count across all columns")
    
    # Duplicate records
    duplicates = df.duplicated().sum()
    add_issue("Duplicate Records", duplicates)
    
    # Impossible temperatures
    bad_temp = df[(df['temperature'] < -30) | (df['temperature'] > 80)].shape[0]
    add_issue("Impossible Temperatures", bad_temp, "Outside -30 to 80 C")
    
    # Negative capacity
    neg_cap = df[df['current_capacity_ah'] < 0].shape[0]
    add_issue("Negative Capacity", neg_cap)
    
    # Invalid SOH
    invalid_soh = df[(df['soh'] < 0) | (df['soh'] > 120)].shape[0]
    add_issue("Invalid SOH", invalid_soh, "Outside 0-120 range")
    
    # Negative cycle count
    neg_cycle = df[df['cycle_count'] < 0].shape[0]
    add_issue("Negative Cycle Count", neg_cycle)
    
    # Create report dataframe
    report_df = pd.DataFrame(report)
    report_df.to_csv(output_path, index=False)
    
    print(f"Data quality report saved to {output_path}")
    print(report_df.to_string(index=False))

if __name__ == "__main__":
    input_file = "../data/processed/featured_battery_data.csv"
    output_report = "../data/processed/data_quality_report.csv"
    
    if Path(input_file).exists():
        check_data_quality(input_file, output_report)
    else:
        print(f"Error: {input_file} not found.")
