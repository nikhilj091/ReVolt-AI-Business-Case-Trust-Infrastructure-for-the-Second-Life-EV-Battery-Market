# ReVolt AI 🔋 

**AI-powered second-life EV battery health intelligence, certification, valuation, and marketplace platform.**

> **Built for a 12-hour hackathon demonstration.**

ReVolt AI solves the core problem of **TRUST** in the secondary EV battery market. 
It acts as a decision-support and battery intelligence platform that clearly distinguishes:
1. **AI predictions** (State of Health, Remaining Useful Life, Risk Assessment)
2. **Hardware specifications** (Diagnostic data from telemetry)
3. **Business recommendations** (Application matching & Valuations)
4. **Certification & Passport generation** (Immutable asset tracking)

---

## 🚀 Key Features

* **Analysis Studio:** Upload raw EV battery telemetry (.csv, .json, .mat). The AI (Scikit-Learn Random Forest & XGBoost) instantly calculates SOH (State of Health) and RUL (Remaining Useful Life).
* **Digital Battery Passports:** Auto-generated, immutable digital records with QR codes that prove the AI-certified condition of the asset.
* **B2B Marketplace:** A clean, enterprise-grade Ledger where buyers can securely purchase secondary assets for specific use cases (e.g., Grid Storage, Backup Power, Micro-mobility).
* **Enterprise UX:** A premium, data-dense, black-and-gray interface inspired by top-tier CRM and FinTech dashboards.

## 🛠️ Technology Stack

**Frontend**
* Next.js 15 (React 19)
* Tailwind CSS (Custom Dark Mode "App Shell" layout)
* Framer Motion (Transitions)
* Lucide React (Icons)

**Backend**
* FastAPI (Python 3.11+)
* SQLite (SQLAlchemy ORM)
* Scikit-Learn & XGBoost (Predictive Modeling)
* Pandas & Numpy (Data Processing)

## 🏎️ Getting Started (Local Development)

### 1. Backend (FastAPI & ML)

```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt

# Seed the database with mock AI data for the demo
set PYTHONPATH=%cd%
python ../seed_db.py

# Run the server (runs on http://localhost:8000)
uvicorn app.main:app --reload
```

### 2. Frontend (Next.js)

```bash
cd frontend
npm install
npm run dev
# App runs on http://localhost:3000
```

## 🎥 Hackathon Demo Flow

1. **Dashboard:** Start at the Home Dashboard (`/`). Explain the ReVolt Ledger and fleet overview.
2. **Analyze:** Go to the Analysis Studio (`/analyze`). Drag and drop the sample NASA B0005 dataset. Watch the AI models run and generate a passport.
3. **Passport:** Land on the generated Digital Passport (`/passport/[id]`). Show the predicted SOH, RUL, Grade, and Risk Assessment. Point out the model confidence scores.
4. **Marketplace:** Navigate to the Marketplace (`/marketplace`). Show how certified batteries are listed with fair market valuations for buyers.

---
*Disclaimer: ReVolt AI is a decision-support tool. It does not physically certify batteries or guarantee hardware safety.*
