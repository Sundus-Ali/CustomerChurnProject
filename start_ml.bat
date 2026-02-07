@echo off
echo ============================================
echo   TELCO CHURN PREDICTION SYSTEM - STARTUP
echo ============================================
echo.

REM Check Python
python --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python is not installed or not in PATH
    pause
    exit /b 1
)

echo [1/4] Installing Python dependencies...
cd ml_pipeline
pip install -r requirements.txt --quiet

echo [2/4] Training ML Models...
python train_models.py

echo [3/4] Starting ML API Server (Port 5001)...
start "ML API Server" cmd /c "python ml_api.py"

echo [4/4] Waiting for ML API to start...
timeout /t 3 /nobreak >nul

echo.
echo ============================================
echo   ML PIPELINE READY!
echo ============================================
echo   ML API: http://localhost:5001
echo.
echo   Now start your backend and frontend:
echo   - Backend:  cd backend && npm run dev
echo   - Frontend: cd frontend && npm run dev
echo ============================================
echo.
pause
