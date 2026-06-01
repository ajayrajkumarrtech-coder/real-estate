# Real Estate API Backend

Production-oriented Express.js backend for a scalable real-estate listing platform inspired by 99acres and NoBroker.

## Overview

This service provides authentication, property listing management, search/filtering, similar property recommendations, inquiry/lead management, and Swagger/OpenAPI documentation.

## Tech Stack

- Node.js
- Express.js
- PostgreSQL
- JWT authentication
- bcrypt password hashing
- Multer image uploads
- Express Validator
- Express Rate Limit
- Swagger/OpenAPI

## Requirements

Install these before running the backend:

- Node.js 18.18 or newer
- npm
- PostgreSQL
- psql or pgAdmin, optional but recommended

Check installed versions:

```bash
node --version
npm --version
psql --version
```

## Project Structure

```text
backend/
  schema.sql
  package.json
  .env.example
  uploads/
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

## Environment Setup

Create a PostgreSQL database:

```sql
CREATE DATABASE real_estate;
```

Create a backend environment file:

```bash
cp .env.example .env
```

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Example `.env`:

```text
PORT=5000
DATABASE_URL=postgres://postgres:postgres@localhost:5432/real_estate
JWT_SECRET=replace-with-a-long-random-secret
REFRESH_TOKEN_SECRET=replace-with-a-different-long-random-secret
TOKEN_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d
API_PUBLIC_URL=http://localhost:5000
```

Update the database username, password, host, and database name based on your local PostgreSQL setup.

## Installation

```bash
npm install
```

## Running The Backend

Development:

```bash
npm run dev
```

Production-style start:

```bash
npm start
```

Default backend URL:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/health
```

Swagger documentation:

```text
http://localhost:5000/api-docs
```

## API Summary

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/refresh` | Refresh access token |
| POST | `/api/auth/logout` | Revoke refresh token |
| GET | `/api/auth/me` | Get authenticated user |

### Properties

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/properties` | List/search/filter properties |
| GET | `/api/properties/:id` | Get property details |
| GET | `/api/properties/:id/similar` | Get similar properties |
| POST | `/api/properties` | Create property |
| PUT | `/api/properties/:id` | Update own property |
| DELETE | `/api/properties/:id` | Delete own property |

### Inquiries

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/inquiries` | Send inquiry to owner |
| GET | `/api/inquiries/my` | Get sent inquiries |
| GET | `/api/inquiries/received` | Get received inquiries |

## Search And Pagination

`GET /api/properties` supports:

- `search`
- `city`
- `minPrice`
- `maxPrice`
- `type`
- `bedrooms`
- `sort`
- `limit`
- `cursor`
- `page`

Cursor pagination is used by default for scalable listing reads. Offset pagination is retained as a fallback.

## Database Design

Main tables:

- `users`
- `properties`
- `refresh_tokens`
- `inquiries`

Key database features:

- Foreign-key relationships
- Cascading deletes
- Unique email constraint
- Unique inquiry constraint
- JSONB image storage
- Trigram search index
- Composite indexes for filters and sorting
- Cursor-pagination indexes

## Security

Implemented protections:

- bcrypt password hashing
- JWT protected APIs
- refresh token persistence
- ownership checks for update/delete
- request validation
- duplicate inquiry blocking
- per-user/per-property inquiry rate limiting
- global API rate limiting
- Helmet security headers
- image MIME and size validation

## Image Handling

Current approach:

- Multipart upload via Multer
- Maximum 6 images per property
- Image MIME validation
- Local file serving via `/uploads`
- Image URLs stored in PostgreSQL `images JSONB`

Production recommendation:

- Move uploads to S3, Cloudinary, or a CDN
- Store CDN URLs in PostgreSQL
- Add image resizing, compression, and malware scanning

## Verification Commands

Syntax check:

```bash
Get-ChildItem -Path src -Recurse -Filter *.js | ForEach-Object { node --check $_.FullName }
```

Audit:

```bash
npm audit --omit=dev
```

## Troubleshooting

Database connection error:

- Confirm PostgreSQL is running.
- Confirm database exists.
- Confirm `DATABASE_URL` credentials are correct.
- Confirm PostgreSQL is listening on port `5432`.

Port already in use:

- Change `PORT` in `.env`, or stop the process using port `5000`.

Swagger not loading:

- Confirm backend is running.
- Open `/health` first.
- Then open `/api-docs`.

## Future Improvements

- Hash refresh tokens before storage.
- Use HTTP-only secure cookies.
- Add refresh token rotation.
- Add automated tests.
- Add Docker Compose.
- Add migrations.
- Add Redis caching.
- Add S3/Cloudinary image storage.
- Add PostGIS for map/location search.
- Add structured logging and monitoring.
