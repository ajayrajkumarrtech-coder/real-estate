# Frontend README

This document explains the Next.js frontend for the real-estate listing platform. It is written for assignment review and interview explanation.

## 1. Frontend Overview

The frontend is built with:

- Next.js App Router
- React
- Tailwind CSS
- Native `fetch` API for backend integration
- Client components for forms, auth state, filters, and inquiry actions
- Server components for SEO-friendly property details

The frontend supports property browsing, login/register, property creation/editing, owner/buyer-specific property detail behavior, and inquiry management.

## Required Software

Install these before running the frontend:

| Software | Required For | Notes |
|---|---|---|
| Node.js | Running Next.js | Use Node.js 18.18 or newer. Node.js 20 LTS is recommended. |
| npm | Installing frontend packages | Comes with Node.js. |
| Backend API | Loading real data | Backend should run on `http://localhost:5000`. |
| VS Code | Code editing | Optional, but recommended. |
| Modern Browser | Testing UI | Chrome, Edge, Firefox, or Safari. |

Check installation:

```bash
node --version
npm --version
```

## 2. Folder Structure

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

## 3. Frontend Setup Steps

### Step 1: Install Required Software

Install:

- Node.js 18.18 or newer.
- npm.
- A modern browser.

The backend should also be installed and running because the frontend fetches listing, auth, and inquiry data from the backend API.

### Step 2: Start Backend First

From the backend folder:

```bash
cd backend
npm install
npm run dev
```

Backend should be available at:

```text
http://localhost:5000
```

### Step 3: Go To Frontend Folder

```bash
cd frontend
```

### Step 4: Install Frontend Dependencies

```bash
npm install
```

This installs:

- Next.js
- React
- Tailwind CSS
- PostCSS
- Autoprefixer

### Step 5: Create Frontend Environment File

```bash
cp .env.local.example .env.local
```

For Windows PowerShell, use:

```powershell
Copy-Item .env.local.example .env.local
```

Default API URL:

```text
NEXT_PUBLIC_API_URL=http://localhost:5000/api
API_URL=http://localhost:5000/api
```

If your backend runs on a different port, update both values.

### Step 6: Start Frontend Dev Server

```bash
npm run dev
```

Open the app:

```text
http://localhost:3000
```

### Step 7: Build For Production

```bash
npm run build
```

### Step 8: Start Production Build

After building:

```bash
npm start
```

### Step 9: Common Frontend Commands

```bash
npm run dev
npm run build
npm start
npm audit --omit=dev
```

### Step 10: Frontend Troubleshooting

If listings are not loading:

- Make sure backend is running.
- Check `NEXT_PUBLIC_API_URL` in `.env.local`.
- Open backend health URL: `http://localhost:5000/health`.

If port `3000` is already used:

- Next.js may ask to use another port.
- Or stop the process using port `3000`.

If build fails with `.next/trace` permission error on Windows:

- Stop the running frontend dev server.
- Delete the generated `.next` folder.
- Run `npm run build` again.

## 4. Root Layout

### `app/layout.js`

Purpose:

- Defines global HTML layout.
- Imports global Tailwind styles.
- Shows `NavBar` on every page.
- Defines default metadata for the app.

Flow:

1. Loads `globals.css`.
2. Renders `<NavBar />`.
3. Renders the active route via `{children}`.

Why it matters:

- Navigation and styling remain consistent across all pages.
- Every page shares the same base layout.

## 5. Global Styles

### `app/globals.css`

Purpose:

- Loads Tailwind base, components, and utilities.
- Defines basic body styling.
- Sets global box sizing.
- Makes images responsive by default.

Why it matters:

- Gives a consistent foundation for all UI screens.

## 6. API Integration

### `lib/api.js`

This file centralizes all API calls.

Functions:

| Function | Backend API |
|---|---|
| `fetchProperties()` | `GET /api/properties` |
| `fetchProperty()` | `GET /api/properties/:id` |
| `fetchSimilarProperties()` | `GET /api/properties/:id/similar` |
| `fetchMe()` | `GET /api/auth/me` |
| `loginUser()` | `POST /api/auth/login` |
| `registerUser()` | `POST /api/auth/register` |
| `createProperty()` | `POST /api/properties` |
| `updateProperty()` | `PUT /api/properties/:id` |
| `deleteProperty()` | `DELETE /api/properties/:id` |
| `submitInquiry()` | `POST /api/inquiries` |
| `fetchSentInquiries()` | `GET /api/inquiries/my` |
| `fetchReceivedInquiries()` | `GET /api/inquiries/received` |

Why this is good:

- API logic is not duplicated across pages.
- Error handling is centralized through `handleResponse()`.
- Components stay focused on UI behavior.

Future scope:

- Replace manual fetch calls with React Query or SWR.
- Add automatic token refresh.
- Add request retry and cancellation.
- Generate API client from Swagger/OpenAPI.

## 7. Auth State Handling

### `lib/auth.js`

Responsibilities:

- Stores access token.
- Stores refresh token.
- Stores current user.
- Reads current user from localStorage.
- Decodes JWT fallback user data.
- Clears session on logout.
- Emits `authchange` browser event.

Why this matters:

- Navbar updates after login/logout.
- Owner/buyer UI can check logged-in user.
- Auth state is reusable across pages.

Future scope:

- Move tokens to HTTP-only cookies.
- Add automatic refresh token flow.
- Add protected route wrapper.
- Add server-side auth checks for protected pages.

## 8. Format Helpers

### `lib/format.js`

Helpers:

- `formatPrice()` formats property price as INR.
- `formatDate()` formats dates for UI.

Why this matters:

- Keeps UI formatting consistent.
- Avoids repeated date/price logic in components.

## 9. Navigation Bar

### `components/NavBar.js`

Purpose:

Shows auth-aware navigation.

Guest view:

- Browse
- Login
- Register

Logged-in view:

- Browse
- Inquiries
- Post listing
- User badge
- Logout

Flow:

1. Reads access token and cached user.
2. Calls `/api/auth/me` to refresh user profile.
3. Updates UI based on auth state.
4. Handles logout by clearing local storage.

Why this matters:

- Prevents logged-in users from still seeing Login/Register.
- Gives owners quick access to post listings and inquiries.

Future scope:

- Add dropdown user menu.
- Add mobile hamburger navigation.
- Show notification count for new inquiries.
- Add protected navigation guards.

## 10. Home / Listing Page

### `app/page.js`

Route:

```text
/
```

Purpose:

Displays searchable and filterable property listings.

Main UI:

- Header section.
- Search bar.
- Filters.
- Listing cards.
- Loading skeletons.
- Error message.
- Load more button.

Flow:

1. Maintains filter state:
   - search
   - city
   - min price
   - max price
   - type
   - bedrooms
   - sort
2. Calls `fetchProperties()`.
3. Shows loading UI while API is running.
4. Renders `PropertyCard` for each listing.
5. Uses cursor pagination for Load More.

Why this matters:

- Covers search, filtering, sorting, and scalable pagination.
- Provides proper loading and error states.

Future scope:

- Sync filters with URL query params.
- Add debounced search.
- Add map view.
- Add saved filters.
- Add property count from backend.

## 11. Search Bar Component

### `components/SearchBar.js`

Purpose:

Reusable search input.

Flow:

1. Receives current value.
2. Calls `onChange()` when user types.
3. Parent page reloads listing data.

Future scope:

- Add debounce.
- Add autocomplete.
- Add recent searches.

## 12. Filters Component

### `components/Filters.js`

Purpose:

Reusable filters for listing search.

Filters:

- City
- Minimum budget
- Maximum budget
- Property type
- Bedrooms
- Sort

Flow:

1. Receives filter object.
2. Updates parent state on field change.
3. Reset button clears filters.

Future scope:

- Add locality filter.
- Add amenities.
- Add area range.
- Add furnished/unfurnished option.
- Add transaction type: rent/sale.

## 13. Property Card Component

### `components/PropertyCard.js`

Purpose:

Reusable card for displaying a property summary.

Shows:

- Image
- City
- Type
- Title
- Description
- Price
- Bedrooms

Flow:

1. Receives property object.
2. Displays first property image.
3. Links to property detail page.

Future scope:

- Add favorite/save button.
- Add verified badge.
- Add image carousel preview.
- Add compare checkbox.

## 14. Login Page

### `app/login/page.js`

Route:

```text
/login
```

Purpose:

Allows user to sign in.

Flow:

1. Stores email/password in state.
2. Calls `loginUser()`.
3. Saves returned user and tokens using `setAuthSession()`.
4. Redirects user to home page.
5. Shows loading and error states.

Future scope:

- Add forgot password.
- Add email verification warning.
- Add social login.
- Add form schema validation.

## 15. Register Page

### `app/register/page.js`

Route:

```text
/register
```

Purpose:

Allows new user registration.

Flow:

1. Stores name, email, and password in state.
2. Calls `registerUser()`.
3. Saves returned tokens and user.
4. Redirects user to create listing page.
5. Shows loading and error states.

Future scope:

- Add confirm password.
- Add password strength meter.
- Add OTP/email verification.
- Add terms acceptance.

## 16. Create Property Page

### `app/properties/new/page.js`

Route:

```text
/properties/new
```

Purpose:

Allows authenticated user to post a listing.

Flow:

1. Renders `PropertyForm`.
2. Checks access token before submit.
3. Creates `FormData`.
4. Calls `createProperty()`.
5. Redirects to the new property detail page.
6. Shows validation/API errors from form.

Future scope:

- Add client-side protected route redirect.
- Add draft saving.
- Add image preview before upload.
- Add address autocomplete.
- Add step-by-step listing wizard.

## 17. Property Form Component

### `components/PropertyForm.js`

Purpose:

Reusable form for create and edit listing.

Fields:

- Title
- City
- Description
- Type
- Price
- Bedrooms
- Images

Flow:

1. Initializes state from optional `initialData`.
2. Builds `FormData` on submit.
3. Appends images.
4. Calls parent `onSubmit()`.
5. Shows loading and error states.

Used by:

- `/properties/new`
- `/properties/[id]/edit`

Future scope:

- Add drag-and-drop upload.
- Add client-side image previews.
- Add Zod validation.
- Add multi-step form sections.
- Add amenities and location map.

## 18. Property Detail Page

### `app/properties/[id]/page.js`

Route:

```text
/properties/:id
```

Purpose:

Shows complete property detail.

SEO behavior:

- Uses `generateMetadata()`.
- Creates dynamic title and description.
- Adds Open Graph image.
- Uses `revalidate = 60`.

Data loaded:

- Property details.
- Similar properties.

UI sections:

- Image gallery.
- Property summary.
- Price and core details.
- About property.
- Similar listings.
- Owner/buyer contact panel.

Flow:

1. Reads dynamic route ID.
2. Fetches property.
3. Fetches similar properties.
4. Renders server-side content.
5. Passes property to `PropertyContactPanel`.

Future scope:

- Add image gallery modal.
- Add map/location section.
- Add JSON-LD structured data.
- Add contact phone masking.
- Add property analytics.

## 19. Property Contact Panel

### `components/PropertyContactPanel.js`

Purpose:

Shows different UI based on logged-in user's relationship to the property.

Buyer view:

- Shows `InquiryForm`.

Owner view:

- Shows received inquiries.
- Shows edit button.
- Does not show inquiry form.

Flow:

1. Reads current user.
2. Compares `user.id` with `property.user_id`.
3. If owner, calls `fetchReceivedInquiries()`.
4. If buyer/guest, renders inquiry form.

Why this matters:

- Fixes incorrect logic where owners could contact themselves.
- Gives owners their leads directly on listing details.

Future scope:

- Add inquiry status updates.
- Add reply/contact action.
- Add unread count.
- Add owner lead analytics.

## 20. Inquiry Form

### `components/InquiryForm.js`

Purpose:

Allows buyers to send an inquiry.

Flow:

1. Requires login token.
2. Validates minimum and maximum message length.
3. Calls `submitInquiry()`.
4. Shows success or error message.
5. Clears message after success.

Future scope:

- Add phone number field.
- Add CAPTCHA for suspicious users.
- Add message templates.
- Add inquiry category.

## 21. Edit Property Page

### `app/properties/[id]/edit/page.js`

Route:

```text
/properties/:id/edit
```

Purpose:

Allows listing owner to edit/delete own property.

Flow:

1. Reads route property ID.
2. Fetches property.
3. Checks current user owns property.
4. Shows `PropertyForm` with initial data.
5. Calls `updateProperty()` on submit.
6. Provides delete listing section.
7. Calls `deleteProperty()` after confirmation.

Why this matters:

- Frontend blocks non-owner editing.
- Backend also enforces ownership, so security does not rely on UI.

Future scope:

- Add better confirmation modal.
- Add soft delete.
- Add listing status management.
- Add audit history.

## 22. Inquiries Page

### `app/inquiries/page.js`

Route:

```text
/inquiries
```

Purpose:

Central inquiry dashboard for logged-in users.

Tabs:

- Received
- Sent

Received tab:

- Shows buyer messages on user's own properties.
- Shows sender name/email.
- Links to related property.

Sent tab:

- Shows inquiries sent by the user.
- Links to related property.

Flow:

1. Checks access token.
2. Loads received inquiries.
3. Loads sent inquiries.
4. Displays tabbed interface.
5. Handles loading, empty, and error states.

Future scope:

- Add unread/read state.
- Add owner response workflow.
- Add filtering by property.
- Add lead status pipeline.
- Add email or SMS contact actions.

## 23. Frontend Future Scope

- Add route-level protected auth wrapper.
- Add React Query or SWR for API cache management.
- Add automatic token refresh.
- Add URL-synced filters.
- Add map-based search.
- Add favorites/saved listings.
- Add comparison feature.
- Add image carousel and optimized Next Image usage.
- Add accessibility audit.
- Add full test coverage with Playwright and React Testing Library.
