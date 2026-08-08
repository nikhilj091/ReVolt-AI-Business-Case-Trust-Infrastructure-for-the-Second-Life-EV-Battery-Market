import os
from pathlib import Path

def create_structure():
    base = Path("C:/Users/26nik/Downloads/Projects/prozict/revolt-ai")
    
    dirs = [
        "backend/app/models",
        "backend/app/schemas",
        "backend/app/api",
        "backend/app/services",
        "backend/app/ml/models",
        "backend/app/ml/preprocessing",
        "backend/app/ml/inference",
        "backend/app/ml/training",
        "backend/app/utils",
        "data/raw",
        "data/interim",
        "data/processed",
        "data/external",
        "notebooks",
        "preprocessing",
        "models/soh",
        "models/rul",
        "models/risk",
        "frontend",
        "tests"
    ]
    
    for d in dirs:
        (base / d).mkdir(parents=True, exist_ok=True)
        # Create an __init__.py in Python packages
        if d.startswith("backend/app") or d == "preprocessing" or d == "tests":
            (base / d / "__init__.py").touch(exist_ok=True)

    print("Project structure created successfully.")

if __name__ == "__main__":
    create_structure()
