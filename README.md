# Pokédex — Dockerised React App with HTTPS (Nginx)

A React Pokédex app served over **HTTPS on port 443** via an Nginx reverse proxy, containerised with a multi-stage Docker build.

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18 + Vite |
| API | [PokéAPI](https://pokeapi.co/) |
| Container build | Docker multi-stage |
| Reverse proxy / TLS | Nginx |
| Orchestration | Docker Compose |

---

## Project Structure

```
pokedex/
├── src/
│   ├── components/
│   │   ├── App.jsx
│   │   ├── PokemonList.jsx
│   │   └── PokemonDetail.jsx
│   ├── styles/
│   │   └── global.css
│   └── index.jsx
├── nginx/
│   └── nginx.conf          # Reverse proxy: SSL termination + HTTP→HTTPS redirect
├── certs/                  # Generated — NOT committed to git
│   ├── selfsigned.crt
│   └── selfsigned.key
├── index.html
├── vite.config.js
├── package.json
├── Dockerfile              # Multi-stage: builder (Node) + runner (Nginx)
├── nginx-app.conf          # Nginx config baked into the app image
├── docker-compose.yml
├── generate-certs.sh       # openssl helper script
├── .dockerignore
└── .gitignore
```

---

## How to Run

### Prerequisites
- Docker ≥ 24 and Docker Compose v2
- `openssl` installed locally (for cert generation)

---

### Step 1 — Generate the Self-Signed TLS Certificate

```bash
chmod +x generate-certs.sh
./generate-certs.sh
```

This creates `certs/selfsigned.crt` and `certs/selfsigned.key`.

> ⚠️ The `certs/` folder is git-ignored. Re-generate on each fresh clone.

---

### Step 2 — Build & Start

```bash
docker compose up --build
```

Docker Compose will:
1. Build the React app (`npm ci && npm run build`)
2. Copy the `dist/` folder into an Nginx image (app container, internal port 80)
3. Start the Nginx proxy container on ports **80** and **443**

---

### Step 3 — Open the App

```
https://localhost
```

Because the certificate is **self-signed**, your browser will show a security warning.  
Click **Advanced → Proceed to localhost** to continue.

HTTP requests to `http://localhost` are automatically redirected to HTTPS.

---

## Dockerfile Walkthrough

```dockerfile
# Stage 1 — Builder (Node 20 Alpine)
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci                    # clean install (uses lockfile)
COPY . .
RUN npm run build             # outputs to /app/dist

# Stage 2 — Runner (Nginx Alpine)
FROM nginx:1.27-alpine AS runner
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx-app.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
```

Only the compiled static files are copied — no Node.js, no source code, no `node_modules` in the final image.

---

## Nginx Architecture

```
Browser
  │
  ├── :80  ──→  301 redirect to https://
  │
  └── :443 ──→  [proxy container — TLS termination]
                      │
                      └── http://app:80  ──→  [app container — React static files]
```

### `nginx/nginx.conf` (Reverse Proxy)
- Listens on **:80** — redirects all traffic to HTTPS
- Listens on **:443 ssl** — terminates TLS with the self-signed cert
- Proxies requests to the `app` service on port 80
- Sets `X-Forwarded-*` headers so the app knows the original protocol

### `nginx-app.conf` (App Container)
- Listens on **:80**
- Serves the static React build
- Handles React Router with `try_files $uri /index.html`

---

## TLS Certificate Details

Generated with:
```bash
openssl req -x509 -nodes -newkey rsa:2048 -days 365 \
  -keyout certs/selfsigned.key \
  -out certs/selfsigned.crt \
  -subj "/CN=localhost" \
  -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"
```

For production, replace with a certificate from Let's Encrypt or a trusted CA.

---

## Development (without Docker)

```bash
npm install
npm run dev
# App runs at http://localhost:5173
```

---

## Stopping

```bash
docker compose down
```
