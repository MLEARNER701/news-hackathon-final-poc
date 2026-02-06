@echo off
echo ========================================
echo   News to Action - PoC 실행
echo ========================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python이 설치되어 있지 않습니다.
    echo Python 3.11 이상을 설치해주세요.
    pause
    exit /b 1
)

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js가 설치되어 있지 않습니다.
    echo Node.js 18 이상을 설치해주세요.
    pause
    exit /b 1
)

echo [1/4] Backend 가상환경 설정 중...
cd backend
if not exist "venv" (
    python -m venv venv
)
call venv\Scripts\activate.bat
pip install -r requirements.txt -q

echo [2/4] Backend 서버 시작 중...
start "Backend Server" cmd /k "cd /d %~dp0backend && call venv\Scripts\activate.bat && python -m uvicorn app.main:app --reload --port 8000"

echo [3/4] Frontend 의존성 설치 중...
cd ..\frontend
if not exist "node_modules" (
    npm install
)

echo [4/4] Frontend 서버 시작 중...
start "Frontend Server" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo ========================================
echo   서버가 시작되었습니다!
echo ========================================
echo.
echo   Backend:  http://localhost:8000
echo   Frontend: http://localhost:3000
echo   API Docs: http://localhost:8000/docs
echo.
echo   브라우저에서 http://localhost:3000 을 열어주세요.
echo ========================================

timeout /t 5
start http://localhost:3000

pause
