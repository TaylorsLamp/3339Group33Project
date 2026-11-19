# Backend
Use Node.js 22 and MongoDB. Configuration is in the committed .env; the current URI uses a dedicated local course database.

```powershell
npm ci
npm run db:init
npm start
```

Development restart: `npm run dev`. Integration tests: `npm test` (requires local MongoDB; creates a separate temporary database).
See the repository README for every environment variable, hosted MongoDB setup, API security rules and deployment instructions.
