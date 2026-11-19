# Sprint 3 verification and submission
Read VALIDATION-STATUS.md first: the local MongoDB service has recovered and the latest backend rerun passes all seven tests. Complete the manual browser walkthrough before the presentation.
## Rubric evidence
| Requirement | Implementation/evidence | Remaining |
| --- | --- | --- |
| S1 authentication/roles/isolation | JWT middleware, shared withOrg, locked CORS; backend integration tests | Confirm in deployed environment |
| B1 registration | Scoped client/event checks, atomic addToSet/pull; concurrency/idempotency tests | Show workflow in video |
| B2 errors/health | Uniform JSON errors; 400/404/500 tests; public health | Check hosted API health |
| D1 initialization | db:init, bcrypt, indexes, 15 rows/list, repeatability tests, tracked env files | Replace local URI with working hosted course MongoDB URI |
| D2 production frontend | Build and preview, exact-case Vue import, root asset paths, SPA fallback | Public hosting only if required |
| Documentation | Root README, technical report PDF, presentation script | Team review and recording |
| Remote MongoDB (5 points) | Local database is verified | Hosted database and remote access still required |

## Browser walkthrough
Run the production preview at port 5173 as documented.
1. Log in as user/user. Open clients, services and events, search and view details. Use at least 15 seeded rows to check sorting, next/previous and search page reset.
2. Refresh a nested detail URL and confirm the session survives. Direct /clientform, /serviceform and /eventform navigation as viewer must return to the dashboard.
3. Confirm create/update/delete and registration actions are unavailable to viewer. Use the API test output to demonstrate direct requests also return 403.
4. Log out, then log in as admin/admin. Create a client (first/last name, primary phone, city), active service and future event.
5. Add the service to the event. Register the client, confirm attendance, remove registration. Update records and delete the demo event, service and client in that order.
6. Refresh a detail route, then log out. Confirm private routes require login.
7. Stop the API and reload a list to demonstrate readable error/retry behavior. Restart it and retry.

## 13-minute group presentation
| Time | Content |
| --- | --- |
| 0:00-1:00 | Team introductions, community-health use case and Vue -> Express -> MongoDB architecture |
| 1:00-2:30 | Environment variable roles (avoid revealing credentials), npm ci, db:init twice and initialization summary |
| 2:30-4:00 | user/user login, lists and nested refresh, denied viewer route/action |
| 4:00-7:00 | admin/admin login, client/service/event creation and updates, registration/deregistration |
| 7:00-9:00 | npm test: direct viewer 403, organization isolation, duplicate registration and JSON errors; explain test database separation |
| 9:00-11:00 | npm run build, production preview, nested route refresh, API health and CORS/deployment explanation |
| 11:00-12:00 | Remote MongoDB proof after hosted URI is supplied; describe remaining limitations honestly |
| 12:00-13:00 | Team contributions, test results and closing demonstration |

## Before Canvas submission
- Review and commit the final files; do not include node_modules or dist.
- Push to the existing Sprint 2 repository; verify the graded default branch contains the changes.
- Submit repository link: https://github.com/TaylorsLamp/3339Group33Project
- Supply backend/.env and frontend/.env with a verified hosted course database connection.
- Submit output/pdf/Sprint-3-Technical-Report.pdf after team review.
- Include deployed application URLs if required.
- Record 10-15 minutes, obtain the SharePoint video link, and share access with the class Teams group.
- Submit the video link in Canvas and complete individual peer review separately.
