## Regrip Real-Time Bidding System

This repo implements the Regrip India Pvt Ltd full‑stack assignment: a real‑time bidding platform for re‑engineered tyres, built with **Next.js + Tailwind** on the frontend and **Node.js + TypeScript + Express + PostgreSQL + Prisma + Redis + Socket.io** on the backend.

The entire stack runs with:

```bash
docker-compose up --build
```

Frontend is available at `http://localhost:3000`, backend at `http://localhost:4000`, and Swagger docs at `http://localhost:4000/api/docs`.

### High‑Level Architecture

- **Frontend (Next + Tailwind)**  
  - Landing page (`LandingPage`) with CTA **“Login / Join Auction”**.  
  - Dealer dashboard (`DealerDashboard`) showing live auctions, highest bid, leading bidder, and bid history sidebar.  
  - Onboarding modal (`OnboardingModal`) explaining how to bid and view live changes.  
  - Toasts via `sonner` for all success/error feedback.  
  - **Real‑time updates** via **Socket.io client**:
    - JWT used as Socket.io `auth.token`.  
    - `bid_update` events update `currentMaxBid` and leader without page refresh.  
    - Built‑in reconnection with exponential backoff; `ConnectionStatus` component reflects connectivity.

- **Backend (Node + TypeScript + Express)**  
  - Layered structure under `backend/src`:
    - `controllers/`: HTTP boundary (auth, auctions, bids).  
    - `services/`: business logic (auth, auction management, transactional bidding).  
    - `routes/`: Express routers per domain.  
    - `middleware/`: JWT auth and RBAC (`ADMIN`, `DEALER`).  
    - `sockets/`: Socket.io server with JWT auth and Redis Pub/Sub bridge.  
    - `config/`: env, Prisma client, Redis client, Swagger setup.  
    - `utils/`: JWT helper.  
  - **Prisma + PostgreSQL** for persistence; schema is in `backend/prisma/schema.prisma`.  
  - **Redis** is used for Pub/Sub to broadcast bid events to all Socket.io instances (horizontal scalability).

- **DevOps / Runtime**  
  - `Dockerfile.frontend` builds and runs the Next.js app.  
  - `Dockerfile.backend` builds the TypeScript backend, generates Prisma client, and runs migrations on startup.  
  - `docker-compose.yml` starts:
    - `postgres` (stateful DB)  
    - `redis` (Pub/Sub)  
    - `backend` (Express + Socket.io)  
    - `frontend` (Next.js)  
  - Example env files:
    - `backend/.env.example`
    - `frontend/.env.example`

### Race Condition Handling & Row‑Level Locking Strategy

**Problem:** Many dealers may bid on the same auction at the same time; the system must enforce:
- No negative bids.
- Each bid strictly greater than current max.
- No bids on closed/expired auctions.
- No double winners / inconsistent final state.

**Solution: transactional bidding with row‑level locking:**

- All bids go through `placeBidTransactional` in `backend/src/services/bidService.ts`.
- Implementation details:
  - Uses `prisma.$transaction(..., { isolationLevel: "Serializable" })` to wrap the bidding logic in a single DB transaction.
  - Inside the transaction, retrieves the auction row with:
    - `SELECT * FROM "Auction" WHERE id = $1 FOR UPDATE`
    - This **row‑level lock** guarantees only one transaction can modify that auction record at a time.
  - Validates business rules within the lock:
    - Auction exists and is `LIVE`.  
    - `endsAt` is in the future.  
    - `amount > currentMaxBid`.  
    - Role is `DEALER`, enforced at both service and middleware levels.
  - Creates the `Bid` record and updates the `Auction.currentMaxBid` and `leadingBidderId` under the same transaction.
  - Because both the bid insert and auction update run under a serializable, row‑locked transaction:
    - Competing bidders see a consistent `currentMaxBid`.  
    - At commit time, the database guarantees **no skipped increments** and **no double winners**.

**Idempotency & Double‑Click Safety**

- The `Bid` table has a `requestId` field marked `@unique`.
- The HTTP controller (`placeBidHandler`) accepts an optional `requestId`; if not supplied the server generates a UUID.
- In `placeBidTransactional`:
  - First checks for an existing bid with that `requestId`.  
  - If it exists, it **returns the existing bid and auction state** without creating a new one.  
  - This makes repeated submissions from UI double‑clicks, retries, or network glitches safe and idempotent.
- At the UI level, `AppProvider` uses a `bidLockRef` to debounce rapid clicks and show a “Bid already being processed…” message for very fast repeats.

### WebSocket & Real‑Time Strategy

- **Authentication**
  - Socket.io server (`backend/src/sockets/index.ts`) uses a connection middleware:
    - Reads `socket.handshake.auth.token`.  
    - Verifies JWT with the same secret as HTTP auth.  
    - Rejects unauthorized connections.

- **Redis Pub/Sub for Horizontal Scalability**
  - After a successful bid transaction, `bidService` publishes to `redis` channel `"bids"` with:
    - `{ type: "NEW_BID", payload: { auctionId, amount, bidderId } }`.
  - `sockets/index.ts`:
    - Creates a dedicated Redis subscriber.  
    - Subscribes to `"bids"` and on each message emits a Socket.io `bid_update` event to all connected clients.
  - This pattern works across multiple backend instances:
    - Any instance handling the winning transaction publishes to Redis.  
    - All instances’ Socket.io servers get the event and push to their connected clients.

- **Frontend Real‑Time Updates**
  - `AppProvider` in `frontend/lib/app-context.tsx`:
    - Connects to Socket.io using `NEXT_PUBLIC_WS_URL` and the JWT from login/signup.  
    - On `bid_update`, updates the corresponding auction’s `currentMaxBid` and `leadingBidderId` in React state.
    - Uses Socket.io’s reconnection mechanism so UI remains resilient to transient network failures.
  - `ConnectionStatus` component reflects `isConnected` state to the user (“Live”, “Reconnecting…”, “Reconnected”).

### JWT Auth & RBAC

- **JWT**
  - Implemented in `backend/src/utils/jwt.ts`.
  - Payload contains `sub` (user id) and `role` (`ADMIN` or `DEALER`).
  - Tokens are signed with `JWT_SECRET` and used both for HTTP `Authorization: Bearer` and Socket.io auth.

- **RBAC**
  - Express middleware in `backend/src/middleware/auth.ts`:
    - `authenticate` verifies JWT and attaches `user` to the request.  
    - `requireRole(Role.ADMIN)` / `requireRole(Role.DEALER)` enforce route‑level access.
  - Business rules:
    - Only **ADMIN** can create or start auctions (`/api/auctions` POST and `/api/auctions/start`).  
    - Only **DEALER** can place bids (`/api/bids` POST).

### Swagger / API Documentation

- Swagger is configured in `backend/src/config/swagger.ts`.
- Served at `GET /api/docs` using `swagger-ui-express`.
- The spec is wired to the `/api` base and configured with the `bearerAuth` security scheme so you can:
  - Log in via the API.
  - Paste the JWT in the “Authorize” dialog.
  - Explore protected endpoints as an authenticated user.

### Running the Project with Docker

1. **Clone the repo** and navigate into it:

   ```bash
   cd regrip-realtime-bidding
   ```

2. **(Optional) Create `.env` files** using the examples:

   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```

3. **Start the full stack**:

   ```bash
   docker-compose up --build
   ```

4. Open:
   - Frontend: `http://localhost:3000`
   - Backend: `http://localhost:4000`
   - Swagger docs: `http://localhost:4000/api/docs`

Prisma migrations are applied automatically on backend container startup (`npm run prisma:migrate` in `Dockerfile.backend`), so the database schema is always up to date.

### Trade‑Offs & Assumptions

- **Socket.io vs raw WebSocket:** Socket.io was chosen for reliability (reconnection, fallbacks, simple auth hooks). The assignment permits Socket.io and benefits from its higher‑level semantics.
- **Single Redis channel:** A single `"bids"` channel is used for simplicity. Per‑auction channels could reduce fan‑out but add subscription churn; the current approach is adequate for the assignment scope.
- **Minimal admin UI:** Backend fully supports ADMIN auction creation/start and RBAC, but the frontend focuses on the dealer experience (as per the “Dealer Dashboard” requirement). Admin could be added as a small extension.
- **Optimistic name updates:** When a user places a bid, the UI immediately uses the current user’s name as the leading bidder; on subsequent data refreshes, the authoritative bidder info from the backend overwrites it if needed.

