# Real Estate Listing Platform

A scalable real estate listing platform built with:

- Frontend: Next.js App Router + Tailwind CSS
- Backend: Node.js + Express
- Database: PostgreSQL
- API documentation: Swagger/OpenAPI

## Structure

- `backend/` - Express API server
- `frontend/` - Next.js application

## Backend

Run from `backend`:

```bash
npm install
npm run dev
```

Create a `.env` file using `backend/.env.example` before starting the API.

API docs are exposed at:

```text
http://localhost:5000/api-docs
```

## Frontend

Run from `frontend`:

```bash
npm install
npm run dev
```

Create a `.env.local` file using `frontend/.env.local.example` if the API is not running at `http://localhost:5000/api`.

## Assignment Coverage

- Authentication: registration, login, JWT access token, refresh token storage, refresh endpoint, logout endpoint, and protected CRUD/inquiry APIs.
- Property listings: create, edit, delete, list, detail pages, ownership checks, multipart image upload with type and size limits.
- Search and filtering: keyword/city search, min/max budget, property type, bedrooms, sorting, and pagination.
- Scalability: cursor pagination is the default listing strategy; offset pagination is kept as a fallback for simple clients. PostgreSQL indexes cover search, city, type, bedrooms, price, created date, and common composite filter/sort paths.
- Similar properties: recommendations rank by city, property type, bedroom match, then price proximity.
- Leads/inquiries: duplicate per-user/per-property inquiries are blocked, owners cannot inquire on their own listings, message length is validated, and inquiry submissions are rate-limited per user/property.
- SEO: property detail pages use Next.js server rendering with ISR (`revalidate = 60`) and dynamic metadata/Open Graph data.
- Swagger/OpenAPI: route-level documentation is available at `/api-docs`.
