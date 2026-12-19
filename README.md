# ResolveDesk 🎫

**A MERN-based customer support ticket management system with role-based access control, ticket workflows, and real-time-style conversation tracking.**

ResolveDesk is a customer support platform designed to simplify how support requests are created, managed, assigned, and resolved. It provides separate experiences for customers, support agents, and administrators through a role-based dashboard.

## 📸 Screenshots

### Authentication

| Login | Sign Up |
|---|---|
| ![Login](screenshots/login-page.png) | ![Sign Up](screenshots/sign-up-page.png) |

### Dashboards

| Customer Dashboard | Agent Dashboard |
|---|---|
| ![Customer Dashboard](screenshots/cust-dashboard.png) | ![Agent Dashboard](screenshots/agent-dash.png) |

| Admin Dashboard |
|---|
| ![Admin Dashboard](screenshots/admin-dash.png) |

### Ticket Management

| Ticket Details | Agent Ticket Update |
|---|---|
| ![Ticket Details](screenshots/agent-priority-changes.png) | ![Agent Ticket Update](screenshots/Screenshot 2026-12-18 235849.png) |



## ✨ Features

### Authentication & Authorization
- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Protected routes and role-based access control.
- Session persistence across page refreshes.

### Customer Features
- Create support tickets with descriptions, categories, and priorities.
- View personal support tickets.
- Track ticket status and progress.
- Participate in ticket conversations through comments.

### Agent Features
- View assigned and unassigned tickets.
- Claim available tickets.
- Update ticket status and priority.
- Communicate with customers through ticket comments.

### Admin Features
- Access and manage tickets across the platform.
- Update ticket status, priority, and assignment.
- View overall ticket statistics.

### Additional Features
- Dashboard statistics based on ticket data.
- Ticket filtering.
- Input validation and structured error handling.
- Responsive user interface.
- Automated backend integration tests.

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite |
| Styling | Tailwind CSS, CSS |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Validation | express-validator |
| Routing | React Router |
| HTTP Client | Axios |
| Icons | Lucide React |
| Testing | Node.js Test Runner, Supertest, MongoMemoryServer |
| Version Control | Git, GitHub |

## 🏗️ Architecture

ResolveDesk follows a client-server architecture.

```text
                  ┌──────────────────────┐
                  │      React Client    │
                  │                      │
                  │  Login / Register    │
                  │  Role-based Dashboard│
                  │  Ticket Management   │
                  │  Comments            │
                  └──────────┬───────────┘
                             │
                         Axios API
                             │
                  ┌──────────▼───────────┐
                  │    Express Server    │
                  │                      │
                  │   Authentication     │
                  │   Authorization      │
                  │   Controllers        │
                  │   Validation         │
                  │   Error Handling     │
                  └──────────┬───────────┘
                             │
                         Mongoose
                             │
                  ┌──────────▼───────────┐
                  │       MongoDB        │
                  │                      │
                  │       Users          │
                  │       Tickets        │
                  │       Comments       │
                  └──────────────────────┘
```

### Project Structure

```text
ResolveDesk/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
│   └── package.json
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── tests/
│   ├── app.js
│   └── server.js
│
├── screenshots/
├── README.md
└── .gitignore
```

## ⚙️ Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js (v20 or later recommended)
- npm
- MongoDB Atlas account or local MongoDB instance
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Dhara06/ResolveDesk.git
cd ResolveDesk
```

### 2. Install dependencies

Install backend dependencies:

```bash
cd server
npm install
```

Install frontend dependencies:

```bash
cd ../client
npm install
```

### 3. Configure environment variables

Create a `.env` file inside the `server` directory.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
CLIENT_URL=http://localhost:5173
```

Create a `.env` file inside the `client` directory if your frontend API configuration uses `VITE_API_URL`.

```env
VITE_API_URL=http://localhost:5000/api
```

**Important:** Never commit environment files, database credentials, or JWT secrets to GitHub.

### 4. Start the backend

From the project root:

```bash
cd server
npm run dev
```

### 5. Start the frontend

Open another terminal:

```bash
cd client
npm run dev
```

Open the local URL displayed by Vite, usually:

```text
http://localhost:5173
```

## 🔌 API Overview

Base URL: `http://localhost:5000/api`

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a user |
| POST | `/auth/login` | Authenticate a user |
| GET | `/auth/me` | Retrieve current user profile |

### Tickets

| Method | Endpoint | Description |
|---|---|---|
| POST | `/tickets` | Create a ticket |
| GET | `/tickets` | Retrieve accessible tickets |
| GET | `/tickets/:id` | Retrieve ticket details |
| PATCH | `/tickets/:id` | Update ticket information |

### Comments

| Method | Endpoint | Description |
|---|---|---|
| POST | `/tickets/:ticketId/comments` | Add a comment |
| GET | `/tickets/:ticketId/comments` | Retrieve ticket comments |

All protected endpoints require a valid JWT bearer token.

## 🔐 Role-Based Access Control

ResolveDesk supports three user roles:

| Role | Access |
|---|---|
| Customer | Create and view personal tickets, add comments |
| Agent | Access assigned and unassigned tickets, update tickets and comment on assigned tickets |
| Admin | Access and manage tickets across the platform |

Authorization is enforced on the backend, rather than relying only on frontend visibility.

## 🧪 Testing

The backend includes automated integration tests using:

- Node.js built-in test runner.
- Supertest for HTTP endpoint testing.
- MongoMemoryServer for isolated in-memory database testing.

Run backend checks:

```bash
npm --prefix server run check
```

Run integration tests:

```bash
npm --prefix server test
```

The test suite covers authentication, ticket permissions, role-based operations, ticket assignment, and comments.

## 🧠 Engineering Decisions

Some of the important implementation decisions include:

- **Password security:** Passwords are hashed before being stored in MongoDB.
- **JWT authentication:** Protected API requests are authenticated using bearer tokens.
- **Backend authorization:** User permissions are checked at the API level to prevent unauthorized access.
- **Data relationships:** Mongoose references connect users, tickets, and comments.
- **Input validation:** Request payloads are validated before reaching business logic.
- **Isolated testing:** Integration tests use an in-memory MongoDB instance to avoid depending on production or development databases.

## 🤖 AI-Assisted Development Experience – Code0

I used **Code0** as an AI-powered development assistant throughout the development of ResolveDesk. It helped me accelerate implementation, understand unfamiliar parts of the MERN stack, structure the application, and work through development issues.

Rather than relying on AI to generate the entire application, I approached development iteratively. I broke the project into smaller tasks, provided context and requirements to Code0, reviewed the generated implementation, ran the application, tested functionality, and refined the code whenever necessary.

### Specific Tasks Completed Using Code0

**1. Project Setup and Backend Foundation**
- Used Code0 to establish the initial MERN project structure.
- Implemented the Express server, MongoDB connection, middleware, and API routing structure.
- Configured environment variables and backend error handling.

**2. Authentication and Role-Based Authorization**
- Used Code0 to implement user registration and login.
- Integrated password hashing using bcrypt and JWT-based authentication.
- Implemented protected routes and role-based access for customers, agents, and administrators.

**3. Ticket Management and Frontend Development**
- Used Code0 to develop ticket creation, retrieval, updating, and assignment functionality.
- Implemented ticket comments and role-specific permission checks.
- Built React dashboards for customers, agents, and administrators, along with ticket details, filters, and status/priority controls.

**4. Backend Integration Testing**
- Used Code0 to create backend integration tests using Node.js's built-in test runner, Supertest, and MongoMemoryServer.
- Tested authentication, ticket ownership, role permissions, ticket assignment, and comments.
- Ran and reviewed the automated test suite, achieving **10 passing tests with zero failures**.

**5. Documentation and Project Refinement**
- Used Code0 to assist with reviewing and organizing project documentation.
- Refined the README, documented API endpoints, and improved the setup and installation instructions.
- Reviewed implementation changes and verified functionality through manual testing and build checks.

### Key Learnings

Working with Code0 gave me practical experience in AI-assisted software development. I learned how to:
- Break larger development requirements into smaller, manageable tasks.
- Write clear prompts with technical context and expected outcomes.
- Review AI-generated code instead of blindly accepting suggestions.
- Debug integration issues across the frontend, backend, and database.
- Validate implementations through manual testing and automated tests.

The experience helped me understand how AI development tools can support the software engineering workflow while keeping technical decisions, code review, and validation an important part of the process.


## 🚧 Future Improvements

- Pagination and advanced ticket filtering.
- Admin interface for managing support agents.
- Email notifications for ticket updates.
- Real-time updates using WebSockets.
- File attachments in support tickets.
- Frontend automated testing.

## 👩‍💻 Author

**Dhara Rajpurohit**

Computer Engineering Student | Software Development & AI/ML Enthusiast

- GitHub: [@Dhara06](https://github.com/Dhara06)

---

⭐ If you find this project interesting, feel free to explore the repository!

**Built with React, Node.js, Express, and MongoDB.**
