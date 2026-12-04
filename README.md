# SoundWaves

## Prerequisites

Install the following before getting started:

- Git
- Node.js 24 and npm
- .NET 10 SDK
- Docker Desktop

Clone the repository and open it in your terminal.

## First-Time Setup

### 1. Database (Terminal 1)

Open Docker Desktop and wait until it is running.

Copy and paste:

```bash
cd "$(git rev-parse --show-toplevel)/backend-database"
[ -f .env ] || cp .env.example .env
docker compose up -d
docker compose ps
```

Wait until MySQL shows `healthy`.

### 2. Backend (Terminal 2)

Open a new terminal inside the repository.

Copy and paste:

```bash
cd "$(git rev-parse --show-toplevel)"

dotnet user-secrets set "ConnectionStrings:SoundwavesDatabase" "Server=127.0.0.1;Port=3306;Database=soundwave;User=soundwave;Password=soundwave_dev_password;" --project backend/Soundwaves.Api

dotnet restore backend/Soundwaves.Api
dotnet run --project backend/Soundwaves.Api --launch-profile http
```

Wait until the backend is listening on port `5072`.

### 3. Frontend (Terminal 3)

Open another terminal inside the repository.

Copy and paste:

```bash
cd "$(git rev-parse --show-toplevel)/frontend"
npm ci
npm run dev
```

### 4. Open SoundWaves

Visit [http://localhost:5173](http://localhost:5173).

## Regular Startup

After completing the first-time setup, only follow these steps.

### 1. Database (Terminal 1)

Open Docker Desktop, then run:

```bash
cd "$(git rev-parse --show-toplevel)/backend-database"
docker compose up -d
docker compose ps
```

Wait until MySQL shows `healthy`.

### 2. Backend (Terminal 2)

```bash
cd "$(git rev-parse --show-toplevel)"
dotnet run --project backend/Soundwaves.Api --launch-profile http
```

### 3. Frontend (Terminal 3)

```bash
cd "$(git rev-parse --show-toplevel)/frontend"
npm run dev
```

### 4. Open SoundWaves

Visit [http://localhost:5173](http://localhost:5173).

## Local URLs

| Service     | URL                                   |
| ----------- | ------------------------------------- |
| SoundWaves  | http://localhost:5173                 |
| Backend API | http://localhost:5072                 |
| OpenAPI     | http://localhost:5072/openapi/v1.json |
| Adminer     | http://localhost:8080                 |

## Shutdown

Press `Ctrl+C` in the backend and frontend terminals.

To stop the database:

```bash
cd "$(git rev-parse --show-toplevel)/backend-database"
docker compose stop
```

## Important Notes

- Start in this order: Docker → Backend → Frontend.
- Keep Docker and both application servers running.
- Run all commands from a terminal inside the cloned repository.
- The commands assume a Bash or Zsh terminal.
- Database credentials are for local development only.
- Never commit `.env` files or production credentials.
