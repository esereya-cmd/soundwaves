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
docker compose -p soundwave-database-skeleton up -d
docker compose -p soundwave-database-skeleton ps
```

Wait until MySQL shows `healthy`.

The Compose file uses project-generated container names, so this setup can
coexist with an older container named `soundwave-mysql`. If an older database
is already running and occupies port `3306`, stop it before starting this fresh
instance with `docker stop soundwave-mysql`. Stopping preserves its data.
If an older Adminer container is already using port `8080`, stop it with
`docker stop soundwave-adminer` as well.

### 2. Seed the fresh database (Adminer)

Open [http://localhost:8080](http://localhost:8080) and log in with:

| Field | Value |
| --- | --- |
| System | MySQL |
| Server | `db` |
| Username | `soundwave` |
| Password | `soundwave_dev_password` |
| Database | `soundwave` |

Select the `soundwave` database, click **Import**, and import each SQL file
separately in this order. Click **Execute** after each file:

1. `backend-database/database/seeds/002_dev_seed.sql`
2. `backend-database/database/seeds/001_dev_seed.sql`
3. `backend-database/database/scripts/003_map_audio_files.sql`
4. `backend-database/database/seeds/003_playlist_dev_user.sql`

The last file creates the local development account with ID `1001`, which the
Development API uses as the playlist owner. The account is inactive and has no
usable password. SoundWaves does not currently have a login flow; in local
Development mode, you can create playlists without signing in. Do this seed
step only once for a fresh database. The catalog seed files are not all safe to
re-import into a database that already contains their IDs.

### 3. Backend (Terminal 2)

Open a new terminal inside the repository.

Copy and paste:

```bash
cd "$(git rev-parse --show-toplevel)"

dotnet user-secrets set "ConnectionStrings:SoundwavesDatabase" "Server=127.0.0.1;Port=3306;Database=soundwave;User=soundwave;Password=soundwave_dev_password;" --project backend/Soundwaves.Api

dotnet restore backend/Soundwaves.Api
dotnet run --project backend/Soundwaves.Api --launch-profile http
```

Wait until the backend is listening on port `5072`.

### 4. Frontend (Terminal 3)

Open another terminal inside the repository.

Copy and paste:

```bash
cd "$(git rev-parse --show-toplevel)/frontend"
npm ci
npm run dev
```

### 5. Open SoundWaves

Visit [http://localhost:5173](http://localhost:5173).

Search for `demo` or `nova` to confirm the catalog loaded. To create a
playlist, open **My Playlists**, enter a playlist name, and choose **Create**.
The Development API assigns it to the seeded local account automatically; no
login or `user_id` entry is needed.

## Regular Startup

After completing the first-time setup, only follow these steps.

### 1. Database (Terminal 1)

Open Docker Desktop, then run:

```bash
cd "$(git rev-parse --show-toplevel)/backend-database"
docker compose -p soundwave-database-skeleton up -d
docker compose -p soundwave-database-skeleton ps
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
docker compose -p soundwave-database-skeleton stop
```

## Important Notes

- Start in this order: Docker → Backend → Frontend.
- Keep Docker and both application servers running.
- Run all commands from a terminal inside the cloned repository.
- The commands assume a Bash or Zsh terminal.
- Database credentials are for local development only.
- Never commit `.env` files or production credentials.
