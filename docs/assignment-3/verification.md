# Local startup and verification

Use JDK 21, Node 24 with npm and PowerShell. Start each terminal at the repository root. Use Chrome for browser checks.

## Terminal 1

~~~powershell
Set-Location backend
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=demo"
~~~

## Terminal 2

~~~powershell
Set-Location frontend
npm.cmd ci
npm.cmd run dev
~~~

Open http://localhost:5173 and use the [demo accounts](role-permissions.md). Stop each server with Ctrl+C before switching profiles.

## Automated checks

Run from the repository root.

~~~powershell
Set-Location backend
.\mvnw.cmd test
.\mvnw.cmd -q package -DskipTests
Set-Location ../frontend
npm.cmd test
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build:both
~~~

The Maven suite passed 13 tests including authentication, logout, CSRF, role checks, routing and benchmark seeding. Vitest passed 17 tests across three files including session restoration, failed login, guards, stale results, cancellation, retry, dynamic IDs and URL navigation. TypeScript, ESLint, Maven packaging and both Vite production builds passed. React Router v7 migration and Mockito agent warnings remain.

## Browser and benchmark checks

Use a disposable backend because the browser check saves two routes and creates an account. Start this command in a fresh terminal at the repository root after packaging.

~~~powershell
Set-Location backend
java -jar target/agroroute-1.0.0.jar --spring.profiles.active=demo,benchmark --spring.datasource.url=jdbc:h2:mem:smoke
~~~

Wait for seeding to finish. In a second fresh terminal run the following in order. Restart the disposable backend before repeating the benchmark.

~~~powershell
Set-Location frontend
node benchmark.mjs
node assignment3.mjs
~~~

The original persistent benchmark profile also works with a clean assignment2 database. The benchmark checks for exactly 5,000 synthetic entries. Playwright signs in the read-only benchmark account before reading the dataset and before timed page navigation in each fresh browser context. The current-user request, navigation and new detail links affect both builds. Compare the two modes within this version. Historical Assignment 2 timings have different overhead.

All six benchmark samples passed the harness assertions in Chrome. The initial rendered row count was 5,000 in baseline and 16 in optimized. Other work was running concurrently, so these runs verify behavior and are unsuitable for controlled timing claims.

The Chrome role check passed for USER, MANAGER and ADMIN. It covers actual login and logout, delayed search cancellation, a field dialog refresh, restricted pages, comparison, filtered history detail refresh and breadcrumb navigation, and account creation.
