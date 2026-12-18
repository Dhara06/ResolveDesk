# ResolveDesk

ResolveDesk is a MERN-based customer support ticket management application. Customers can submit support requests and follow the conversation, while support agents and administrators work with tickets according to their assigned roles.

## Table of contents

- [Problem and objectives](#problem-and-objectives)
- [Features](#features)
- [Technology stack](#technology-stack)
- [Architecture](#architecture)
- [Application workflow](#application-workflow)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [API reference](#api-reference)
- [Automated backend tests](#automated-backend-tests)
- [Screenshots](#screenshots)
- [Project status and future improvements](#project-status-and-future-improvements)

## Problem and objectives

Support requests can be difficult to track when conversations, ownership, and progress are spread across different channels. ResolveDesk provides a central place to submit tickets, review their status, and communicate with the people handling them.

Project objectives:

- Provide a role-aware customer support workflow.
- Keep ticket ownership and assignment explicit.
- Protect authenticated API operations with JWT-based authentication.
- Demonstrate a modular MERN application with automated backend integration tests.

## Features

### Customer

- Register and sign in to a customer account.
- Create support tickets with a title, description, category, and priority.
- View only tickets they created.
- Review ticket status, priority, and conversation.
- Add comments to their own tickets.

### Support agent

- View tickets assigned to them and tickets that are unassigned.
- Assign an unassigned ticket to themselves.
- Update ticket status and priority.
- Comment on tickets assigned to them.

### Admin

- View all tickets and their customer and assigned-agent information.
- Update ticket status and priority.
- Comment on any existing ticket.

Ticket statuses are `open`, `in_progress`, `resolved`, and `closed`. Priorities are `low`, `medium`, `high`, and `urgent`. Admin assignment controls and a user/agent directory are not currently available.

## Technology stack

| Area | Technologies |
| --- | --- |
| Frontend | React 19, Vite, React Router, Axios, Tailwind CSS, Lucide React |
| Backend | Node.js (ES modules), Express 5, Mongoose 9 |
| Database | MongoDB, including MongoDB Atlas for configured deployments |
| Authentication and validation | JSON Web Token (`jsonwebtoken`), `bcryptjs`, `express-validator` |
| Testing | Node.js built-in test runner (`node:test`), Supertest, MongoDB Memory Server |

## Architecture

The client is a Vite React application. It has a centralized Axios client and authentication context, guarded routes, reusable dashboard and ticket components, and role-selected dashboard views. The backend separates Express app construction from process startup, and uses route, controller, model, and middleware modules. Mongoose models represent users, tickets, and comments.

```text
ResolveDesk/
├── client/
│   ├── index.html
│   ├── package.json
│   └── src/
│       ├── components/       # Shared auth, dashboard, ticket and UI components
│       ├── context/          # Auth provider and useAuth hook
│       ├── pages/            # Login, registration and dashboard pages
│       ├── services/         # Axios client and ticket API functions
│       ├── utils/            # Ticket presentation helpers
│       ├── App.jsx           # Client routes
│       └── main.jsx          # React entry point
├── server/
│   ├── config/               # Database connection setup
│   ├── controllers/          # Auth, ticket and comment request handlers
│   ├── middleware/           # Authentication and error handlers
│   ├── models/               # User, Ticket and Comment schemas
│   ├── routes/               # Auth and ticket/comment API routes
│   ├── tests/                # Backend integration tests
│   ├── app.js                # Express application, exported for tests
│   ├── server.js             # Environment loading, DB connection and listen
│   └── package.json
└── README.md
```

## Application workflow

1. A customer registers; the backend creates a `customer` account. Registration does not return a JWT.
2. The customer signs in and receives a JWT. The client stores the token in local storage and sends it as a Bearer token on API calls.
3. On page reload, the client validates the stored session through `/api/auth/me`. Invalid sessions are cleared.
4. An authenticated customer creates a ticket. The server derives ticket ownership from the authenticated user rather than request input.
5. Agents see assigned and unassigned tickets; admins see all tickets. Authorized staff can update status and priority, and agents can claim unassigned tickets.
6. Authorized participants exchange comments. The server derives each comment author from the authenticated user and enforces ticket access.

## Getting started

### Prerequisites

- Node.js and npm
- MongoDB connection string (Atlas or another MongoDB deployment) for running the backend

### Clone the repository

```sh
git clone <repository-url>
cd ResolveDesk
```

Replace `<repository-url>` with the repository's clone URL.

### Install dependencies

From the repository root:

```sh
npm --prefix server install
npm --prefix client install
```

### Configure the backend environment

Create a local `server/.env` file and configure the variables listed below. Do not commit credentials or secrets. Automated backend tests do not load this file or connect to Atlas.

### Start the backend and frontend

Open two terminals from the repository root.

Terminal 1 — backend:

```sh
cd server
npm run dev
```

Terminal 2 — frontend:

```sh
cd client
npm run dev
```

The backend defaults to port `5000`; the Vite development server prints its local URL in the terminal. The client API URL defaults to `http://localhost:5000/api`.

The `npm --prefix ...` install commands above also work in Windows PowerShell. Alternatively, use `cd server; npm install` and `cd client; npm install` in separate terminals.

## Environment variables

Set these in your local backend `server/.env` file. The examples below are placeholders only:

| Variable | Example placeholder | Purpose |
| --- | --- | --- |
| `PORT` | `5000` | Optional HTTP port; defaults to `5000`. |
| `MONGO_URI` | `<your-mongodb-connection-string>` | MongoDB connection used by the backend. |
| `CLIENT_URL` | `http://localhost:5173` | Frontend origin allowed by CORS. |
| `JWT_SECRET` | `<generate-a-long-random-secret>` | Secret used to sign and verify JWTs. |

The frontend optionally reads `VITE_API_URL` at build/dev time. If unset, it uses `http://localhost:5000/api`. For example, set `VITE_API_URL=http://localhost:5000/api` in a local client environment file when a non-default API URL is needed. This is a URL, not a secret.

Never put real credentials or secret values in this README or source control.

## API reference

All routes are mounted under `/api`. Protected routes require:

```http
Authorization: Bearer <JWT>
```

| Method | Endpoint | Authentication | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | No | Register a customer using `name`, `email`, and `password`; returns a user profile but no token. |
| `POST` | `/auth/login` | No | Verify `email` and `password`; returns a JWT and public user profile. |
| `GET` | `/auth/me` | Yes | Return the authenticated user's public profile. |
| `POST` | `/tickets` | Yes | Create a ticket as a customer; ownership is derived from the authenticated user. |
| `GET` | `/tickets` | Yes | List tickets scoped to the user's role: own tickets for customers, assigned plus unassigned for agents, all for admins. |
| `GET` | `/tickets/:id` | Yes | Get a ticket by ID; customer access is limited to tickets they own. Agents and admins can access tickets. |
| `PATCH` | `/tickets/:id` | Yes | Agents and admins may update status and priority; assignment can be set to a valid agent. Customers cannot update tickets. |
| `POST` | `/tickets/:ticketId/comments` | Yes | Add a comment if the user owns the ticket (customer), is assigned to it (agent), or is an admin. |
| `GET` | `/tickets/:ticketId/comments` | Yes | List comments in oldest-first order for an authorized ticket participant. |

Ticket creation accepts `title`, `description`, `category`, and optional `priority`. Ticket updates accept `status`, `priority`, and optional `assignedAgent`. Comment creation accepts `message`; the author and ticket are resolved by the server, not supplied as comment fields. Error responses include a `message`; validation errors may also include an `errors` array. The implementation uses `/tickets/:id` for ticket detail and update, while comment routes use the `:ticketId` parameter.

## Automated backend tests

The backend integration suite uses Node's built-in test runner, Supertest, and MongoDB Memory Server. It covers registration/login/profile and password exclusion, ticket permissions by role, and comment authorization/author assignment. The tests use an isolated in-memory database and test-only JWT secret; they do not load the backend `.env` file or connect to MongoDB Atlas.

From the repository root:

```sh
npm --prefix server test
npm --prefix server run check
```

From inside `server/`, equivalent commands are:

```sh
npm test
npm run check
```

The first test run may download a MongoDB binary for MongoDB Memory Server.

## Screenshots

> **Screenshot placeholder:** Add current screenshots of the login, customer dashboard, agent dashboard, admin dashboard, and ticket detail views here when available. No screenshots are included yet.

## Project status and future improvements

The current implementation includes authentication, role-scoped ticket APIs and dashboards, ticket comments, and backend integration tests. Dashboard data is fetched from the API; automated tests currently exercise the backend rather than a live frontend-to-backend session. There is no password-reset flow, admin agent directory/assignment selector, ticket pagination, or frontend automated test suite.

Potential future improvements:

- Add unit/component and end-to-end frontend tests.
- Add ticket pagination and server-side filtering.
- Add an admin-managed agent directory and ticket assignment interface.
- Add password recovery and account lifecycle workflows.
- Add deployment instructions, CI checks, and maintained screenshots.
