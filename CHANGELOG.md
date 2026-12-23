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

## 2026-12-20 — Unit-test strategy

- **Did:** Recorded the unit-test strategy; it applies starting with Feature 3, part A.
- **Options considered:** Mocking the network by replacing `fetch` with `vi.stubGlobal` vs MSW; criteria: app size, a single API, an extra dependency. Reading: `docs/README.md` → Vitest / RTL.
- **Decision & justification:** Unit/RTL tests are written with each feature (routes, pagination, search, detail, loading and errors) and check visible behavior and the URL. `fetch` is replaced with `vi.stubGlobal`, with no new dependency, because the app is small and uses one API. E2E covers the main user journeys on the built app. Each feature gets a few simple tests of its main behavior; the coverage target is the task's threshold of 80%, not 100%, and rare cases are not covered.
- **Concepts explained:** `vi.stubGlobal` swaps the global `fetch` for a mock and `vi.unstubAllGlobals` restores it after each test.
- **TODO:** Next: Feature 3 (List with URL-synced pagination), with its unit tests. Before Feature 9 (End-to-end tests): choose which user journeys to cover and how to organize the specs.

## 2026-12-20 — Feature 3, part A: list loaded by the URL page

- **Did:** Added `src/api/characters.ts` (typed `fetchCharactersPage` for `https://rickandmortyapi.com/api/character?page=N`, `ApiError` for non-ok responses); `CatalogPage` reads `page` from `useSearchParams`, and renders a child with `key={page}` that loads it in `useEffect` with an `AbortController` and shows loading, error or the card list (`CharacterList`); a missing or invalid `page` (not a safe integer ≥ 1) is replaced with `page=1` before any request, keeping other parameters; a page beyond the last one shows "Page N does not exist."; the Catalog links in `Layout` and on the 404 page point to `/?page=1`; unit tests follow the unit-test strategy above: catalog tests are in `src/pages/CatalogPage.test.tsx`, shared helpers in `src/test/helpers.tsx`.
- **Options considered:** Invalid `page` redirected with `<Navigate replace>` during render vs `navigate()` inside an effect; criterion: no request before the URL is valid. Load state: a child component keyed by page, vs a result tagged with its page, vs resetting state inside the effect.
- **Decision & justification:** Declarative `<Navigate replace>`. A late response is dropped by `abort()` and the `signal.aborted` check; `key={page}` resets the state, so a new URL never shows the previous page's data.
- **Concepts explained:** `useSearchParams` makes the URL the only source of the page; an effect's cleanup with `AbortController` cancels the previous request when the page changes; `<Navigate replace>` changes the address without adding a history entry.
- **TODO:** Next: finish Feature 3: pagination controls, visible after data loads, with the current page in the URL always matching the visible page. Then Feature 5 (Search reflected in the URL), including the Feature 3 requirement that changing the search resets the page to 1; then Feature 4 (Master-detail via `Outlet`).

## 2026-12-21 — Feature 3, part B: pagination controls

- **Did:** Added `Pagination` ("Previous", "Page N of M", "Next" in `<nav aria-label="Pagination">`), shown with the list after the data loads; the links change only `page` and keep the other query parameters; "Previous" on the first page and "Next" on the last are plain text. The query-string helper is now `withPage`. Unit tests cover Next/Previous and keeping the other query parameters. The main menu is now labelled `Main` to tell it apart from the pagination nav.
- **Options considered:** "Previous"/"Next" with "Page N of M" vs a list of page numbers. `Link` vs buttons calling `setSearchParams`.
- **Decision & justification:** "Previous"/"Next" without a list of page numbers, as set in the step plan. `Link`, so each page has a real address and works with the browser history.
- **Concepts explained:** `Link` with only a `search` value changes the query of the current path; the page comes from the URL and the total from `info.pages`.
- **TODO:** Next: Feature 5 (Search reflected in the URL): a search control filters results and is reflected in the URL, and changing the search resets the page to 1 (Feature 3 requirement). Then Feature 4 (Master-detail via `Outlet`).

## 2026-12-21 — Search in the URL (Feature 5)

- **Did:** Added `SearchForm` (submit puts `search` in the URL and resets `page` to 1; empty text removes `search`); the request sends it as the API `name` parameter; a search with no results shows "No characters found."; three unit tests.
- **Options considered:** Searching on form submit vs on every keystroke; an uncontrolled input filled from the URL vs a copy of the value in `useState`.
- **Decision & justification:** Search on submit, so no request or history entry per letter. An uncontrolled input with `key={search}`, so the URL stays the only source, also after "Back".
- **Concepts explained:** `setSearchParams` changes the query of the current page; `defaultValue` sets an input's initial value and a new `key` recreates the input when the URL changes.
- **TODO:** Next: Feature 4 (Master-detail via `Outlet`): clicking an item opens a detail view beside the list, with a loading indicator and a close control; the URL reflects page + selected item.

## 2026-12-21 — Master-detail (Feature 4)

- **Did:** The catalog route `/` got a child `character/:id`, rendered through `<Outlet />` beside the list. Added `fetchCharacter` and `CharacterDetail` (loading, error, image, name, status, species, "Close" link); character names link to the detail and keep `page` and `search`; one small `styles.css` (flex and grid) keeps the page readable, puts the detail beside the list and above it on phones; five unit tests.
- **Options considered:** `<Outlet />` outside the keyed list loader vs inside it. Keeping the detail open vs closing it when the page or search changes.
- **Decision & justification:** `<Outlet />` outside the keyed loader, so the list and the detail do not reload each other. The detail stays open on page change and new search and closes only with "Close".
- **Concepts explained:** A nested route renders in its parent's `<Outlet />`; `useParams` reads `:id` from the path; a new `key` resets the detail's state for another character.
- **TODO:** Next: Feature 8 (Unit tests): check that routing, pagination and the detail view are covered and add missing simple tests; then Feature 9 (End-to-end tests): choose the user journeys and spec structure first.

## 2026-12-23 — End-to-end tests (Feature 9)

- **Did:** Added `e2e/catalog.spec.ts` with four tests: pagination, opening and closing a character, search, and the 404 page with its link back. API responses are replaced in `catalog.spec.ts`. Shortened the outdated comment in `e2e/example.spec.ts`.
- **Options considered:** Real API vs real API without avatars vs replaced responses; one spec file with locators inside the tests vs page objects.
- **Decision & justification:** We tried the real API first, but none of 8 runs fully passed. The API limits frequent requests (a separate curl check got 429), which is the likely cause. Without avatars it got better, but one of five runs in a row still failed (6 of 6 passed with pauses). Replaced responses give the same result every time and let a test check that the list changed. This still meets the task: the tests run against the built app, and the task does not require the real API. Downside: these tests do not check the real API; we will check it by hand after the deploy. One file, because the app is small.
- **Concepts explained:** `page.route` catches the page's requests, and `route.fulfill` answers them with our data.
- **TODO:** Next: deploy the app with the SPA fallback to `index.html` and add the live link to the PR description (Technical Requirements, 5). Check the real API by hand on the deployed app.

## 2026-12-23 — Deployment with SPA fallback

- **Did:** Added `vercel.json` that sends every address to `index.html`.
- **Options considered:** Vercel vs Netlify vs GitHub Pages; the Vercel project of Task 1 vs a separate project.
- **Decision & justification:** Vercel, because Task 1 is already there, the app opens from the root `/`, and the fallback is one small file. A separate project, so the live link of Task 1 keeps showing Task 1.
- **Concepts explained:** On a direct visit to `/character/1` the server looks for such a file and answers 404. The fallback returns `index.html`, and then React Router shows the right page.
- **TODO:** Next: open nested URLs, reload them and check the real API by hand on the live site, then add the live link to the PR description (Technical Requirements, 5).
