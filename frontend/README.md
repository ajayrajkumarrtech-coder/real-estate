# Real Estate Frontend

Professional Next.js frontend for a scalable real-estate listing platform inspired by 99acres and NoBroker.

## Overview

This application provides a responsive real-estate marketplace UI with listing search, property detail pages, owner/buyer-specific inquiry behavior, authentication screens, listing management, and an inquiries dashboard.

## Tech Stack

- Next.js App Router
- React
- Tailwind CSS
- Server Components for SEO-friendly pages
- Client Components for forms, auth state, filters, and interactions
- Native `fetch` API for backend integration

## Requirements

Install these before running the frontend:

- Node.js 18.18 or newer
- npm
- Modern browser such as Chrome, Edge, Firefox, or Safari
- Backend API running on `http://localhost:5000`

Check installed versions:

```bash
node --version
npm --version
```

## Project Structure

```text
frontend/
  package.json
  next.config.js
  tailwind.config.js
  postcss.config.js
  .env.local.example
  app/
    layout.js
    globals.css
    page.js
    login/
      page.js
    register/
      page.js
    inquiries/
      page.js
    properties/
      new/
        page.js
      [id]/
        page.js
        edit/
          page.js
  components/
    NavBar.js
    PropertyCard.js
    SearchBar.js
    Filters.js
    PropertyForm.js
    InquiryForm.js
    PropertyContactPanel.js
  lib/
    api.js
    auth.js
    format.js
```

## Environment Setup

Create the frontend environment file:

```bash
cp .env.local.example .env.local
```

Windows PowerShell:

```powershell
Copy-Item .env.local.example .env.local
```

Default values:

```text
NEXT_PUBLIC_API_URL=http://localhost:5000/api
API_URL=http://localhost:5000/api
```

If the backend runs on another host or port, update both values.

## Installation

```bash
npm install
```

## Running The Frontend

Start the backend first:

```bash
cd ../backend
npm install
npm run dev
```

Then start the frontend:

```bash
cd ../frontend
npm run dev
```

Default frontend URL:

```text
http://localhost:3000
```

Production build:

```bash
npm run build
```

Start production build:

```bash
npm start
```

## Pages

| Route | Description |
|---|---|
| `/` | Browse, search, filter, sort, and paginate listings |
| `/login` | User login |
| `/register` | User registration |
| `/properties/new` | Create a property listing |
| `/properties/[id]` | SEO-friendly property detail page |
| `/properties/[id]/edit` | Edit/delete own property |
| `/inquiries` | Sent and received inquiry dashboard |

## Key Components

### `NavBar`

Auth-aware navigation.

- Guest users see Login and Register.
- Logged-in users see Inquiries, Post listing, user badge, and Logout.

### `PropertyCard`

Reusable listing card used on listing grids and similar-property sections.

Shows:

- property image
- city
- type
- title
- description
- price
- bedrooms

### `SearchBar`

Reusable search input for city, location, and keyword search.

### `Filters`

Reusable filtering controls.

Supports:

- city
- min budget
- max budget
- property type
- bedrooms
- sorting

### `PropertyForm`

Reusable create/edit property form.

Supports:

- title
- city
- description
- property type
- price
- bedrooms
- image uploads

### `InquiryForm`

Buyer inquiry form.

Only buyers or non-owners see this form on the property detail page.

### `PropertyContactPanel`

Owner/buyer-aware contact panel.

- Owner sees received inquiries for the listing.
- Buyer sees inquiry form.
- Owner cannot send inquiry on own property.

## API Integration

API calls are centralized in:

```text
lib/api.js
```

Main functions:

- `fetchProperties`
- `fetchProperty`
- `fetchSimilarProperties`
- `fetchMe`
- `loginUser`
- `registerUser`
- `createProperty`
- `updateProperty`
- `deleteProperty`
- `submitInquiry`
- `fetchSentInquiries`
- `fetchReceivedInquiries`

## Authentication Flow

Auth helpers are stored in:

```text
lib/auth.js
```

Frontend auth behavior:

1. Login/register stores access token, refresh token, and user.
2. Navbar reads auth state.
3. Navbar calls `/api/auth/me` to verify current user.
4. Logout clears stored session.
5. Owner/buyer UI checks current user against property owner ID.

## SEO

The property detail page uses:

- Next.js dynamic route
- server-side data fetching
- `generateMetadata`
- Open Graph image metadata
- `revalidate = 60`

This makes property pages crawlable and SEO-friendly.

## UI And UX

Implemented UI states:

- loading states
- error states
- empty states
- responsive listing grid
- owner-specific inquiry panel
- buyer-specific inquiry form
- dashboard-style inquiry page
- polished form states

## Common Commands

```bash
npm run dev
npm run build
npm start
npm audit --omit=dev
```

## Troubleshooting

Listings not loading:

- Confirm backend is running at `http://localhost:5000`.
- Confirm `NEXT_PUBLIC_API_URL` in `.env.local`.
- Open `http://localhost:5000/health`.

Login not updating navbar:

- Clear browser localStorage.
- Login again.
- Confirm `/api/auth/me` works.

Windows `.next/trace` permission error:

- Stop the running frontend dev server.
- Delete the generated `.next` folder.
- Run `npm run build` again.

Port `3000` already in use:

- Stop the existing process, or allow Next.js to use another port.

## Future Improvements

- Add React Query or SWR for caching.
- Add automatic token refresh.
- Move auth tokens to HTTP-only cookies.
- Sync filters to URL query params.
- Add debounced search.
- Add map-based property discovery.
- Add favorites and saved listings.
- Add image carousel/gallery.
- Add toast notifications.
- Add Playwright and component tests.
- Add accessibility audit.
