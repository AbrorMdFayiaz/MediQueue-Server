<div align="center">

# MediQueue — Backend REST API (Server)

**Serverless Express & MongoDB API powering tutor discovery, JWT-protected CRUD operations, and conflict-free session booking for MediQueue.**

[![Live API](https://img.shields.io/badge/Live%20API-medi--queue--server--woad.vercel.app-f59e0b?style=for-the-badge&logo=vercel)](https://medi-queue-server-woad.vercel.app)
[![Live Client](https://img.shields.io/badge/Live%20Client-medi--queue--client--flax.vercel.app-2ea44f?style=for-the-badge&logo=vercel)](https://medi-queue-client-flax.vercel.app)
[![Client Repo](https://img.shields.io/badge/Client%20Repo-GitHub-181717?style=for-the-badge&logo=github)](https://github.com/AbrorMdFayiaz/MediQueue-Client)

</div>

---

## 📌 Overview

`MediQueue-Server` is the backend REST API for the **MediQueue** platform[span_0](start_span)[span_0](end_span)[span_1](start_span)[span_1](end_span). Built with Express 5 and MongoDB, it verifies Better Auth JWT tokens via remote JWKS (`jose`) and runs as a serverless function on Vercel with automatic deployments from GitHub[span_2](start_span)[span_2](end_span)[span_3](start_span)[span_3](end_span)[span_4](start_span)[span_4](end_span).

- **Live API Base URL:** [https://medi-queue-server-woad.vercel.app](https://medi-queue-server-woad.vercel.app)
- **Live Frontend App:** [https://medi-queue-client-flax.vercel.app](https://medi-queue-client-flax.vercel.app)

---

## 🧰 Tech Stack

| Layer | Technologies |
| --- | --- |
| **Runtime & Framework** | Node.js (CommonJS), Express `^5.3.0`[span_5](start_span)[span_5](end_span) |
| **Database** | MongoDB (`mongodb ^7.9.0`, database `mediQueue`, collection `tutors`)[span_6](start_span)[span_6](end_span)[span_7](start_span)[span_7](end_span) |
| **Auth Verification** | Better Auth remote JWKS + JWT verification via `jose ^6.2.19`[span_8](start_span)[span_8](end_span)[span_9](start_span)[span_9](end_span) |
| **Middleware** | `cors ^2.8.6`, `dotenv ^18.0.10`, `express.json()`[span_10](start_span)[span_10](end_span)[span_11](start_span)[span_11](end_span) |
| **Deployment** | GitHub → Vercel Serverless (`@vercel/node`)[span_12](start_span)[span_12](end_span) |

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

Create a `.env` file in the root directory for local development, and configure the same variables in **Vercel → Project Settings → Environment Variables**[span_13](start_span)[span_13](end_span):

| Variable | Required | Description |
| :--- | :---: | :--- |
| `MONGODB_CONNECTION_STRING` | Yes | MongoDB Atlas / database connection URI[span_14](start_span)[span_14](end_span) |
| `AUTH_URL` | Yes | Base URL of the Better Auth client app (used for `/api/auth/jwks`, `issuer`, and `audience`)[span_15](start_span)[span_15](end_span) |
| `PORT` | No | Local server port (defaults to `BASE_URL_PORT` or `4000`)[span_16](start_span)[span_16](end_span) |

---

## 🚀 Local Setup

```bash
# 1. Clone the repository
git clone [https://github.com/AbrorMdFayiaz/MediQueue-Server.git](https://github.com/AbrorMdFayiaz/MediQueue-Server.git)

# 2. Move into the project directory
cd MediQueue-Server

# 3. Install dependencies
npm install
```

Create a `.env` file[span_17](start_span)[span_17](end_span):

```env
MONGODB_CONNECTION_STRING=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
AUTH_URL=http://localhost:3000
PORT=4000
```

Run the server locally[span_18](start_span)[span_18](end_span)[span_19](start_span)[span_19](end_span):

```bash
# Standard start
node index.js

# Development with auto-reload
npx nodemon index.js
```

The API will run at `http://localhost:4000`[span_20](start_span)[span_20](end_span).

---

## 📡 API Endpoints

Protected endpoints require a valid Better Auth JWT in the `Authorization` header[span_21](start_span)[span_21](end_span):

```http
Authorization: Bearer <token>
```

### Public Routes

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Health check (`"Hello World!"`)[span_22](start_span)[span_22](end_span) |
| `GET` | `/tutors` | Fetch all tutor profiles[span_23](start_span)[span_23](end_span) |
| `GET` | `/tutorsTopThree` | Fetch featured tutors for the home page (up to 6 documents)[span_24](start_span)[span_24](end_span) |
| `POST` | `/tutorSearch` | Search tutors by keyword (`name`, `subject`, `location`, `institutionAndExperience`) and/or date range (`startDate`, `endDate`)[span_25](start_span)[span_25](end_span) |

### Protected Routes (JWT Required)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/tutorDetails/:id` | Fetch full details of a single tutor by MongoDB `_id`[span_26](start_span)[span_26](end_span) |
| `POST` | `/addTutors` | Create a new tutor profile (rejects duplicate emails with `409`)[span_27](start_span)[span_27](end_span) |
| `GET` | `/myTutors?addedBy=<email>` | Fetch all tutor profiles created by a specific user[span_28](start_span)[span_28](end_span) |
| `PUT` | `/tutorUpdate/:tutorId` | Update an existing tutor profile by `_id`[span_29](start_span)[span_29](end_span) |
| `DELETE` | `/tutorDelete/:tutorId` | Delete a tutor profile by `_id`[span_30](start_span)[span_30](end_span) |
| `PATCH` | `/bookSession` | Book a seat (`{ tutorId, studentId }`): decrements `slot`, adds student email to `slotContainer`, and enforces `startDate` (`Asia/Dhaka`)[span_31](start_span)[span_31](end_span) |
| `POST` | `/cancelSession` | Cancel a booked session (`{ tutorId, studentId }`): increments `slot` and removes student email from `slotContainer`[span_32](start_span)[span_32](end_span) |
| `DELETE` | `/deleteMyBookedSession` | Cancel a booked session via query params (`?tutorId=<id>&studentId=<email>`)[span_33](start_span)[span_33](end_span) |
| `GET` | `/bookingInfo/:tutorId/:studentId` | Check whether a student has booked a specific tutor and return remaining slots[span_34](start_span)[span_34](end_span) |
| `GET` | `/myBookedSessions?student=<email>` | Fetch all tutor sessions booked by a student[span_35](start_span)[span_35](end_span) |

---

## ☁️ Deployment Workflow

This repository is connected directly to **Vercel** via GitHub:

1. Push commits to the `main` branch of `AbrorMdFayiaz/MediQueue-Server`.
2. Vercel builds `index.js` using `@vercel/node` (configured in `vercel.json`) and deploys automatically to **[medi-queue-server-woad.vercel.app](https://medi-queue-server-woad.vercel.app)**[span_36](start_span)[span_36](end_span)[span_37](start_span)[span_37](end_span).
3. Ensure `AUTH_URL=https://medi-queue-client-flax.vercel.app` is set in Vercel's environment variables so JWT verification matches your live frontend[span_38](start_span)[span_38](end_span).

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