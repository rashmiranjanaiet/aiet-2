# OppHub - Student Opportunities

Full-stack app with:
- Frontend: React + Vite
- Backend: Express + JWT auth
- Database: MongoDB (Mongoose)

## Prerequisites

- Node.js 20+
- Docker Desktop (for local MongoDB)

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start MongoDB with Docker:
   ```bash
   npm run db:up
   ```

3. Start the app:
   ```bash
   npm run dev
   ```

4. Open:
   `http://localhost:3000`

## Environment

Create a `.env` file if you want custom values:

```env
MONGO_URI=mongodb://127.0.0.1:27017/student_platform
JWT_SECRET=replace-with-a-long-random-secret
ADMIN_SEED_PASSWORD=admin123
```

If `.env` is not provided, development defaults are used.

## Useful Commands

- Build frontend: `npm run build`
- Type check: `npm run lint`
- View Mongo logs: `npm run db:logs`
- Stop database: `npm run db:down`
