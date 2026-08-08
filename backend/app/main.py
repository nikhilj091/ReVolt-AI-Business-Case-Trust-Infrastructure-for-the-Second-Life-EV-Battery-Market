from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import batteries, predictions, passport, marketplace, dashboard
from app.database import engine
from app.models import battery

# Create tables
battery.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="ReVolt AI API",
    description="Backend for AI-powered battery health intelligence platform.",
    version="1.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(batteries.router, prefix="/api/v1/batteries", tags=["Batteries"])
app.include_router(predictions.router, prefix="/api/v1/predictions", tags=["Predictions"])
app.include_router(passport.router, prefix="/api/v1/passport", tags=["Passport"])
app.include_router(marketplace.router, prefix="/api/v1/marketplace", tags=["Marketplace"])
app.include_router(dashboard.router, prefix="/api/v1/dashboard", tags=["Dashboard"])

@app.get("/api/v1/health")
def health_check():
    return {"status": "ok", "version": "1.0.0"}
