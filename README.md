# MediQueue Server

Backend REST API for **MediQueue** — a tutor discovery and digital session-booking platform[span_0](start_span)[span_0](end_span)[span_1](start_span)[span_1](end_span). Built with Express 5, MongoDB, and Better Auth JWKS verification, and configured for serverless deployment on Vercel[span_2](start_span)[span_2](end_span)[span_3](start_span)[span_3](end_span)[span_4](start_span)[span_4](end_span).

---

## Tech Stack

- **Runtime & Framework:** Node.js (CommonJS) + Express `^5.3.0`[span_5](start_span)[span_5](end_span)
- **Database:** MongoDB (`mongodb ^7.9.0`, database `mediQueue`, collection `tutors`)[span_6](start_span)[span_6](end_span)[span_7](start_span)[span_7](end_span)
- **Authentication:** Better Auth JWT verification via `jose ^6.2.19` (`createRemoteJWKSet` + `jwtVerify`)[span_8](start_span)[span_8](end_span)[span_9](start_span)[span_9](end_span)
- **Middleware:** `cors ^2.8.6`, `dotenv ^18.0.10`, `express.json()`[span_10](start_span)[span_10](end_span)[span_11](start_span)[span_11](end_span)
- **Deployment:** Vercel Serverless (`@vercel/node`)[span_12](start_span)[span_12](end_span)

---

## Project Structure

```text
mediqueue-server/
├── index.js          # Express app, JWT middleware, MongoDB connection, and API routes
├── vercel.json       # Vercel serverless build and routing configuration
├── package.json      # Dependencies and project metadata
└── .env              # Local environment variables (not committed)
