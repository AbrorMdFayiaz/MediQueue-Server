<div align="center">

# MediQueue — Backend REST API (Server)

**Serverless Express & MongoDB API powering tutor discovery, JWT-protected CRUD operations, and conflict-free session booking for MediQueue.**

[![Live Website](https://img.shields.io/badge/Live%20Website-MediQueue-f59e0b?style=for-the-badge&logo=vercel)](https://medi-queue-client-flax.vercel.app)
[![Live API](https://img.shields.io/badge/Live%20API-medi--queue--server--woad.vercel.app-0f172a?style=for-the-badge&logo=vercel)](https://medi-queue-server-woad.vercel.app)
[![Client Repo](https://img.shields.io/badge/Client%20Repo-GitHub-181717?style=for-the-badge&logo=github)](https://github.com/AbrorMdFayiaz/MediQueue-Client)

</div>

---

## 📌 Overview

**MediQueue-Server** is the backend REST API for the **MediQueue** tutor booking platform ([medi-queue-client-flax.vercel.app](https://medi-queue-client-flax.vercel.app)). Built with Express 5 and MongoDB, it verifies Better Auth JWT tokens via remote JWKS (`jose`) and runs as a serverless function on Vercel with automatic deployments from GitHub.

- **Website Name:** MediQueue
- **Live Website:** [https://medi-queue-client-flax.vercel.app](https://medi-queue-client-flax.vercel.app)
- **Live Server API:** [https://medi-queue-server-woad.vercel.app](https://medi-queue-server-woad.vercel.app)

---

## 🧰 Tech Stack

| Layer | Technologies |
| --- | --- |
| **Runtime & Framework** | Node.js (CommonJS), Express `^5.3.0` |
| **Database** | MongoDB (`mongodb ^7.9.0`, database `mediQueue`, collection `tutors`) |
| **Auth Verification** | Better Auth remote JWKS + JWT verification via `jose ^6.2.19` |
| **Middleware** | `cors ^2.8.6`, `dotenv ^18.0.10`, `express.json()` |
| **Deployment** | GitHub → Vercel Serverless (`@vercel/node`) |

---

## 📁 Project Structure

```text
MediQueue-Server/
├── index.js          # Express app, JWKS JWT middleware, MongoDB connection, and API routes
├── vercel.json       # Vercel serverless build and routing configuration
├── package.json      # Dependencies and project metadata
└── .env              # Local environment variables (not committed)
```

---

## 🔑 Environment Variables

Create a `.env` file in the root directory for local development, and configure the same variables in **Vercel → Project Settings → Environment Variables**:

| Variable | Required | Description |
| :--- | :---: | :--- |
| `MONGODB_CONNECTION_STRING` | Yes | MongoDB Atlas / database connection URI |
| `AUTH_URL` | Yes | Base URL of the MediQueue Better Auth client app (used for `/api/auth/jwks`, `issuer`, and `audience`) |
| `PORT` | No | Local server port (defaults to `BASE_URL_PORT` or `4000`) |

---

## 🚀 Local Setup

```bash
# 1. Clone the repository
git clone https://github.com/AbrorMdFayiaz/MediQueue-Server.git

# 2. Move into the project directory
cd MediQueue-Server

# 3. Install dependencies
npm install
```

Create a `.env` file in the project root:

```env
MONGODB_CONNECTION_STRING=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
AUTH_URL=http://localhost:3000
PORT=4000
```

Run the server locally:

```bash
# Standard start
node index.js

# Development with auto-reload
npx nodemon index.js
```

The API will run at `http://localhost:4000`.

---

## 📡 API Endpoints

Protected endpoints require a valid Better Auth JWT in the `Authorization` header:

```http
Authorization: Bearer <token>
```

### Public Routes

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Health check (`"Hello World!"`) |
| `GET` | `/tutors` | Fetch all tutor profiles |
| `GET` | `/tutorsTopThree` | Fetch featured tutors for the MediQueue home page (up to 6 documents) |
| `POST` | `/tutorSearch` | Search tutors by keyword (`name`, `subject`, `location`, `institutionAndExperience`) and/or date range (`startDate`, `endDate`) |

### Protected Routes (JWT Required)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/tutorDetails/:id` | Fetch full details of a single tutor by MongoDB `_id` |
| `POST` | `/addTutors` | Create a new tutor profile (rejects duplicate emails with `409`) |
| `GET` | `/myTutors?addedBy=<email>` | Fetch all tutor profiles created by a specific user |
| `PUT` | `/tutorUpdate/:tutorId` | Update an existing tutor profile by `_id` |
| `DELETE` | `/tutorDelete/:tutorId` | Delete a tutor profile by `_id` |
| `PATCH` | `/bookSession` | Book a seat (`{ tutorId, studentId }`): decrements `slot`, adds student email to `slotContainer`, and enforces `startDate` (`Asia/Dhaka`) |
| `POST` | `/cancelSession` | Cancel a booked session (`{ tutorId, studentId }`): increments `slot` and removes student email from `slotContainer` |
| `DELETE` | `/deleteMyBookedSession` | Cancel a booked session via query params (`?tutorId=<id>&studentId=<email>`) |
| `GET` | `/bookingInfo/:tutorId/:studentId` | Check whether a student has booked a specific tutor and return remaining slots |
| `GET` | `/myBookedSessions?student=<email>` | Fetch all tutor sessions booked by a student |

---

## ☁️ Deployment Workflow

This repository is connected directly to **Vercel** via GitHub:

1. Push commits to the `main` branch of `AbrorMdFayiaz/MediQueue-Server`.
2. Vercel builds `index.js` using `@vercel/node` (configured in `vercel.json`) and deploys automatically to **[medi-queue-server-woad.vercel.app](https://medi-queue-server-woad.vercel.app)**.
3. Ensure `AUTH_URL=https://medi-queue-client-flax.vercel.app` is set in Vercel's environment variables so JWT verification matches the live **MediQueue** frontend.

---

## 📂 Repositories

| Part | Repository | Live Deployment |
| --- | --- | --- |
| **Server** | [AbrorMdFayiaz/MediQueue-Server](https://github.com/AbrorMdFayiaz/MediQueue-Server) | [medi-queue-server-woad.vercel.app](https://medi-queue-server-woad.vercel.app) |
| **Client** | [AbrorMdFayiaz/MediQueue-Client](https://github.com/AbrorMdFayiaz/MediQueue-Client) | [medi-queue-client-flax.vercel.app](https://medi-queue-client-flax.vercel.app) |

---

## 👤 Author

**Abror Md Fayiaz**  
GitHub: [@AbrorMdFayiaz](https://github.com/AbrorMdFayiaz)

---

<div align="center">

© 2026 MediQueue. All rights reserved.

</div>