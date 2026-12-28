# Assignment 3 | Reactive data and navigation

## Data ownership

RTK Query continues to cache fields, network, statistics and history. Saving or deleting a field invalidates the register. The search effect depends on the refreshed register so renamed fields are matched again. GET /api/fields/search?q=west uses a Spring Data case-insensitive substring query with an ID projection. The UI intersects those IDs with the register in its original order. Clearing the input immediately restores the register without another search. This design still loads all fields for the map and editor.

GET /api/routes/history/{id} reads an immutable calculation snapshot. A direct detail visit needs no list download. The detail slice is discarded on exit. The list still includes full snapshots for existing row expansion and benchmark compatibility, so opening a row can transfer that snapshot again.

## Request lifecycle

frontend/src/app/reads.ts builds two typed createAsyncThunk operations with separate Redux slices. Pending records the argument and requestId and clears prior results. Fulfilled supplies IDs or a snapshot. An empty ID list shows a no-match message. Rejected requests show retry, including a missing route or a 15-second timeout. Cancellation returns to idle without an alert. Retry starts a fresh attempt. The thunk condition skips an identical pending key.

Fields.tsx trims and lowercases input and waits 300 ms. Each change clears its predecessor's timer and aborts any dispatched task. The thunk signal reaches fetch alongside the timeout signal. Detail.tsx does the same cleanup when the ID changes, without the debounce.

Suppose search A starts, B replaces it, B completes, then A completes. Aborting A saves client work but cannot guarantee that the server stopped. Only the active requestId may commit success or failure. Resetting on cleanup also prevents A from committing during the debounce gap. The reducer test delivers both stale outcomes after B. The Chrome test delays one response and observes the browser cancel it.

## Routing

BrowserRouter uses the nested tree in App.tsx. Authentication resolves the session once per document. ProtectedRoute renders an Outlet, redirects to login with the requested local path and query, or sends a denied role to /403. Layout keeps navigation, identity, notifications, titles and breadcrumbs mounted around the Suspense boundary. Field and route pages read useParams. Unknown IDs have distinct feedback from an unknown page. Static hosting must serve index.html for client routes and forward /api to Spring.

HistoryTable reads q, criterion, source and sort from useSearchParams. Each change copies the current parameters and pushes a URL, including each search keystroke. This gives granular Back and Forward steps. The calculation timestamp links to the detail URL with the same query. Its breadcrumb returns to the filtered list. Opening a bare /history starts with defaults. The baseline still derives all rows eagerly. The optimized view retains memoized derivation, stable row controls and virtual rendering.

## Security and trade-offs

Spring Security authenticates form submissions and maintains the session in an HttpOnly cookie. Spring changes the session ID on login. The client reads a fresh CSRF token before each write, including login and logout. This costs an extra round trip and avoids reusing tokens across session changes. Login and logout reload the document to clear in-memory Redux data. A protected 401 triggers session restoration. Failed session lookup offers retry.

The API filter chain enforces the [permission matrix](role-permissions.md) independently of hidden links and controls. Accounts use BCrypt and remain local to the running process. A deployed service would need persistent provisioning, TLS, login throttling and auditing. Keep the demo profiles on loopback.

See the [route diagram](routing-architecture.mmd) and [verification steps](verification.md).
