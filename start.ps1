# Start the FastAPI Backend in a new window
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; .\venv\Scripts\activate; $env:PYTHONPATH = (Get-Location).Path; uvicorn app.main:app --reload --port 8000"

# Start the Next.js Frontend in a new window
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev"

Write-Host "Both servers are starting up!"
Write-Host "Backend will run on http://localhost:8000"
Write-Host "Frontend will run on http://localhost:3000"
