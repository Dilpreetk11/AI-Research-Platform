@echo off
echo Starting AI Research Agent...

start "Backend Server" cmd /k "cd backend && ("C:\Users\Ekta\AppData\Local\Programs\Python\Python313\python.exe" -m uvicorn main:app --port 8000 --reload || echo Failed to start backend. && pause)"

echo Waiting for backend to start...
timeout /t 5

start "Frontend App" cmd /k "cd frontend && npm run dev"

echo System running!
echo Backend: http://localhost:8000
echo Frontend: http://localhost:3000
