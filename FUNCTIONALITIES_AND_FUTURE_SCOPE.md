# Functionalities And Future Scope

This document summarizes the total implemented functionality and future improvement scope for each major feature in the real-estate listing platform.

## 1. Authentication

### Implemented Functionalities

- User registration.
- User login.
- Password hashing with bcrypt.
- JWT access token generation.
- Refresh token generation.
- Refresh token persistence in PostgreSQL.
- Refresh access token API.
- Logout API.
- Current user API.
- Protected route middleware.
- Frontend auth-aware navbar.
- Frontend session persistence through localStorage.

### Related APIs

```text
POST /api/auth/register
POST /api/auth/login
POST /api/auth/refresh
POST /api/auth/logout
GET  /api/auth/me
```

### Related Frontend

```text
/login
/register
components/NavBar.js
lib/auth.js
lib/api.js
```

### Future Scope

- Store refresh tokens in hashed form.
- Move tokens to HTTP-only secure cookies.
- Add refresh token rotation.
- Add forgot password flow.
- Add email verification.
- Add logout from all devices.
- Add role-based access control.
- Add social login if required.

## 2. Property Listing

### Implemented Functionalities

- Authenticated users can create property listings.
- Authenticated users can edit their own listings.
- Authenticated users can delete their own listings.
- All users can view all listings.
- All users can view property details.
- Backend ownership validation.
- Frontend owner-only edit protection.
- Multipart image upload.
- Image MIME validation.
- Image file-size limit.
- Multiple images per listing.
- Property images stored as JSONB URL array.
- Reusable frontend create/edit property form.

### Related APIs

```text
GET    /api/properties
GET    /api/properties/:id
POST   /api/properties
PUT    /api/properties/:id
DELETE /api/properties/:id
```

### Related Frontend

```text
/
/properties/new
/properties/[id]
/properties/[id]/edit
components/PropertyCard.js
components/PropertyForm.js
```

### Future Scope

- Store images in S3, Cloudinary, or another CDN.
- Add image compression and resizing.
- Add property status: draft, active, rented, sold.
- Add amenities.
- Add area, floor, furnishing, bathrooms, parking.
- Add exact locality and map coordinates.
- Add soft delete instead of hard delete.
- Add admin listing moderation.
- Add property verification badges.

## 3. Search, Filtering, Sorting, And Pagination

### Implemented Functionalities

- Search by city/location/keyword.
- Filter by minimum budget.
- Filter by maximum budget.
- Filter by property type.
- Filter by bedrooms.
- Sort by newest.
- Sort by price low to high.
- Sort by price high to low.
- Cursor pagination.
- Offset pagination fallback.
- Frontend Load More button.
- Loading and error states.

### Related API

```text
GET /api/properties
```

### Supported Query Params

```text
search
city
minPrice
maxPrice
type
bedrooms
sort
limit
cursor
page
```

### Related Frontend

```text
app/page.js
components/SearchBar.js
components/Filters.js
components/PropertyCard.js
```

### Future Scope

- Add debounced search.
- Sync filters with URL query params.
- Add autocomplete suggestions.
- Add locality-based search.
- Add map/distance search.
- Add PostGIS for geospatial search.
- Add Elasticsearch/OpenSearch for very large datasets.
- Add Redis caching for common searches.
- Add saved searches and alerts.

## 4. Scalability For 50,000+ Records

### Implemented Functionalities

- Cursor pagination as default listing strategy.
- Offset pagination only as fallback.
- Indexed city search.
- Indexed price filtering.
- Indexed property type filtering.
- Indexed bedroom filtering.
- Indexed newest sorting.
- Indexed price sorting.
- Composite indexes for common query combinations.
- Trigram search index.
- API response includes pagination metadata.

### Related Files

```text
backend/schema.sql
backend/src/controllers/propertyController.js
```

### Future Scope

- Add query plan analysis with `EXPLAIN ANALYZE`.
- Add database migrations.
- Add read replicas.
- Add materialized views for high-traffic aggregations.
- Add Redis caching.
- Add background indexing pipeline.
- Add database partitioning if records grow into millions.

## 5. Similar Properties

### Implemented Functionalities

- Similar properties shown on detail page.
- Recommendation considers same city.
- Recommendation considers same property type.
- Recommendation considers same bedroom count.
- Recommendation considers price proximity.
- Recommendation excludes current property.

### Related API

```text
GET /api/properties/:id/similar
```

### Related Frontend

```text
app/properties/[id]/page.js
components/PropertyCard.js
```

### Future Scope

- Use radius-based location matching.
- Include amenities in similarity score.
- Include price bucket matching.
- Include user browsing behavior.
- Add ML or vector-search recommendations.
- Cache similar property results.

## 6. Lead And Inquiry Module

### Implemented Functionalities

- Logged-in users can contact property owners.
- Owners cannot inquire on their own listings.
- Duplicate inquiry per user/property is blocked.
- Inquiry message is validated.
- Inquiry submissions are rate-limited.
- Buyer can view sent inquiries.
- Owner can view received inquiries.
- Property detail page shows owner-specific received inquiries.
- Property detail page shows buyer-specific inquiry form.
- Inquiries dashboard has Received and Sent tabs.

### Related APIs

```text
POST /api/inquiries
GET  /api/inquiries/my
GET  /api/inquiries/received
```

### Related Frontend

```text
/inquiries
components/InquiryForm.js
components/PropertyContactPanel.js
lib/api.js
```

### Future Scope

- Add inquiry status: new, contacted, closed.
- Add owner replies.
- Add chat-style conversations.
- Add phone number masking.
- Add email/SMS notifications.
- Add CAPTCHA for suspicious users.
- Add spam scoring.
- Add admin abuse dashboard.

## 7. SEO

### Implemented Functionalities

- Property detail route is server-rendered.
- Dynamic metadata per property.
- Dynamic title.
- Dynamic description.
- Open Graph image support.
- ISR-style revalidation with `revalidate = 60`.

### Related Frontend

```text
app/properties/[id]/page.js
```

### Future Scope

- Add JSON-LD structured data.
- Add sitemap generation.
- Add robots.txt.
- Add canonical URLs.
- Add listing-specific share images.
- Add static generation for popular listings.

## 8. Swagger/OpenAPI Documentation

### Implemented Functionalities

- Swagger UI exposed at `/api-docs`.
- Auth routes documented.
- Property routes documented.
- Inquiry routes documented.
- Bearer auth documented.
- Request schemas documented.
- Response schemas documented.
- Query params documented.
- Path params documented.

### Related Backend

```text
backend/src/config/swagger.js
backend/src/routes/auth.js
backend/src/routes/properties.js
backend/src/routes/inquiries.js
```

### Future Scope

- Add more example responses.
- Add error response examples.
- Add API versioning.
- Generate API client from OpenAPI.
- Add Postman collection export.
- Add contract tests.

## 9. Frontend UI And UX

### Implemented Functionalities

- Responsive layout.
- Polished navbar.
- Auth-aware navigation.
- Listing grid.
- Search and filters.
- Property detail page.
- Owner-specific contact panel.
- Buyer inquiry form.
- Create/edit listing form.
- Delete listing UI.
- Inquiries dashboard.
- Loading states.
- Error states.
- Empty states.

### Related Frontend

```text
app/
components/
lib/
```

### Future Scope

- Add skeleton loaders for all async pages.
- Add toast notifications.
- Add modal confirmation components.
- Add image carousel.
- Add map UI.
- Add saved/favorite properties.
- Add compare properties.
- Add mobile bottom navigation.
- Add accessibility improvements.

## 10. Security And Protection

### Implemented Functionalities

- Password hashing.
- JWT authentication.
- Protected APIs.
- Ownership checks on backend.
- Validation on backend.
- Rate limiting.
- Helmet secure headers.
- CORS configuration.
- Image MIME validation.
- File size limits.
- Duplicate inquiry blocking.

### Future Scope

- HTTP-only cookies.
- CSRF protection if cookies are used.
- Refresh token hashing.
- Refresh token rotation.
- Audit logs.
- Admin moderation.
- API request logging with correlation IDs.
- Input sanitization for rich text fields.

## 11. Total Implemented API List

```text
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/refresh
POST   /api/auth/logout
GET    /api/auth/me

GET    /api/properties
GET    /api/properties/:id
GET    /api/properties/:id/similar
POST   /api/properties
PUT    /api/properties/:id
DELETE /api/properties/:id

POST   /api/inquiries
GET    /api/inquiries/my
GET    /api/inquiries/received

GET    /health
GET    /api-docs
```

## 12. Total Implemented Frontend Pages

```text
/                      Browse/search listings
/login                 Login user
/register              Register user
/properties/new        Create listing
/properties/[id]       Property detail and contact/owner view
/properties/[id]/edit  Edit/delete own listing
/inquiries             Sent and received inquiries
```

## 13. Suggested Final Production Improvements

- Add Docker Compose for easier setup.
- Add backend tests and frontend tests.
- Add cloud image storage.
- Add automatic access token refresh.
- Add migrations instead of running raw schema.
- Add Redis caching.
- Add PostGIS location search.
- Add monitoring and logging.
- Add deployment configuration.
