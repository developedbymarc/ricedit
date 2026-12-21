# Welcome to your Ricedit 👋

This is a university project made in [Expo](https://expo.dev) -- created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

Ricedit is a mobile app for discovering Linux desktop setups and saving the ones you want to try later at
your desktop.
- It’s a structured, filterable take on [r/unixporn](https://www.reddit.com/r/unixporn/).
- Each post has a distro, DE/WM, shell, terminal, a short description, and a link to the full dotfiles repo.
- Saved setups go into a “Try Later” queue, similar to YouTube’s Watch Later.
- Users leave “worked / didn’t work on my machine” reports instead of free-text comments.

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

3. Configure the backend and mobile API URL as described below.

## Currently implemented features

- First-run walkthrough (shown once) and a Welcome screen.
- Users can sign-up, sign-in, reset/change their passwords.
- Users can view a feed of setups with search and filters (distro, DE/WM, shell).
- Setup details include description, tags, a selectable thumbnail, and an “Open repo” button.
- Users can create, edit, and delete their own setups, with a delete confirmation.
- Try Later queue: save a setup with a status (to try, tried, keeper) and change it later.
- Compatibility reports: verdict (worked, needed tweaks, broke), your distro, and a summary under every post representing the sum of verdicts as “4 worked, 1 broke”.
- Profile with your posts, your queue, edit profile, and logout.
- Frontend handling for empty, no-results, loading, and error states.

## Backend development

The backend uses Express, Prisma, PostgreSQL, and Mailpit for local password-reset email:

1. Copy `backend/.env.example` to `backend/.env`, then set `ACCESS_TOKEN_SECRET` and `REFRESH_TOKEN_SECRET` to independent random secrets (for example, generate each with `openssl rand -base64 48`).
2. Start the backend services from the repository root:

   ```bash
   podman compose --env-file .env -f backend/compose.yaml up --build
   ```

   The app container applies Prisma migrations on startup. Mailpit's inbox is available at `http://localhost:8025`.
3. Copy `mobile/.env.example` to `mobile/.env`. Set `EXPO_PUBLIC_API_URL` to the backend URL reachable from the simulator/device (a physical device needs the development machine's LAN address, not `localhost`), then start Expo. For thumbnails, set `S3_PUBLIC_HOST` in `backend/.env` to the LAN IP or DNS hostname reachable from that device; do not use `localhost` for a physical device. `S3_PUBLIC_ENDPOINT` supplies the URL scheme and externally published S3 port (default `http://localhost:8333`).

The mobile app sends HTTP-only access and refresh cookies with credentialed requests; it does not persist or send bearer tokens. For web, set `CORS_ORIGIN` to the exact Expo web origin.

The API includes `GET /options`; `POST /auth/sign-up`, `sign-in`, `refresh`, `log-out`, `reset-password`, `confirm-password-reset`, and `change-password`; `GET/PATCH /profile`, `GET /profile/:userId`, and `GET /profile/queue`; plus setup CRUD, browsing filters, queue mutations, and report filtering/creation under `/setup`. Setup create/update requests may include a `thumbnail` image; lookup options are seeded by migrations and read from the database.

JSON API responses use the mobile `TActionResult` shape: successes return `{ "success": true, "data": ... }`, and failures return `{ "success": false, "error": "..." }`.

## Limitations

The API and core account, profile, setup, queue, report, and thumbnail flows are backed by PostgreSQL and S3-compatible object storage.

## AI / LLM usage disclosure

In this project AI was used to set a style guide, folder structure, and explain concepts.

AI was used to assist with the backend API and mobile integration implementation.

## Phase 1 Submission

[Tagged release](https://github.com/developedbymarc/ricedit/releases/tag/phase-1)
