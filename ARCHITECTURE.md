# Architecture

How this frontend fits together internally, and how it works with [logisights-be](https://github.com/LogiSights/logisights-be).

## Component map

```mermaid
flowchart TD
    subgraph App["Next.js App Router"]
        Landing["/ (marketing landing page)"]
        Login["/login, /register, /forgot-password,\n/reset-password, /verify-email"]
        Sender["/sender (dashboard, booking, tracking)"]
        Driver["/driver (dashboard, delivery tasks)"]
        Pickup["/pickup (inventory, activity log)"]
        Admin["/admin (users, analytics)"]
    end

    AuthCtx["AuthProvider / useAuth\n(src/lib/auth)"]
    Session["/api/session\n(httpOnly cookie)"]
    Proxy["/api/backend/*\n(adds the session token)"]
    Mock["src/lib/mock/*\n(seed data for all dashboards)"]

    Login --> AuthCtx
    Sender --> AuthCtx
    Driver --> AuthCtx
    Pickup --> AuthCtx
    Admin --> AuthCtx
    AuthCtx --> Session
    AuthCtx --> Proxy

    Sender --> Mock
    Driver --> Mock
    Pickup --> Mock
    Admin --> Mock

    API[["logisights-be REST API"]]
    Session --> API
    Proxy --> API
    Mock -.->|"planned replacement"| Proxy
```

## Sessions and API access

The browser never talks to `logisights-be` directly and never sees the token.

- **`/api/session`** signs in, reads the current user and signs out. The token is kept in an httpOnly cookie, so page scripts cannot read it.
- **`/api/backend/*`** forwards API calls and adds the token. It forwards only the paths listed in `src/lib/server/proxy-path.ts`. `/auth/login` is not one of them, because its reply contains the token.
- **Requests from other sites are refused.** Both routes need the `x-logisight-app` header, which `src/lib/api/client.ts` adds. Reading the session with `GET /api/session` is the one exception.
- **A 401 from the API ends the session** and returns the user to the login page. If the API cannot be reached, the user stays signed in and can try again.
- **Route gating by role** (`src/lib/auth/roles.ts`) is a convenience. The API's own role checks are the security boundary.

## What is still mocked

- **Dashboard data comes from `src/lib/mock/*`**, static arrays shaped to match `src/types/models.ts`. Each will be replaced with calls through `src/lib/api/client.ts`.
- **Parcel pricing** (`src/lib/sender/schemas.ts`) is computed in the browser for the booking preview. The API's `PricingService` decides the real price.

## Roles

| Role   | Route      |
|--------|------------|
| Sender | `/sender`  |
| Driver | `/driver`  |
| Pickup | `/pickup`  |
| Admin  | `/admin`   |

Dashboard routes are gated by role, with the mapping defined in `src/lib/auth/roles.ts`.
