# Working Hours Calculator

A simple, responsive React + TypeScript + Vite app to calculate your daily working hours and when you're done for the day.

## Features

- Set your daily target (default 8:30 h) in the top right
- Enter start time and lunch break
- Add extra breaks — they push your end time further out
- Live result: projected end time, worked so far, remaining/overtime, progress bar
- English and German UI — auto-detected from the browser, toggleable in the top bar
- Input is saved in the browser (localStorage)
- Responsive layout for mobile, tablet and desktop

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Deploy on CasaOS (Raspberry Pi)

Option A — build directly on the Pi:

```bash
git clone <this-repo>
cd WorkingHoursCalculator
docker compose up -d --build
```

Then open `http://<pi-ip>:8123`.

Option B — import into CasaOS UI:

1. Copy `docker-compose.yml` (adjust the port if needed).
2. In CasaOS: **App Store → Custom Install → Import** (or the "+" in the top-right of the app list) and paste the compose file.
3. CasaOS will build and run the container.

Option C — build the image on your Mac and load it on the Pi (faster Pi, avoids a slow build):

```bash
docker buildx build --platform linux/arm64 -t working-hours-calculator --load .
docker save working-hours-calculator | ssh <pi-user>@<pi-ip> docker load
ssh <pi-user>@<pi-ip> docker run -d --name working-hours-calculator -p 8123:80 --restart unless-stopped working-hours-calculator
```

For a Pi 3 (32-bit OS) use `--platform linux/arm/v7` instead — the `nginx:alpine` and `node:22-alpine` base images support both.

## Stack

- React 19 + TypeScript + Vite
- Multi-stage Dockerfile → static files served by `nginx:alpine`
- No backend; all state lives in the browser
