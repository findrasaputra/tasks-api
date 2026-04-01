# Tasks API

A clean REST API built with **Node.js**, **Express**, and **PostgreSQL** (Sequelize ORM).

Showcases:
- JWT authentication (signup / signin / token verification)
- Social login via Firebase ID token
- Full CRUD resource (`/api/tasks`)
- Middleware chaining (auth guard, pre-route validation)
- Consistent JSON response shape via global helpers
- Connection pooling with Sequelize

## Tech stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 20 |
| Framework | Express 4 |
| Database | PostgreSQL + Sequelize 6 |
| Auth | jsonwebtoken + bcryptjs |
| Social login | Firebase Admin SDK |

---

## Getting started

### 1. Prerequisites

- Node.js ≥ 18
- PostgreSQL running locally (or any hosted instance)

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

```bash
cp .env.example .env
```

Open `.env` and fill in your database credentials and JWT secret.
Firebase variables are only required if you intend to use the social login endpoint.

### 4. Create the database

```sql
CREATE DATABASE tasks_api;
```

Tables are created automatically on first run via `sequelize.sync()`.

### 5. Run

```bash
# Development (auto-reload)
npm run dev

# Production
npm start
```

The server starts on `http://localhost:3000` (or `PORT` from `.env`).

---

## API reference

All responses follow this shape:

```json
{
  "status_code": 200,
  "message": "Human-readable message.",
  "data": {}
}
```

### Auth

#### `POST /api/auth/signup`
Register a new user.

**Body**
```json
{ "name": "Jane Doe", "email": "jane@example.com", "password": "secret" }
```

**Response `201`**
```json
{
  "status_code": 201,
  "message": "User registered successfully.",
  "data": {
    "token": "<jwt>",
    "user": { "id": "...", "name": "Jane Doe", "email": "jane@example.com" }
  }
}
```

---

#### `POST /api/auth/signin`
Sign in with email and password.

**Body**
```json
{ "email": "jane@example.com", "password": "secret" }
```

**Response `200`** — same shape as signup.

---

#### `POST /api/auth/signin/social`
Exchange a Firebase ID token for an application JWT.
The user record is created automatically on first sign-in.

**Body**
```json
{ "firebaseToken": "<firebase_id_token>" }
```

**Response `200`** — same shape as signin.

---

#### `GET /api/auth/verify`
Validate the current JWT and return the user profile.

**Headers**
```
Authorization: Bearer <jwt>
```

**Response `200`**
```json
{
  "status_code": 200,
  "message": "Token is valid.",
  "data": { "user": { "id": "...", "name": "Jane Doe", "email": "jane@example.com" } }
}
```

---

### Tasks

All task endpoints require `Authorization: Bearer <jwt>`.

#### `POST /api/tasks`
Create a task.

**Body**
```json
{
  "title": "Write unit tests",
  "description": "Cover auth and task controllers",
  "status": "pending",
  "priority": "high",
  "dueDate": "2025-12-31T00:00:00.000Z"
}
```

| Field | Type | Required | Values |
|---|---|---|---|
| `title` | string | yes | — |
| `description` | string | no | — |
| `status` | enum | no | `pending` · `in_progress` · `done` |
| `priority` | enum | no | `low` · `medium` · `high` |
| `dueDate` | ISO 8601 | no | — |

**Response `201`** — returns the created task object.

---

#### `GET /api/tasks`
List all tasks for the authenticated user, newest first.

**Response `200`** — returns an array of task objects.

---

#### `GET /api/tasks/:id`
Get a single task by ID.

**Response `200`** — returns the task object.
**Response `404`** — task not found (or belongs to another user).

---

#### `PUT /api/tasks/:id`
Update a task. Send only the fields you want to change.

**Body** — any subset of the fields accepted by `POST /api/tasks`.

**Response `200`** — returns the updated task object.

---

#### `DELETE /api/tasks/:id`
Delete a task.

**Response `200`**
```json
{ "status_code": 200, "message": "Task deleted.", "data": null }
```

---

### Utility

#### `GET /healthcheck`
Returns `{ "status": "ok" }` — no auth required. Useful for container probes.

---

## Docker

```bash
docker build -t tasks-api .
docker run -p 3000:3000 --env-file .env tasks-api
```

---

## Project structure

```
├── app/
│   ├── config/
│   │   ├── auth.config.js     JWT secret & expiry
│   │   └── db.config.js       Sequelize connection config
│   ├── controllers/
│   │   ├── auth.controller.js signup · signin · social login · verify
│   │   └── task.controller.js CRUD handlers
│   ├── middleware/
│   │   ├── authJwt.js         Bearer token verification
│   │   ├── verifySignUp.js    Pre-route duplicate-email guard
│   │   └── index.js           Barrel export
│   ├── models/
│   │   ├── index.js           Sequelize init + associations
│   │   ├── user.model.js      User schema
│   │   └── task.model.js      Task schema
│   └── routes/
│       ├── auth.routes.js     /api/auth/*
│       └── task.routes.js     /api/tasks/*
├── .env.example
├── Dockerfile
└── server.js                  App entry point
```
