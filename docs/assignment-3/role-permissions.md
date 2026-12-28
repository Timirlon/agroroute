# Local roles

Start with the demo profile using [verification.md](verification.md). These public passwords are only for local demonstrations.

| Username | Password | Role | Read all views including history | Calculate | Create and edit fields | Delete fields | Create users |
|---|---|---|---|---|---|---|---|
| admin | admin-demo-3 | ADMIN | Yes | Yes | Yes | Yes | Yes |
| manager | manager-demo-3 | MANAGER | Yes | Yes | Yes | No | No |
| user | user-demo-3 | USER | Yes | No | No | No | No |

The benchmark profile adds benchmark / benchmark-demo-3 with USER rights. The default profile seeds no accounts. The minimal Users page creates accounts with a selected role for the lifetime of the process. Restarting resets accounts while file-backed H2 retains GIS data.

GET /api/auth/csrf issues the session token. Send its token value as X-CSRF-TOKEN with POST /api/auth/login using form fields username and password. GET /api/auth/me returns username and role. POST /api/auth/logout invalidates the session. Invalid credentials and unauthenticated protected reads return 401. Missing CSRF on writes can cause 403 before authentication. A signed-in caller without permission receives 403.

Security.java restricts field POST and PUT and route compare and optimize to writers. Only ADMIN can DELETE fields or access /api/admin/**. POST /api/admin/users accepts username, password and role. Duplicate names return 409. Passwords never appear in identity responses. The frontend session context mirrors permissions for navigation and actions.
