# DevOps App (Frontend + Node/Express + MongoDB)

Aplicación demo para la práctica final de DevOps:
- **Frontend** HTML/JS simple.
- **Backend** Node.js + Express + Mongoose.
- **Base de datos** MongoDB (Docker).
- **Pruebas** (opcional) con Jest + Supertest.
- **CI/CD** con GitHub Actions (build + test + build de imagen Docker).
- **Despliegue local** con Docker Compose.

## Arquitectura

Frontend ⇄ Backend (Express) ⇄ MongoDB  
Comunicación HTTP (REST) y driver Mongoose para persistencia.

## Endpoints
- `GET /api/health` → estado del servicio y conexión a Mongo.
- `GET /api/saludo` → devuelve el saludo desde MongoDB (crea uno por defecto si no existe).
- `POST /api/saludo` → `{ "mensaje": "..." }` actualiza/crea el saludo.

## Requisitos
- Node.js 18+ y npm
- Docker Desktop (opcional pero recomendado)
- Git

## Quickstart (sin Docker)
```bash
# 1) Levantar MongoDB (Docker)
docker run -d --name devops-mongo -p 27017:27017 mongo:6

# 2) Backend
cd backend
npm install
npm start   # API en http://localhost:3000

# 3) Frontend (servidor estático opcional)
cd ../frontend
npx http-server -p 8080
# Abrir http://localhost:8080
