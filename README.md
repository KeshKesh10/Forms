# Forms Project

A full-stack signup app with a controlled form and category filtering. Data is persisted to DynamoDB Local when available, with resilient API startup behavior in Docker.

## What it does

- Signup Form: Collects name, email, phone, and category.
- Real-time Validation: Field-level errors are shown as the user types.
- Submit Gating: Submit is disabled until the form is valid.
- Async Save UX: READY, SAVING, SUCCESS, and ERROR states are shown in the UI.
- Delayed Write: API simulates a 5-second save delay before persistence.
- Category Filtering: Uses DynamoDB GSI (category-index) for filtered queries.
- Signups List: Existing and newly created signups are displayed and refreshed.

## Project structure

```text
Forms/
|-- api/                 Express API (Node 20 in Docker)
|   |-- src/
|   |   |-- app.js       GET /health, GET|POST /api/signups
|   |   |-- server.js
|   |   |-- db.js
|   |   |-- validation.js
|   |   `-- registrationRepository.js
|   |-- Dockerfile
|   `-- package.json
|-- ui/                  React + Vite client
|   |-- src/
|   |   |-- App.jsx
|   |   |-- api.js
|   |   |-- App.css
|   |   `-- index.css
|   |-- Dockerfile
|   `-- package.json
|-- docker-compose.yml
`-- README.md
```

## API endpoints

| Method | Path | Description |
|---|---|---|
| GET | /health | Health check |
| GET | /api/signups | List all signups (optional ?category= filter) |
| POST | /api/signups | Save a new signup (5 s simulated delay) |

## Prerequisites

- Node.js 20+
- npm
- Docker Desktop
- On Windows with WSL: enable Docker Desktop WSL integration in Settings -> Resources -> WSL Integration.

## Important note

There is no package.json in the repository root. Run npm commands from subfolders:

| Folder | Commands |
|---|---|
| api/ | npm install, npm start, npm test |
| ui/ | npm install, npm run dev, npm run build |

## Run the project

### 1. Start backend services with Docker

From repository root:

```bash
docker compose up -d --build
```

This starts:

- DynamoDB Local on http://localhost:8000
- DynamoDB Admin on http://localhost:8001
- Express API on http://localhost:3002
- Vite UI on http://localhost:5173

Verify services:

```bash
docker compose ps
```

### 2. Access the app

- UI: http://localhost:5173
- API health: http://localhost:3002/health

## First-time setup (without Docker)

```bash
cd ui && npm install
cd ../api && npm install
```

## Run API without Docker

Ensure DynamoDB Local is reachable first, then:

```bash
cd api
npm start
```

If needed, set environment variables for local run:

- DYNAMODB_ENDPOINT (default: http://dynamodb:8000 in container)
- AWS_REGION
- AWS_ACCESS_KEY_ID
- AWS_SECRET_ACCESS_KEY
- TABLE_NAME

## Run tests

```bash
cd api
npm test
```

Current suites cover API route behavior and repository behavior.

## Build client

```bash
cd ui
npm run build
```

Output is written to ui/dist.

## Stop project

```bash
docker compose down
```

## Troubleshooting

### ENOENT: no such file or directory ... Forms/package.json

You ran npm from repository root. Run npm from api/ or ui/.

### API cannot connect to DynamoDB

```bash
docker compose ps
docker compose logs api --tail 120
docker compose logs dynamodb --tail 120
docker compose down
docker compose up -d --build
```

### Failed to fetch in browser

- Confirm API is up: http://localhost:3002/health
- Check API logs: docker compose logs api --tail 120
- Ensure UI is opened at http://localhost:5173

### Docker command not found in WSL

Enable Docker Desktop WSL integration in Docker Desktop settings.

## Default URLs

| Service | URL |
|---|---|
| Client (dev) | http://localhost:5173 |
| API | http://localhost:3002 |
| DynamoDB Local | http://localhost:8000 |
| DynamoDB Admin | http://localhost:8001 |

## Notes about your guide

You mentioned a registration-gate flow with POST /api/auth/register and a different folder layout (APIs/client). This repository currently uses api/ui and implements the signup form flow and signups endpoints listed above.