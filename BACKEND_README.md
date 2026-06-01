# Backend README

This document explains the Express.js backend for the real-estate listing platform. It is written for assignment review and interview explanation.

## 1. Backend Overview

The backend is built with:

- Node.js
- Express.js
- PostgreSQL
- JWT authentication
- Swagger/OpenAPI documentation
- Multer for image uploads
- Express Validator for validation
- Express Rate Limit for spam protection

The backend exposes REST APIs for authentication, property listings, search/filtering, similar properties, and inquiries.

## Required Software

Install these before running the backend:

| Software | Required For | Notes |
|---|---|---|
| Node.js | Running the Express server | Use Node.js 18.18 or newer. Node.js 20 LTS is recommended. |
| npm | Installing backend packages | Comes with Node.js. |
| PostgreSQL | Application database | Required because the assignment database is PostgreSQL. |
| pgAdmin or psql | Database inspection | Optional, but useful for checking tables and records. |
| Git | Cloning/version control | Optional if the project is already downloaded. |
| VS Code | Code editing | Optional, but recommended. |

Check installation:

```bash
node --version
npm --version
```

Check PostgreSQL:

```bash
psql --version
```

## 2. Folder Structure

```text
backend/
  schema.sql
  package.json
  .env.example
  src/
    app.js
    index.js
    config/
      db.js
      swagger.js
    controllers/
      authController.js
      propertyController.js
      inquiryController.js
    middleware/
      auth.js
      errorHandler.js
      rateLimiter.js
      validate.js
    routes/
      auth.js
      properties.js
      inquiries.js
```

## 3. Application Startup

### `src/index.js`

This is the backend entry point.

Step-by-step:

1. Loads environment variables using `dotenv.config()`.
2. Imports the Express app.
3. Imports the PostgreSQL database helper.
4. Initializes database schema from `schema.sql`.
5. Starts the server on `PORT`, defaulting to `5000`.

Why it matters:

- The app can bootstrap the database automatically.
- Environment variables are loaded before the DB pool is created.

## 4. Express App Setup

### `src/app.js`

This file configures the Express application.

Implemented middleware:

- `helmet()` for secure HTTP headers.
- `cors()` for frontend API access.
- `express.json()` for JSON request bodies.
- `morgan()` for request logging.
- Global rate limiter for basic abuse protection.
- Static `/uploads` route for uploaded property images.
- Swagger UI at `/api-docs`.
- Central error handler.

Mounted routes:

```text
/api/auth
/api/properties
/api/inquiries
/health
/api-docs
```

## 5. Database Connection

### `src/config/db.js`

Responsibilities:

- Creates PostgreSQL connection pool using `DATABASE_URL`.
- Exposes a reusable `query()` method.
- Reads and runs `schema.sql` during startup.

Why this is good:

- Controllers do not manage raw DB connection logic.
- Database access is centralized.

## 6. Database Schema

### `schema.sql`

Tables:

| Table | Purpose |
|---|---|
| `users` | Stores registered users |
| `properties` | Stores property listings |
| `refresh_tokens` | Stores refresh tokens |
| `inquiries` | Stores user inquiries |

Relationships:

- `properties.user_id` references `users.id`.
- `inquiries.property_id` references `properties.id`.
- `inquiries.user_id` references `users.id`.

Important constraints:

- Unique user email.
- Unique inquiry per property/user.
- Cascade delete for user-owned records.

Indexes:

- City index.
- Lowercase city index.
- Trigram city/search indexes.
- Price index.
- Type index.
- Bedrooms index.
- Created date + ID index for cursor pagination.
- Price + ID indexes for price sorting.
- Composite indexes for common filters.

Why this supports 50,000+ records:

- Cursor pagination avoids expensive large offsets.
- Indexes match common search and filter queries.
- Composite indexes improve multi-filter performance.

## 7. Authentication APIs

### `POST /api/auth/register`

Purpose:

Registers a new user.

Flow:

1. Validates name, email, and password.
2. Checks if email already exists.
3. Hashes password using bcrypt.
4. Inserts user into PostgreSQL.
5. Generates access token and refresh token.
6. Saves refresh token in DB.
7. Returns user and tokens.

### `POST /api/auth/login`

Purpose:

Logs in an existing user.

Flow:

1. Validates email and password.
2. Finds user by email.
3. Compares password using bcrypt.
4. Generates access and refresh tokens.
5. Saves refresh token.
6. Returns user and tokens.

### `POST /api/auth/refresh`

Purpose:

Generates a new access token from a valid refresh token.

Flow:

1. Receives refresh token.
2. Verifies token signature.
3. Checks token exists in database.
4. Returns a new access token.

### `POST /api/auth/logout`

Purpose:

Logs out user by removing refresh token.

Flow:

1. Receives refresh token.
2. Deletes it from `refresh_tokens`.
3. Returns logout success response.

### `GET /api/auth/me`

Purpose:

Returns currently authenticated user.

Flow:

1. Requires Bearer token.
2. Auth middleware extracts user ID from JWT.
3. Fetches user from database.
4. Returns user profile.

## 8. Auth Middleware

### `src/middleware/auth.js`

Responsibilities:

- Reads `Authorization` header.
- Checks Bearer token format.
- Verifies JWT using `JWT_SECRET`.
- Adds authenticated user data to `req.user`.
- Rejects invalid or expired tokens.

Why it matters:

- Protects create, update, delete, and inquiry APIs.
- Prevents frontend-only security.

## 9. Property APIs

### `GET /api/properties`

Purpose:

Lists properties with search, filters, sorting, and pagination.

Supported query params:

| Query | Purpose |
|---|---|
| `search` | Search title, description, city |
| `city` | Filter by city/location |
| `minPrice` | Minimum budget |
| `maxPrice` | Maximum budget |
| `type` | Property type |
| `bedrooms` | Bedroom count |
| `sort` | `newest`, `price_asc`, `price_desc` |
| `limit` | Result size |
| `cursor` | Cursor pagination |
| `page` | Offset fallback |

Flow:

1. Validates query params.
2. Builds SQL filters dynamically with parameterized queries.
3. Applies cursor pagination by default.
4. Applies sorting.
5. Returns listings and pagination metadata.

### `GET /api/properties/:id`

Purpose:

Returns single property details.

Flow:

1. Validates property ID.
2. Fetches property by ID.
3. Returns `404` if not found.
4. Returns property details.

### `POST /api/properties`

Purpose:

Creates a property listing.

Flow:

1. Requires authentication.
2. Accepts multipart images using Multer.
3. Validates title, description, city, price, type, bedrooms.
4. Stores image URLs in `images JSONB`.
5. Inserts listing with `user_id` from authenticated user.
6. Returns created property.

### `PUT /api/properties/:id`

Purpose:

Updates an authenticated user's own listing.

Flow:

1. Requires authentication.
2. Validates property ID and body fields.
3. Checks property exists.
4. Checks `property.user_id === req.user.id`.
5. Updates allowed fields.
6. Returns updated property.

### `DELETE /api/properties/:id`

Purpose:

Deletes an authenticated user's own listing.

Flow:

1. Requires authentication.
2. Checks property exists.
3. Checks ownership.
4. Deletes listing.
5. Cascade delete removes related inquiries.

## 10. Similar Properties API

### `GET /api/properties/:id/similar`

Purpose:

Returns similar property recommendations.

Similarity logic:

- Same city gets highest priority.
- Same property type gets priority.
- Same bedroom count gets priority.
- Price proximity is used as tie-breaker.
- Newer listings are prioritized after similarity.

Why this is good:

- Simple and explainable.
- Efficient enough for assignment scope.
- Uses SQL directly.

## 11. Inquiry APIs

### `POST /api/inquiries`

Purpose:

Allows buyer to contact property owner.

Flow:

1. Requires authentication.
2. Validates property ID and message length.
3. Checks property exists.
4. Blocks owner from inquiring on own property.
5. Blocks duplicate inquiry for same user/property.
6. Applies rate limiting per user/property.
7. Creates inquiry.

### `GET /api/inquiries/my`

Purpose:

Shows inquiries sent by logged-in user.

Flow:

1. Requires authentication.
2. Joins inquiries with property data.
3. Returns sent inquiry list.

### `GET /api/inquiries/received`

Purpose:

Shows inquiries received on properties owned by logged-in user.

Flow:

1. Requires authentication.
2. Joins inquiries, properties, and users.
3. Filters properties by owner ID.
4. Optionally filters by `propertyId`.
5. Returns sender details and message.

## 12. Validation Middleware

### `src/middleware/validate.js`

Responsibilities:

- Reads validation result from Express Validator.
- Returns `400` if validation fails.
- Lets valid requests continue.

Used for:

- Auth inputs.
- Property fields.
- Query filters.
- Inquiry messages.

## 13. Rate Limiting

### `src/middleware/rateLimiter.js`

Implemented limiters:

- Global API limiter.
- Inquiry limiter per user/property.

Why this matters:

- Reduces spam submissions.
- Protects lead/inquiry APIs.
- Adds backend-level abuse protection.

## 14. Error Handling

### `src/middleware/errorHandler.js`

Responsibilities:

- Centralizes error response format.
- Handles known status codes.
- Handles upload-related errors.
- Returns JSON error response.

## 15. Swagger/OpenAPI

### `src/config/swagger.js`

Swagger is available at:

```text
http://localhost:5000/api-docs
```

Documented API groups:

- Auth
- Properties
- Inquiries

Documented concepts:

- Bearer authentication.
- Request schemas.
- Response schemas.
- Path params.
- Query params.
- Validation/error responses.

## 16. Backend Setup Steps

### Step 1: Install Required Software

Install:

- Node.js 18.18 or newer.
- PostgreSQL.
- npm.

After installing PostgreSQL, make sure the PostgreSQL service is running.

### Step 2: Create PostgreSQL Database

Open `psql`, pgAdmin, or any PostgreSQL client and create a database:

```sql
CREATE DATABASE real_estate;
```

If you want to use a different database name, update `DATABASE_URL` in `.env`.

### Step 3: Go To Backend Folder

```bash
cd backend
```

### Step 4: Install Backend Dependencies

```bash
npm install
```

This installs:

- Express.js
- PostgreSQL driver
- JWT libraries
- bcrypt
- multer
- Swagger packages
- validation and security middleware

### Step 5: Create Backend Environment File

```bash
cp .env.example .env
```

For Windows PowerShell, use:

```powershell
Copy-Item .env.example .env
```

Update `.env` values:

```text
DATABASE_URL=postgres://postgres:postgres@localhost:5432/real_estate
JWT_SECRET=replace-with-secret
REFRESH_TOKEN_SECRET=replace-with-refresh-secret
TOKEN_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d
```

Important:

- Replace database username/password based on your PostgreSQL setup.
- Use long random values for JWT secrets.

### Step 6: Start Backend Server

```bash
npm run dev
```

On successful startup, the backend initializes schema from `schema.sql` and runs on:

```text
http://localhost:5000
```

### Step 7: Verify Backend Health

```text
http://localhost:5000/health
```

Expected response:

```json
{
  "status": "ok"
}
```

### Step 8: Open Swagger API Docs

```text
http://localhost:5000/api-docs
```

### Step 9: Common Backend Commands

```bash
npm run dev
npm start
npm audit --omit=dev
```

### Step 10: Backend Troubleshooting

If database connection fails:

- Check PostgreSQL service is running.
- Check database name exists.
- Check username/password in `DATABASE_URL`.
- Check port `5432`.

If port `5000` is already used:

- Change `PORT` in `.env`.
- Or stop the existing process.

## 17. Backend Future Scope

- Hash refresh tokens before saving.
- Use HTTP-only cookies for tokens.
- Add refresh token rotation.
- Add database migrations with Prisma, Knex, or node-pg-migrate.
- Add automated unit and integration tests.
- Add Docker Compose for PostgreSQL and backend.
- Store images in S3, Cloudinary, or CDN.
- Add Redis caching for high-traffic listing searches.
- Add background jobs for image optimization and email notifications.
- Add structured logging and request tracing.
- Add admin APIs for moderation.
