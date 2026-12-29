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
        Admin["/admin (overview, parcels, pickup points, users)"]
    end

    AuthCtx["AuthProvider / useAuth\n(src/lib/auth)"]
    Session["/api/session\n(httpOnly cookie)"]
    Proxy["/api/backend/*\n(adds the session token)"]

    Login --> AuthCtx
    Sender --> AuthCtx
    Driver --> AuthCtx
    Pickup --> AuthCtx
    Admin --> AuthCtx
    AuthCtx --> Session
    AuthCtx --> Proxy

    Sender --> Proxy
    Driver --> Proxy
    Pickup --> Proxy
    Admin --> Proxy

    API[["logisights-be REST API"]]
    Session --> API
    Proxy --> API
```

## Sessions and API access

The browser never talks to `logisights-be` directly and never sees the token.

- **`/api/session`** signs in, reads the current user and signs out. The token is kept in an httpOnly cookie, so page scripts cannot read it.
- **`/api/backend/*`** forwards API calls and adds the token. It forwards only the paths listed in `src/lib/server/proxy-path.ts`. `/auth/login` is not one of them, because its reply contains the token.
- **Requests from other sites are refused.** Both routes need the `x-logisight-app` header, which `src/lib/api/client.ts` adds. Reading the session with `GET /api/session` is the one exception.
- **A 401 from the API ends the session** and returns the user to the login page. If the API cannot be reached, the user stays signed in and can try again.
- **Route gating by role** (`src/lib/auth/roles.ts`) is a convenience. The API's own role checks are the security boundary.

## Moving parcels

- **Allowed steps** are in `src/lib/parcel-status.ts`, a copy of the API's `ParcelStatus.next()`. It decides which buttons appear. The API still checks every change.
- **Drivers get one next step per parcel.** A parcel for a pickup point ends with the agent checking it in, so the driver has no "Mark delivered" button for it.
- **There is no undo.** An admin corrects a mistake from the parcels page, within the same allowed steps.
- **After any change the lists reload**, also when the API refuses, because a refusal usually means the screen was out of date.

## Booking and payment

- **Loading data:** `useApi` (`src/lib/api/use-api.ts`) loads a path, can refresh it while the page is visible, and keeps the last good data when a refresh fails.
- **Price:** the booking preview is an estimate from `src/lib/sender/schemas.ts`. The API's `PricingService` decides the real price, which is shown before payment.
- **Payment comes after booking.** The parcel is saved first, so a declined or abandoned payment can be retried from the dashboard. The app sends the M-Pesa prompt, then checks for the result every two seconds for 90 seconds. No answer in that time is shown as unknown, not failed.

## Roles

| Role   | Route      |
|--------|------------|
| Sender | `/sender`  |
| Driver | `/driver`  |
| Pickup | `/pickup`  |
| Admin  | `/admin`   |

Dashboard routes are gated by role, with the mapping defined in `src/lib/auth/roles.ts`.

## The new look

Screens move to the new colours and fonts one by one. Anything inside `<Look>` (`src/components/look/look.tsx`) uses them, and everything else keeps the old ones until it is restyled. The new look has a light theme only.

`RouteMap` draws the real road between two cities over `public/maps/kenya.webp`, a satellite photo from EOxCloudless 2016 (CC BY 4.0, Copernicus Sentinel data). The roads come from OpenStreetMap. Both licences require a credit, so show `MapCredit` with every map. The photo has about 700 m per pixel, which suits city-to-city routes and not streets.

## Tracking, PIN and labels

- **`/track/<tracking ID>`** is public. The proxy never sends a session with it. It shows the route between two cities and marks a city only when the parcel is in it, so it never suggests a live position.
- **Visitor address.** The API limits lookups per visitor, so the proxy passes on `X-Forwarded-For`. It sends only the last entry, which the nearest proxy added. In production the app must sit behind exactly one proxy that sets this header, and the API must list this app's server in `TRUSTED_PROXIES`. Without a proxy, visitors can fake the header and avoid the limit.
- **Delivery PIN.** Only the sender's page shows it. Drivers and pickup agents type it on `PinScreen`, and the API decides whether it is right. An admin can mark a parcel delivered without it, but must give a reason.
- **Labels.** The QR code holds the public tracking link, so a recipient can scan it too. The label leaves out phone numbers.
- **Scanning.** `ScanDialog` explains why before the browser asks for the camera. Typing the tracking ID always works. Browsers allow the camera only on HTTPS and on `localhost`.
