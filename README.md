# GiftLink

GiftLink connects people giving away household items with people who can use them.
Visitors can browse and search items. Registered users can comment and edit their profile.

| Folder | What it is |
|---|---|
| `giftlink-backend` | Node.js and Express REST API, MongoDB, JWT authentication |
| `giftlink-frontend` | React app, served by nginx, which forwards `/api` to the backend |
| `sentiment` | Service that labels comments positive, neutral or negative using `natural` |
| `deploy` | Kubernetes manifest and deployment script |
| `scripts` | User story and evidence scripts |

## Run it with Docker

```bash
echo "JWT_SECRET=$(openssl rand -hex 32)" > .env
docker compose up -d --build
docker compose exec backend node util/import-mongo/index.js
```

Open http://localhost:8080.

## Deploy it (IBM Skills Network Cloud IDE)

```bash
bash deploy/deploy.sh
kubectl port-forward service/giftlink-frontend 8080:8080
```

Then launch the application on port 8080. MongoDB has no persistent volume in this
setup, so its data is lost if the pod restarts.

## API

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/gifts` | List items |
| GET | `/api/gifts/:id` | Show one item |
| POST | `/api/gifts/:id/comments` | Comment (login required) |
| GET | `/api/search?name=&category=&condition=&age_years=` | Search |
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/me` | Show your profile (login required) |
| PUT | `/api/auth/update` | Update your name (login required) |

## Checks

```bash
npm ci && npm run lint
cd giftlink-backend && npm ci && npm test    # needs MongoDB on port 27017
cd giftlink-frontend && npm ci && npm test
```

The CI/CD workflow runs these checks, builds and smoke tests the images, and
publishes them to GitHub Container Registry.
