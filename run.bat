@echo off
REM Windows batch script to run the application

echo ====================================
echo EEZYbot ARM MK2 - Sanal Kontrol
echo ====================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Python is not installed or not in PATH
    exit /b 1
)

REM Create virtual environment if it doesn't exist
if not exist "venv" (
    echo Creating virtual environment...
    python -m venv venv
)

REM Activate virtual environment
echo Activating virtual environment...
call venv\Scripts\activate.bat

REM Install requirements
echo Installing requirements...
pip install -r requirements.txt --quiet

REM Start backend
echo.
echo Starting backend server...
echo Access the application at: http://localhost:5000
echo.
echo Press Ctrl+C to stop the server.
echo.

cd backend
python app.py
