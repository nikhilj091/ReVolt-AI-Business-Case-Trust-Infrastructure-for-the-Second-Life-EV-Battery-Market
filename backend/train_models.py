import pandas as pd
import numpy as np
from pathlib import Path
import json
import joblib
from sklearn.ensemble import RandomForestRegressor, IsolationForest
from xgboost import XGBRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
import warnings

warnings.filterwarnings('ignore')

# Configuration
DATA_PATH = Path("data/processed/featured_battery_data.csv")
MODELS_DIR = Path("./models")
FEATURES_PATH = MODELS_DIR / "feature_columns.json"
METRICS_PATH = MODELS_DIR / "model_metrics.json"

FEATURES = [
    'nominal_capacity_ah',
    'temperature',
    'internal_resistance',
    'cell_voltage_min',
    'cell_voltage_max',
    'cell_voltage_delta',
    'voltage',
    'current',
    'charge_rate',
    'discharge_rate',
    'voltage_range',
    'charge_discharge_ratio',
    'cycle_age_interaction',
    'temperature_cycle_interaction',
    'rolling_capacity_change',
    'rolling_resistance_change',
    'temperature_mean',
    'temperature_max',
    'temperature_std',
    'voltage_mean',
    'voltage_std',
    'current_mean',
    'current_std',
    'capacity_retention',
    'capacity_fade',
    'degradation_rate',
    'calendar_age_years',
    'fast_charge_ratio'
]

def load_data():
    print(f"Loading dataset from {DATA_PATH}...")
    df = pd.read_csv(DATA_PATH)
    return df

def train_test_split_by_battery(df, test_size=0.2):
    # Split by battery_id to prevent data leakage
    batteries = df['battery_id'].unique()
    np.random.seed(42)
    np.random.shuffle(batteries)
    
    split_idx = int(len(batteries) * (1 - test_size))
    train_batt = batteries[:split_idx]
    test_batt = batteries[split_idx:]
    
    train_df = df[df['battery_id'].isin(train_batt)]
    test_df = df[df['battery_id'].isin(test_batt)]
    
    print(f"Train size: {len(train_df)} rows ({len(train_batt)} batteries)")
    print(f"Test size: {len(test_df)} rows ({len(test_batt)} batteries)")
    
    return train_df, test_df

def evaluate_model(name, y_true, y_pred):
    mae = mean_absolute_error(y_true, y_pred)
    rmse = np.sqrt(mean_squared_error(y_true, y_pred))
    r2 = r2_score(y_true, y_pred)
    print(f"{name} Evaluation:")
    print(f"  MAE:  {mae:.4f}")
    print(f"  RMSE: {rmse:.4f}")
    print(f"  R2:   {r2:.4f}")
    return {"mae": mae, "rmse": rmse, "r2": r2}

def train_soh_model(train_df, test_df):
    print("\n--- Training SOH Model ---")
    X_train, y_train = train_df[FEATURES], train_df['soh']
    X_test, y_test = test_df[FEATURES], test_df['soh']
    
    # Train XGBoost
    xgb = XGBRegressor(n_estimators=100, learning_rate=0.1, random_state=42)
    xgb.fit(X_train, y_train)
    xgb_preds = xgb.predict(X_test)
    xgb_metrics = evaluate_model("XGBoost SOH", y_test, xgb_preds)
    
    # Train Random Forest
    rf = RandomForestRegressor(n_estimators=100, random_state=42)
    rf.fit(X_train, y_train)
    rf_preds = rf.predict(X_test)
    rf_metrics = evaluate_model("RandomForest SOH", y_test, rf_preds)
    
    # Select best model based on R2
    if xgb_metrics['r2'] > rf_metrics['r2']:
        best_model = xgb
        best_metrics = xgb_metrics
        model_name = "XGBoost"
    else:
        best_model = rf
        best_metrics = rf_metrics
        model_name = "RandomForest"
        
    print(f"Selected SOH Model: {model_name}")
    
    model_path = MODELS_DIR / "soh" / "soh_model.pkl"
    model_path.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(best_model, model_path)
    
    return best_metrics

def train_rul_model(train_df, test_df):
    print("\n--- Training RUL Model ---")
    # RUL is number of remaining cycles
    X_train, y_train = train_df[FEATURES], train_df['rul']
    X_test, y_test = test_df[FEATURES], test_df['rul']
    
    # Train XGBoost
    xgb = XGBRegressor(n_estimators=100, learning_rate=0.05, random_state=42)
    xgb.fit(X_train, y_train)
    xgb_preds = xgb.predict(X_test)
    xgb_metrics = evaluate_model("XGBoost RUL", y_test, xgb_preds)
    
    model_path = MODELS_DIR / "rul" / "rul_model.pkl"
    model_path.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(xgb, model_path)
    
    return xgb_metrics

def train_risk_model(df):
    print("\n--- Training Risk Anomaly Detection Model ---")
    # Use features that might indicate risk
    risk_features = [
        'temperature', 'internal_resistance', 'cell_voltage_delta', 
        'temperature_std', 'voltage_range', 'degradation_rate'
    ]
    
    X = df[risk_features]
    
    # Isolation Forest
    iso_forest = IsolationForest(contamination=0.05, random_state=42)
    iso_forest.fit(X)
    
    model_path = MODELS_DIR / "risk" / "risk_model.pkl"
    model_path.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(iso_forest, model_path)
    
    print("Risk model trained and saved.")

def main():
    if not DATA_PATH.exists():
        print(f"Error: {DATA_PATH} not found.")
        return
        
    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    
    # Save feature columns
    with open(FEATURES_PATH, 'w') as f:
        json.dump(FEATURES, f)
        
    df = load_data()
    train_df, test_df = train_test_split_by_battery(df)
    
    soh_metrics = train_soh_model(train_df, test_df)
    rul_metrics = train_rul_model(train_df, test_df)
    train_risk_model(df) # Anomaly detection uses all data for fitting
    
    metrics = {
        "soh": soh_metrics,
        "rul": rul_metrics
    }
    
    with open(METRICS_PATH, 'w') as f:
        json.dump(metrics, f, indent=4)
        
    print("\nAll models trained and saved successfully.")

if __name__ == "__main__":
    main()
