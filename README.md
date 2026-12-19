# Working Hours Calculator

A simple, responsive React + TypeScript + Vite app to calculate your daily working hours and when you're done for the day.

## Features

- Set your daily target (default 8:30 h) in the top right
- Enter start time and lunch break (as duration or from–to range)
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

Option B — CasaOS Custom Install (uses a prebuilt image from GHCR):

CasaOS Custom Install requires a prebuilt image — it cannot build from source. This repo has a GitHub Action (`.github/workflows/docker.yml`) that builds the image for `amd64` + `arm64` and pushes it to `ghcr.io/benni94/working-hours-calculator:latest` on every push to `main`.

One-time setup:

1. Push to `main` so the action runs (Actions tab → wait for it to go green).
2. On GitHub: **Packages → working-hours-calculator → Package settings → Change visibility → Public** (otherwise CasaOS can't pull without credentials).

Then in CasaOS:

1. **App Store → Custom Install → Import**, paste:

```yaml
name: working-hours-calculator
services:
  working-hours-calculator:
    image: ghcr.io/benni94/working-hours-calculator:latest
    container_name: working-hours-calculator
    ports:
      - "8123:80"
    restart: unless-stopped
    x-casaos:
      envs: []
      ports:
        - container: "80"
          host: "8123"
          protocol: tcp
          desc: "Web UI"
      volumes: []
      hostname: ""
      scheme: http
      index: /
      port_map: "8123"
      title:
        en_us: Working Hours Calculator
        de_de: Arbeitszeitrechner
      description:
        en_us: Calculate daily working hours and your end of work
        de_de: Tägliche Arbeitszeit und Feierabend berechnen
      icon: ""
```

2. Fill the confirmation step: WebUI = `http`, port `8123`, path `/`; no volumes; port mapping `8123 → 80`.
3. Open `http://<pi-ip>:8123`. To update: push to `main`, then in CasaOS pull/reinstall the app to get `:latest`.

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
