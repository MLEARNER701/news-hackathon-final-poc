#!/bin/bash

echo "========================================"
echo "  News to Action - PoC 실행"
echo "========================================"
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "[ERROR] Python이 설치되어 있지 않습니다."
    echo "Python 3.11 이상을 설치해주세요."
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "[ERROR] Node.js가 설치되어 있지 않습니다."
    echo "Node.js 18 이상을 설치해주세요."
    exit 1
fi

echo "[1/4] Backend 가상환경 설정 중..."
cd backend
if [ ! -d "venv" ]; then
    python3 -m venv venv
fi
source venv/bin/activate
pip install -r requirements.txt -q

echo "[2/4] Backend 서버 시작 중..."
uvicorn app.main:app --reload --port 8000 &
BACKEND_PID=$!

echo "[3/4] Frontend 의존성 설치 중..."
cd ../frontend
if [ ! -d "node_modules" ]; then
    npm install
fi

echo "[4/4] Frontend 서버 시작 중..."
npm run dev &
FRONTEND_PID=$!

echo ""
echo "========================================"
echo "  서버가 시작되었습니다!"
echo "========================================"
echo ""
echo "  Backend:  http://localhost:8000"
echo "  Frontend: http://localhost:3000"
echo "  API Docs: http://localhost:8000/docs"
echo ""
echo "  브라우저에서 http://localhost:3000 을 열어주세요."
echo "========================================"
echo ""
echo "종료하려면 Ctrl+C를 누르세요."

# Wait for both processes
wait $BACKEND_PID $FRONTEND_PID
