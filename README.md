# Intelligent Web Dashboard

A full-stack AI web app: React + Flask + MongoDB.

## Features
- Sentiment analysis (VADER) with Web Speech API microphone
- Image classification (dominant colour demo)
- Chart.js dashboard (bar + line charts)
- Prediction history table
- Docker Compose setup
- Deployable to Render (backend) + Vercel (frontend)

## Local Setup

### Backend
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
pip install -r requirements.txt
flask --app app run --debug --port 5000
```

### Frontend
```bash
cd frontend
npm install
npm run dev      # http://localhost:5173
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | Health check |
| POST | /api/sentiment | Analyse text sentiment |
| GET | /api/predictions | List saved predictions |
| GET | /api/stats | Sentiment counts for charts |
| POST | /api/classify | Classify uploaded image |

## Docker
```bash
docker compose up --build
# Frontend: http://localhost:8080
# Backend:  http://localhost:5000
```

## Deployment
- Backend → Render.com (set MONGO_URI, DB_NAME, FRONTEND_ORIGIN)
- Frontend → Vercel (set VITE_API_URL)

## Live URLs
- Frontend: https://fullstack-ai-app.vercel.app
- Backend: https://fullstack-ai-app-2iiq.onrender.com

## Screenshots
_TODO – add screenshots here_
