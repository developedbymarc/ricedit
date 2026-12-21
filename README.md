# Ricedit

Ricedit is a mobile app for discovering Linux desktop setups and saving ones you want to try later on your desktop. It is a structured, filterable take on [r/unixporn](https://www.reddit.com/r/unixporn/): posts include a distro, DE/WM, shell, terminal, description, and dotfiles repository link. Users can save setups to a “Try Later” queue and leave “worked / needed tweaks / broke” compatibility reports.

## Requirements

- Node.js 24 (used by the backend container) and npm
- Podman Compose or Docker Compose
- Expo Go on a physical Android/iOS device, or an Android emulator/iOS simulator
- `openssl` to generate local token secrets (optional)

## Run locally

### Configure the backend and database

From the repository root, copy the backend example to the root `.env` file. Compose reads this file; it does not automatically load `backend/.env`.

```bash
cp backend/.env.example .env
```

Set `ACCESS_TOKEN_SECRET` and `REFRESH_TOKEN_SECRET` to different values. Generate each with `openssl rand -base64 48` and paste the output into `.env`. For a physical device, replace `S3_PUBLIC_HOST=localhost` and the host in `S3_PUBLIC_ENDPOINT` with the development machine's LAN IP or reachable DNS name, for example `http://192.168.1.25:8333`. This lets setup thumbnails load on the device.

Start the backend, PostgreSQL, Mailpit, and S3-compatible SeaweedFS storage:

```bash
podman compose --env-file .env -f backend/compose.yaml up --build -d
podman compose --env-file .env -f backend/compose.yaml logs -f app
```

Use `docker compose` instead of `podman compose` if using Docker. The image build installs backend dependencies and runs `npm run db:generate` to generate the Prisma Client. On app startup, the container runs `npm run db:deploy` to apply the checked-in migrations to PostgreSQL. PostgreSQL and thumbnail data are persisted under `backend/dev/appdata/`. The local password-reset inbox is at [http://localhost:8025](http://localhost:8025).

For manual database/client operations from `backend/`, first copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL` to a reachable PostgreSQL database. The example URL uses the Compose PostgreSQL service's published port (`localhost:5433`). Then run:

```bash
npm ci
npm run db:generate
npm run db:deploy
```

### Install and start Expo

In another terminal:

```bash
cd mobile
cp .env.example .env
npm ci
npx expo start
```

Set `EXPO_PUBLIC_API_URL` in `mobile/.env` to the backend address reachable from the app. Use:

- Physical device: `http://<your-computer-LAN-IP>:3000`; device and computer should be on the same network, and the computer firewall must allow the connection.
- Default Android Studio emulator: `http://10.0.2.2:3000`.
- iOS simulator: `http://localhost:3000`.

Restart Expo after changing `.env` so the URL is reloaded. `localhost` on a physical device refers to the device itself, not the development computer. If testing Expo web, set `CORS_ORIGIN` in the root `.env` to the exact web origin (usually `http://localhost:8081`), then restart the backend.

### Create test accounts

Use **Create account** in the app to register two accounts with different email addresses. Registration does not automatically sign the user in, so sign in with the new credentials after registration. Use accounts you control and do not commit real credentials. The backend requires a username of 2–24 characters, a valid email address, a password of 6–128 characters, and matching password confirmation.

## Implemented features

- First-run walkthrough and Welcome screen.
- Registration, sign-in, logout, change password, and email-code password reset (Mailpit for local development).
- Searchable setup feed with distro, DE/WM, shell, and terminal filters.
- Setup detail view, description, tags, selectable thumbnail, and repository link.
- Create, edit, and delete your own setups, with delete confirmation.
- “Try Later” queue with to-try, tried, and keeper statuses.
- Compatibility reports with worked, needed-tweaks, or broke verdicts, a distro and note, plus aggregate summaries.
- Profile, own posts and queue, profile editing, and other users' public profiles.
- Loading, empty, no-results, and error states.

## Data model and API notes

- **Prisma relationship:** `User` has many `Setup` records. Each `Setup` belongs to one `User` through `Setup.ownerId`; the foreign key is declared by `owner @relation(fields: [ownerId], references: [id])`.
- **API route and validation:** `POST /setup` requires an authenticated user and validates the submitted setup with a strict Zod schema. The title must be 3–60 characters, description 10–300 characters, repo URL a valid HTTP(S) URL, and each lookup value non-empty and at most 128 characters. Unknown JSON fields are rejected. Thumbnail uploads are optional and limited to supported image MIME types and 10 MB.
- **Token verification and ownership:** Authenticated requests carry HTTP-only access and refresh cookies. Middleware verifies the access JWT, then checks the corresponding access-token database record, user ID, revocation status, and expiry before setting `req.user`. Setup update and delete queries include both the requested setup ID and `req.user.id` as owner. A non-owner receives `404 Setup not found`.
- **Shared mobile login state:** `AppDataProvider` loads the current user from `GET /profile` and stores the current user ID in shared app data. `AuthProvider` exposes that user through React context to screens and features. API requests send cookies with `credentials: "include"`; expired access sessions are refreshed and retried. The app does not store bearer tokens in AsyncStorage. Only the walkthrough flag is stored locally.

The API is mounted at the backend root (`/auth`, `/options`, `/profile`, `/setup`). JSON results use `{ "success": true, "data": ... }` or `{ "success": false, "error": "..." }`.

## Testing environment

Tested on a **physical Android device** using **Expo Go** and **Expo SDK 58.0.25**.

## Known limitations

- The local Compose stack is for development: Mailpit captures password reset emails, and SeaweedFS provides local S3-compatible image storage. Production email and object-storage services are not configured here.
- Testing requires the API and storage services to be reachable from the device; `localhost` is not a reachable host address from a physical device.

## AI / LLM usage disclosure

AI was used to help develop the style guide and folder structure, explain concepts, and assist with backend API and mobile integration implementation.

## Phase 1 submission

[Tagged release](https://github.com/developedbymarc/ricedit/releases/tag/phase-1)

## Phase 2 submission

_WIP_
