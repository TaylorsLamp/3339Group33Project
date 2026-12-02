# Group 33 - Sprint 3
Vue 3/Vite frontend, Express API and MongoDB for community-health clients, services, events and registrations.

Repository: https://github.com/TaylorsLamp/3339Group33Project

## Requirements and quick start
Use Node.js 22 (verified with 22.14.0), npm 10 and MongoDB. The committed backend configuration uses a dedicated **local** database, `group33_course`, at `127.0.0.1:27017`. Start MongoDB before continuing. It is not remotely accessible.

From the repository root:
```powershell
cd backend
npm ci
npm run db:init
npm start
```
In a second terminal:
```powershell
cd frontend
npm ci
npm run build
npm run serve
```
Open http://localhost:5173. This serves the production bundle for the final demo. For development use `npm run dev` instead. API health: http://localhost:3000/health.

| Account | Password | Role | Access |
| --- | --- | --- | --- |
| admin | admin | editor | Read, create, update, delete, register and deregister |
| user | user | viewer | Read only |

## Committed grading configuration
Both `backend/.env` and `frontend/.env` are tracked as requested by the course. These contain course-only values. Keep personal or production credentials out of these files.

| Backend variable | Meaning |
| --- | --- |
| MONGO_URL | MongoDB database connection URI; currently local, replace for remote grading |
| PORT | API listening port, 3000 |
| ORG_ID | Organization ObjectId created by initialization |
| JWT_SECRET | Course-only JWT signing secret, at least 32 characters |
| CORS_ORIGIN | Frontend origin, currently http://localhost:5173; local localhost/127.0.0.1 aliases on the same port are also allowed |
| SEED_VIEWER_USERNAME / SEED_VIEWER_PASSWORD | Required user/user account |
| SEED_EDITOR_USERNAME / SEED_EDITOR_PASSWORD | Required admin/admin account |

`frontend/.env` defines `VITE_ROOT_API=http://localhost:3000`. Vite embeds this public URL at build time. Rebuild after changing it; never put a database password or signing secret in a VITE variable. Backend environment is loaded relative to the backend directory, independent of the shell's directory.

## Initialization
`npm run db:init` validates configuration, creates the configured organization, hashes demo passwords with bcrypt, creates the unique organization/username index, and inserts 15 clients, 15 active services, 15 events and one registration. Dates are relative to the first initialization.

Rerunning preserves existing sample and application records and updates only the two demo accounts' roles/passwords to their documented values. Deterministic organization-specific sample IDs prevent duplicate samples. No reset command is provided. Database users need read/write and index creation privileges on this course database.

## Tests
With local MongoDB running:
```powershell
cd backend
npm test
```
The tests create and remove their own randomly named `group33_test_*` database, ignoring the grading database URI. They cover repeatable initialization, both logins, expired/invalid tokens, authentication on dashboard endpoints, all viewer mutation restrictions, cross-organization read/write denial, linked-record validation, concurrent duplicate registration, idempotent deregistration, editor CRUD, CORS and sanitized 400/404/500 errors.

Frontend checks (from `frontend`): `npm run lint`, `npm test`, `npm run build` and `npm run test:e2e`. Unit tests use Vitest/Vue Test Utils. Browser tests use the production build, Microsoft Edge locally and Chromium in CI, with an actual Express API and a disposable `group33_browser_*` MongoDB database; they never use the grading database URI. Install backend dependencies and run local MongoDB first. The browser API transport forwards requests to the isolated test server without mocking application responses. The production preview is started automatically if needed. GitHub Actions runs these checks on pushes and pull requests. See `docs/ACCESSIBILITY.md` for audit evidence.

## Deployment
The verified setup is a locally served production frontend at http://localhost:5173, API at http://localhost:3000, and local MongoDB. No public hosting URL has been provisioned.

To meet **remote MongoDB access** for grading:
1. Provision a dedicated hosted MongoDB database and database user, restricted to that course database.
2. Permit the API host and grader's source addresses in its network access configuration.
3. Replace MONGO_URL in backend/.env with the working hosted URI. Keep the database user separate from the application demo users.
4. Run `npm run db:init` and `npm start` from backend. Check /health and both logins from the grader's network.
5. Include the completed environment files in the private Canvas submission. Rotate/disable course credentials after grading.

For separate public frontend/API hosting:
1. Deploy backend with Node.js 22, `npm ci --omit=dev`, and `npm start`; configure its environment and hosted MongoDB URI.
2. Set CORS_ORIGIN to the exact HTTPS frontend origin, without a trailing slash.
3. Set VITE_ROOT_API to the HTTPS API origin, rebuild with `npm ci` and `npm run build`, and upload only frontend/dist.
4. Configure the static server to return index.html for unknown frontend routes. Netlify's rule is included in public/_redirects and copied into dist. For Nginx use `try_files $uri $uri/ /index.html;`. Keep real asset files intact.
5. This build targets the host root (`base: '/'`). Refresh /clientdetails/<existing-id> and confirm assets and API requests load. A subdirectory deployment requires changing Vite base and rebuilding.
6. Verify /health, both accounts, CRUD and registration against the deployed system. Vite preview is for local verification, not a public production server.

## API behavior and integration
All frontend workflows call the real Axios API; no mock provider is configured. The existing /id/:id, /update/:id and registration query-parameter routes remain compatible.

Login at POST /users/login signs an eight-hour JWT with name, role, orgId and subject. Authentication is required for all client/event/service reads and dashboard data. Writes require editor. A shared withOrg helper scopes database filters using the verified token; body organization fields are ignored. Client records retain the template's orgs array; services/events retain org.

PUT /events/register?event=<id>&client=<id> uses atomic $addToSet; repeat registration returns 200 with {"message":"Already registered"}. PUT /events/deregister uses $pull; repeats return {"message":"Not registered"}. Both validate the client and event within the token's organization. Events validate referenced services and ignore attendee changes through general edit/create requests.

Errors use {"error":"message"} with validation 400, missing records 404, permissions 403, missing authentication 401 and unexpected failures 500. /health is public; it returns 200 when connected, 503 when disconnected. Startup waits for MongoDB and fails with a nonzero exit code if configuration/connection fails.

## Remaining submission work
- See `docs/VALIDATION-STATUS.md`: MongoDB was restarted with administrator approval after the earlier disk-space failure. The latest backend rerun passes all seven tests; both demo logins and the production frontend respond successfully.
- Remote MongoDB access and public hosting have not been verified; the checked-in URI works locally only.
- Review the technical report at output/pdf/Sprint-3-Technical-Report.pdf and its editable source in docs/TECHNICAL-REPORT.md.
- Record the actual 10-15 minute group presentation, share its SharePoint link with the class Teams group, and submit it through Canvas.
- Commit/push this work to the same Sprint 2 repository and submit its link plus both .env files and the report through Canvas.
- Complete the individual peer evaluation when it opens.

No Git commit, push, video recording, SharePoint sharing or Canvas submission is performed by these setup commands. The application is a course demo; general-purpose user administration, password reset and public-service hardening are outside this sprint.
