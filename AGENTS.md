# DevAnswers Backend Instructions

## Project Overview
This repository is a Node.js backend for DevAnswers built with Express 5, Mongoose, JWT authentication, and Vitest.

## Tech Stack
- Node.js with ES modules
- Express 5
- Mongoose
- JWT authentication via jsonwebtoken
- Password hashing via bcryptjs
- Vitest with mongodb-memory-server for tests

## Project Structure
- `src/app.js`: Express app setup, middleware, and `/api` route mounting
- `src/routes/`: Route definitions
- `src/controllers/`: Thin HTTP handlers
- `src/services/`: Business logic and database operations
- `src/models/`: Mongoose schemas and models
- `src/middleware/`: Authentication and error handling middleware
- `src/utils/`: Shared helpers such as `createAppError`
- `src/scripts/`: Database seed and populate scripts
- `tests/`: Test setup and integration tests

## Coding Expectations
- Use ES module syntax only.
- Keep controllers thin. Put validation, database access, and business logic in the service layer.
- Use async/await throughout. Do not mix with `.then()` chains.
- Reuse `createAppError` for expected application errors instead of throwing plain strings.
- Return JSON responses in the existing shape: `success`, `message`, and `data`.
- Keep changes minimal and consistent with the existing file style.
- Preserve the current route/controller/service separation instead of collapsing logic into routes.

## Error Handling
- Use `createAppError(message, statusCode)` for user-facing validation and auth errors.
- Let unexpected errors flow to the global error handler in `src/middleware/errorHandler.js`.
- Prefer early validation for missing required request fields.

## Authentication Conventions
- Auth routes live under `/api/auth`.
- JWT auth uses `process.env.JWT_SECRET`.
- Protected endpoints should rely on `req.user` rather than parsing tokens in controllers or services.
- Never return hashed passwords in API responses.
- The auth middleware currently attaches `{ id, isAdmin }` to `req.user`.

## Mongoose Conventions
- Keep schema definitions in `src/models`.
- Use `timestamps: true` when a model follows that pattern.
- Use `ref` consistently for related documents.
- Prefer standard model methods such as `findById`, `findOne`, `create`, `findByIdAndUpdate`, and `findByIdAndDelete` unless aggregation is required.
- Keep service logic responsible for database reads and writes.

## Testing
- Run tests with `npm test`.
- The project uses Vitest and an in-memory MongoDB instance from `mongodb-memory-server`.
- Add focused tests for auth flows, service-layer validation, and protected routes when behavior changes.
- Avoid depending on a local MongoDB instance in tests.

## Scripts
- `npm start`: start the app
- `npm run dev`: run with nodemon
- `npm run populate`: seed and populate the database
- `npm test`: run tests

## Environment
Expected environment variables include:
- `PORT`
- `NODE_ENV`
- `MONGODB_URI`
- `JWT_SECRET`
- `JWT_EXPIRATION`

Use `.env.example` as the baseline for required env vars.

## Guidance For Agents
When making changes in this repo:
1. Start from the affected route, controller, service, or model instead of exploring broadly.
2. Keep controller logic small and move reusable logic into services.
3. Validate request inputs before performing database writes.
4. Use `createAppError` for expected failures.
5. After changes, run the narrowest relevant test or command first.
6. Do not introduce new architectural patterns unless the existing structure clearly requires it.

## Current Repo-Specific Notes
- `src/routes/index.js` currently mounts auth and tag routes; question and answer route integration may still be in progress.
- Some controller and service files are still scaffolded placeholders, so follow the established structure rather than inventing a parallel one.
- Auth token generation should stay consistent with middleware expectations in `src/middleware/authHandler.js`.