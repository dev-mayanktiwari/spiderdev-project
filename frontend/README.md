# frontend

React + Vite UI for the link shortener.

## Run

The backend needs to be up first (`cd ../backend && npm run dev`, with MongoDB
reachable at `MONGO_URI`). Then:

```sh
npm install
npm run dev
```

Open http://localhost:5173.

## Configuration

`/api` is proxied to `http://localhost:3000` by `vite.config.js`, so no CORS
round-trip happens in dev. Two env vars override that:

| Variable           | Default                 | What it does                              |
| ------------------ | ----------------------- | ----------------------------------------- |
| `VITE_API_URL`     | `/api`                  | API origin, when not using the dev proxy  |
| `VITE_SHORT_BASE`  | `http://localhost:3000` | Where short links resolve — the backend's `BASE_URL` |

Set them in `frontend/.env` for a build that talks to a deployed backend:

```
VITE_API_URL=https://links.example.com/api
VITE_SHORT_BASE=https://links.example.com
```

## What talks to what

| UI                    | Endpoint                          |
| --------------------- | --------------------------------- |
| Sign in / create account | `POST /api/auth/login`, `/register` |
| Shorten field         | `POST /api/links`                 |
| Link list             | `GET /api/links`                  |
| Delete                | `DELETE /api/links/:id`           |

The JWT is kept in `localStorage` and sent as `Authorization: Bearer …`. A 401
from any call signs the user out rather than showing an error.
