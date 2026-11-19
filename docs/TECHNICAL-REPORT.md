# Sprint 3 Technical Report
Group 33 | CIS 3339 Data Platform | November 18, 2026

## 1. System and scope
Repository: https://github.com/TaylorsLamp/3339Group33Project

The application supports community health workers who manage clients, organization services, events and attendance. Sprint 3 integrates the existing Vue frontend with Express and MongoDB, implements access control and organization isolation, and adds repeatable setup and deployment documentation.

Architecture: browser / Vue 3 + Pinia + Vue Router -> Axios HTTP requests with bearer JWT -> Express authentication and role middleware -> organization-scoped Mongoose queries -> MongoDB. Responses return through the API and Axios interceptor to reactive views.

Clients use the template's orgs array. Events, services and users use org. A verified JWT carries orgId; the shared withOrg helper maps that identity to the appropriate database field. This preserves existing records and frontend contracts while enforcing tenant boundaries.

## 2. Security and backend integration (S1)
POST /users/login looks up a user within the configured organization and compares a bcrypt hash. Unknown usernames and wrong passwords produce the same message. Successful authentication returns an eight-hour signed JWT containing name, role, orgId and subject. Providing username as name resolves the frontend session decoder's required display-name field.

requireAuth verifies JWT signatures/expiration and validates organization identity and role. All client, event and service routes, including dashboard data, require authentication. requireRole('editor') protects every mutation. Viewer UI restrictions are backed by server-side 403 responses, so direct requests cannot bypass them.

withOrg scopes reads, updates, deletes, relationship queries and dashboard aggregates to the token's organization. Allowlisted request fields prevent organization or operator injection through updates. Services referenced by events must belong to the same organization. Organization fields and attendees cannot be changed through generic event editing.

CORS emits only the configured frontend origin. CORS controls browsers; JWT and role checks enforce API authorization. The public organization-name endpoint returns only the configured organization's display name.

## 3. Registration and errors (B1, B2)
Registration preserves the template routes: PUT /events/register and PUT /events/deregister, with event and client query parameters. Both first resolve the client and event within the signed-in organization or return 404. Atomic $addToSet prevents duplicate attendance, including concurrent calls. $pull removes attendance safely.

Repeat registration returns 200 with {"message":"Already registered"}; repeat deregistration returns 200 with {"message":"Not registered"}. First successful calls return a message confirming the change. Registration is the only API operation allowed to change event attendees.

One error handler returns {"error":"Human readable message"}. Invalid data and malformed IDs return 400; missing records 404; viewer mutations 403; unauthenticated requests 401; referenced-record deletion conflicts 409; unexpected failures 500 with a generic message. Raw MongoDB errors, stack traces and request credentials are not returned.

GET /health requires no login. It returns status ok/db connected with HTTP 200, or unavailable/disconnected with HTTP 503. Startup waits for MongoDB, validates configuration and exits unsuccessfully if it cannot connect.

## 4. Database initialization (D1)
npm run db:init validates environment values and creates the configured organization, user/user viewer, admin/admin editor, 15 clients, 15 active services, 15 events and one registration. Passwords are hashed with bcrypt. The users collection has a unique organization/username index; organization indexes support scoped data access.

Organization-specific deterministic sample IDs make initialization repeatable. Rerunning preserves existing sample/application records, and deliberately synchronizes the two demo account roles and passwords. There is no destructive reset option. Event dates are relative to the first initialization.

backend/.env and frontend/.env are included for the course grading exception. The working backend URI currently uses a dedicated local database named group33_course. It is not evidence of remote database access. A hosted course database URI and network authorization must be supplied before remote grading can be claimed.

## 5. Frontend and deployment (D2)
The frontend uses the real Axios API for dashboard, authentication, clients, services, events and registration. No frontend mock provider was found. Integration corrections include the exact-case eventDetails.vue import for case-sensitive hosts, the JWT name claim, event-description binding, readable API error toasts, registration-message handling and the dashboard detail-navigation callback.

The Vite production build succeeds. Root-relative asset paths support nested history routes, and public/_redirects provides Netlify's index.html fallback. Nginx can use try_files $uri $uri/ /index.html. A subdirectory host requires a corresponding Vite base change and rebuild.

Verified local topology: MongoDB at 127.0.0.1:27017, API at localhost:3000, and frontend production preview at localhost:5173. npm start uses Node directly, removing the undeclared nodemon dependency. Lockfiles support npm ci.

For hosted deployment, configure the API's MONGO_URL, ORG_ID, JWT_SECRET and CORS_ORIGIN; run initialization; deploy the backend with npm ci --omit=dev and npm start. Set VITE_ROOT_API to the HTTPS API origin before building and uploading frontend/dist to a static host with SPA fallback. CORS_ORIGIN must match the HTTPS frontend origin exactly.

## 6. Validation evidence
Verified on Node.js 22.14.0 with local MongoDB. Commands: backend npm run db:init; backend npm test; frontend npm run build. Seven reported tests pass (six grouped integration cases plus the parent test). Tests use a new group33_test_* database and remove only that database after completion, without using the grading database URI.

The integration suite verifies initializer repeatability and sample counts, bcrypt hashes, both account logins and JWT identity, health, CORS, invalid/expired tokens, protected dashboard data, uniform missing/validation/unexpected error responses, all viewer mutation denials, organization isolation on reads and writes, foreign registration/service rejection, concurrent duplicate registration, repeat deregistration, deletion protection and editor CRUD.

The build verifies module resolution and asset generation. HTTP smoke checks verify production HTML fallback and referenced assets. Interactive browser verification could not be completed because the browser automation host was unavailable; docs/SPRINT3-CHECKLIST.md supplies the manual browser walkthrough. Public deployment and a remotely reachable database have not been verified.
