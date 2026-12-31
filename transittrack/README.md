# TransitTrack

Restaurant food-waste tracking application built with **React Native (Expo TypeScript)**, **Python FastAPI**, **Supabase (PostgreSQL + Auth)**, and **SQLite (`expo-sqlite`)** for offline-first logging.

## Project Structure

- `transittrack/frontend/` — Expo TypeScript mobile app
- `transittrack/backend/` — Python FastAPI REST API + `supabase/schema.sql`

## Backend Setup (`transittrack/backend/`)

1. Install Python 3.11+.
2. Copy `.env.example` to `.env` and set `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`.
3. Run `transittrack/backend/supabase/schema.sql` in your Supabase SQL Editor.
4. Start the server:
   ```powershell
   cd transittrack\backend
   .\start.ps1
   ```
   Health check: `GET http://localhost:8000/health`

## Frontend Setup (`transittrack/frontend/`)

1. Copy `.env.example` to `.env` and set `EXPO_PUBLIC_API_URL=http://localhost:8000`.
2. Install dependencies and start Expo:
   ```powershell
   cd transittrack\frontend
   npm.cmd install
   npx.cmd expo start
   ```

## Android Build (Expo EAS)

Configured in `transittrack/frontend/eas.json`:
- **APK (`preview`)**:
  ```powershell
  cd transittrack\frontend
  npx.cmd eas-cli login
  npx.cmd eas-cli build --platform android --profile preview
  ```
- **AAB (`production`)**:
  ```powershell
  npx.cmd eas-cli build --platform android --profile production
  ```
