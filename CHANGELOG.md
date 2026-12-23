# Decision log — Character Catalog (Task 2)

## 2026-12-18 — Router choice

- **Did:** Compared the router options; no application code changed.
- **Options considered:** React Router and TanStack Router; compared course coverage, API fit for the required routes and URL state, and learning cost. Reading: `docs/router.md` → Getting Started / API Reference; official TanStack Router docs linked from `docs/TASK.md`.
- **Decision & justification:** I chose React Router because the course materials cover it, so I can rely on concepts and examples from this stage while building Task 2. TanStack Router also meets the requirements, but course alignment is my priority here.
- **Concepts explained:** Both routers can support nested routes and URL-driven state; course coverage is a learning-fit criterion, not proof of technical superiority.
- **TODO:** Decide React Router's mode and the URL schema before implementing routes.

## 2026-12-18 — Router mode and URL schema

- **Did:** Chose the React Router mode and the URL schema; no application code changed.
- **Options considered:** Declarative mode (`<Routes>`/`<Route>`, data fetched in components) vs data mode (`createBrowserRouter`, loaders); compared app size, where loading and errors are handled, and testability. URL: page, search and selected item all in the query string (`/?page=2&search=rick&details=5`) vs the item id in the path (`/character/5?page=2&search=rick`); compared shareable links, back/forward behavior and matching the task's "route with a param". Reading: `docs/router.md` → Getting Started, Basic Routing, Hooks.
- **Decision & justification:** Declarative mode: the app is small, and fetching in components keeps the same model as Task 1, so I add only routing on top. URL: `/?page=1&search=rick` for the list and `/character/:id?page=1&search=rick` for the detail, because the detail is a route with a param and the query keeps the page and search when it opens and closes.
- **Concepts explained:** A layout route renders its child routes through `<Outlet>`; path params (`useParams`) identify a resource, query params (`useSearchParams`) hold page and search.
- **TODO:** Implement the router and the shared layout (Feature 2).

## 2026-12-19 — Router and shared layout (Feature 2)

- **Did:** Added `react-router` 8.5.5 (`^8.5.5`); wrapped the app in `BrowserRouter` in `main.tsx`; `App` now declares a pathless `Layout` route with `index` (catalog placeholder) and `about` (About placeholder) children; `Layout` has `NavLink`s to `/` and `/about` and an `Outlet`; tests cover `/`, `/about` and navigation from the layout link; the E2E smoke spec now checks the Catalog heading on `/` and the About link to `/about`.
- **Options considered:** react-router v8 (`latest`: 8.5.5; peer React `>=19.2.7`; engines Node `>=22.22.0`) vs v7 (`version-7` tag: 7.18.8; peer React `>=18`; engines Node `>=20.0.0`); compared React 19 compatibility with the project's React 19.3.0 and the documentation linked from `docs/router.md`, whose links point to the current reactrouter.com docs, which include "Upgrading from v7".
- **Decision & justification:** Version 8 (current major; peer React 19 matches the project), and `docs/router.md` links to the current reactrouter.com docs, which include "Upgrading from v7".
- **Concepts explained:** `BrowserRouter` supplies routing context to the app; a layout route without a `path` renders its shared UI, and its child routes render through `<Outlet />`; `index` is the child that matches the parent's own path.
- **TODO:** Tests so far are smoke checks of routes only. The unit-test strategy (what to test, network mocking) and the E2E scope and structure are open §4 decisions, deferred to Feature 8 and Feature 9. Next: Feature 6/7 (About content, 404).

## 2026-12-19 — About and 404 pages (Features 6–7)

- **Did:** `AboutPage` shows the author (GitHub `SGudman`, https://github.com/SGudman) and a link to the RS School React course (https://rs.school/courses/reactjs) as plain external `<a>` links; added `NotFoundPage` with a message and a `Link` to `/`, rendered by a `path="*"` route inside `Layout`; unit tests cover the About links, the 404 page inside the layout and the link back to the catalog.
- **Options considered:** 404 route nested inside `Layout` vs a top-level catch-all outside it; criterion: what stays on screen for an unknown address. Reading: `docs/router.md` → Basic Routing, Navigation and Outlet.
- **Decision & justification:** Nested inside `Layout`, as set in the step plan, so navigation stays available on unknown addresses.
- **Concepts explained:** `path="*"` matches any address that no sibling route matched; as a child of `Layout` it renders inside the shared layout. `Link` navigates inside the app without a page reload; external links use a plain `<a>`.
- **TODO:** E2E for About and 404 is not extended here (Feature 9). The unit-test strategy (what to test, network mocking) is still an open §4 decision for Feature 8. Next: Feature 3 (list with URL-synced pagination), per the recap order.
