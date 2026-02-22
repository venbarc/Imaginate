# Imaginate

Minimalist image discovery app with a MERN-style setup.

## Structure
- client: Vite + React + TypeScript
- server: Node.js + Express + MongoDB

## Setup
1. Copy env templates:
- server/.env.example -> server/.env
- client/.env.example -> client/.env
2. Fill in:
- MONGODB_URI
- UNSPLASH_ACCESS_KEY
- JWT_SECRET
3. Install deps:
- cd server && npm install
- cd client && npm install

## Run
- server: npm run dev (http://localhost:5000)
- client: npm run dev (http://localhost:5173)

## Notes
- The /api/photos endpoint proxies Unsplash.
- Saved endpoints require an auth token.
