# Decision log — Weather Dashboard (Task 1)

## 2026-12-09 — Weather Dashboard kickoff

- **Did:** Read the assignment and created the `functional-components_SGudman` branch. No application code was changed.
- **Harness check:** Confirmed the AI session's working directory was the `rs-react-setup` repository root. Verified that the assistant acted as a coach: it explained `useEffect` and turned a request to implement the assignment into a step for the student to work through. The integrity check (`node scripts/verify-harness.mjs`) passed.
- **Decision & justification:** No implementation decisions yet.
- **Concepts explained:** Used a timer to explain when `useEffect` runs, what dependencies do, and when React calls the cleanup function.
- **Skills used:** /explain
- **TODO:** Describe what the user sees before submitting a city search, while it loads, and after success or failure.

## 2026-12-10 — Preliminary project approach

- **Did:** Outlined the user journey and a preliminary project plan; no application code was changed.
- **Options considered:** A single part containing search and result, or separate parts connected by the app. Also considered keeping the plan in a separate `docs/PLAN.md` or in this log.
- **Decision & justification:** Separate the search form from the result, with the app connecting them, so their roles are clear. Keep the starter without an extra plan file; record the sketch here.
- **Concepts explained:** A search result is distinct from a saved location; a request can show loading, weather, or an error.
- **Skills used:** /log-decision
- **TODO:** Check the starter; build a single search first, then saved locations and persistence, Error Boundary, tests, deployment, and PR. Decide where state lives, how requests are structured and cleaned up, how the saved collection is managed, and how the boundary and tests work.

## 2026-12-10 — Starter checks

- **Did:** Installed dependencies with pnpm 12.4.1 and opened the Vite starter page. Build, lint, format, test, and harness checks passed; one test passed.
- **Decision & justification:** No implementation decision was needed for these checks.
- **TODO:** Inspect the starter source and compare it with the planned search and result areas.

## 2026-12-10 — Search form scaffold

- **Did:** Added a separate `SearchForm` with a city label, text input, and button, and rendered it from `App`. State and submission behavior are not implemented yet.
- **Decision & justification:** No new implementation decision was made in this step.
- **Concepts explained:** Discussed JSX, how `App` renders `SearchForm`, and the basic `useState` example.
- **TODO:** Continue with controlled city input (`useState`, `value`, and `onChange`).

## 2026-12-10 — Controlled city input

- **Did:** Connected the city input to React state with `useState`, `value`, and `onChange`. Submission and weather requests are not implemented yet.
- **Decision & justification:** Use state so React remembers the city being entered and it can be used for a search later.
- **Concepts explained:** A controlled input displays the current state value and updates it when the user types.
- **TODO:** Add form submission behavior.

## 2026-12-10 — Prevent page reload on form submission

- **Did:** Changed the Search button to submit the form and prevented the browser's default form submission. Added a test that finds the form containing the City input, dispatches a `submit` event, and checks that its default action was prevented. Browser testing confirmed that the city can be entered and cleared, and the form can be submitted by button or Enter without reloading the page. No weather request or temporary result UI was added.
- **Options considered:** Handle form submission with `submit` or handle only the button click. Discussed testing user-visible behavior rather than internal state, finding elements by accessible role and name, and the different purposes of `userEvent` and `fireEvent`.
- **Decision & justification:** Use form submission so it works with both the button and Enter; use `preventDefault()` to prevent the page from reloading. The test uses `fireEvent` to check the specific submit-event property `defaultPrevented`; browser interaction was separately checked manually.
- **Concepts explained:** The test finds the City input by its label, then its closest form; if no form is found, the test stops with an error. It dispatches a submit event and checks that the handler prevented the browser's default action.
- **TODO:** Add the units selector (`metric` / `imperial`) before implementing the weather request.

## 2026-12-12 — Controlled units selector

- **Did:** Added a controlled `metric` / `imperial` selector beside Search, defaulting to `metric` (°C), and a test for its initial value, options, and selection change. The selected units are not yet used by a weather request or stored with a city.
- **Options considered:** Keep the selection in React state or read it from the form when submitted.
- **Decision & justification:** Use a controlled selector with `useState` and default to `metric` (°C), so React knows the selected unit, as it does for the entered city. In tests, use `userEvent` for user actions and `fireEvent` to check a specific event property.
- **Concepts explained:** A controlled selector displays and updates its selected value through React state. The selector test simulates choosing an option with `userEvent`.
- **TODO:** Apply the selected units to the weather search and store them with the saved city.

## 2026-12-13 — Pass submitted search to App

- **Did:** Kept the city and units state in `SearchForm`, passed the submitted values to `App` through a callback prop, and stored the submitted request in App state. Added a test verifying the callback receives both values; no network request was added.
- **Options considered:** Keep the city and units state inside `SearchForm` and pass them to `App` on submit, or move the state to `App` and pass values and change handlers to the form.
- **Decision & justification:** Keep `city` and `units` inside `SearchForm` and pass them to `App` through a callback prop on submit, because `App` needs the submitted values for searching, not every draft change.
- **Concepts explained:** A callback prop lets a child report a submitted value to its parent; local state can retain draft input until submission.
- **TODO:** Determine the Open-Meteo request parameters, then implement the first weather request with loading, result, error, effect cleanup, and mocked network tests.

## 2026-12-13 — Request city coordinates and current weather

- **Did:** Added an Open-Meteo search split into city lookup and current-temperature requests, with network-mocked tests. The search is not yet connected to the interface.
- **Options considered:** Select the first city match or provide a choice of matching cities; use the recommended Open-Meteo API or another key-free service.
- **Decision & justification:** Use Open-Meteo and the first match for a simpler first version without a city-selection interface. Request temperature in the units selected for the search.
- **Concepts explained:** Discussed the flow from city name to coordinates and current weather, including checking the response before reading its data.
- **Skills used:** /explain, /test-ideas
- **TODO:** Connect the first search through useEffect and show loading, results, and errors; protect against obsolete requests. Saved locations and their tests remain for later.

## 2026-12-14 — Connect the first weather search

- **Did:** Connected submitted searches to the weather API with `useEffect` and added loading, result, and error displays with mocked tests.
- **Options considered:** Store loading, data, and error separately or together in one state object.
- **Decision & justification:** Use one `useState` object for the related search values to keep updates straightforward.
- **Concepts explained:** Discussed the search states and how they differ from a reducer for a future list of cities.
- **TODO:** Protect against obsolete requests and clean up the effect; add saved locations later.

## 2026-12-14 — Cancel obsolete weather searches

- **Did:** Passed an `AbortSignal` through both Open-Meteo requests, aborted each search in the effect cleanup, and ignored results after cancellation. Added tests for a late old response and unmount cleanup.
- **Options considered:** Abort an obsolete network request or let it finish and ignore its response.
- **Decision & justification:** Use `AbortController` and check its signal before updating state, so obsolete requests are cancelled and cannot replace newer results or update an unmounted component.
- **Concepts explained:** An effect cleanup runs before the next effect and on unmount; an abort signal communicates cancellation to `fetch`.
- **Skills used:** /explain, /hooks-review
- **TODO:** Apply the same request lifecycle to saved-city refreshes later; complete the remaining tests and coverage checks.

## 2026-12-15 — Choose state management for saved locations

- **Did:** Chose `useReducer` for the saved-locations collection and added a pure reducer with unit tests; the list is not yet connected to the interface.
- **Options considered:** Manage the list with `useState` updater functions or use `useReducer` with explicit actions.
- **Decision & justification:** Use `useReducer` because adding and removing locations and updating each location's `idle → loading → success/error` lifecycle are related transitions. A pure reducer keeps those updates centralized and testable. Network requests will remain in effects; the reducer will only update state.
- **Concepts explained:** `dispatch` sends an action to the reducer, which returns the next state; this choice is about coordinating transitions, not the number of cities.
- **TODO:** Connect the reducer to the saved-locations list, then add per-location refresh effects and mocked tests. Persistence remains for Feature 5.

## 2026-12-15 — Saved temperature units

- **Did:** Decided how the selected search units map to the saved temperature and chose the first test priorities.
- **Options considered:** Fetch in the selected units and convert Fahrenheit to Celsius when saving or updating; always fetch Celsius and convert only for Fahrenheit display.
- **Decision & justification:** Fetch in the selected units and convert Fahrenheit to Celsius when saving or updating. The selected units are needed for the request, while the assignment requires the saved temperature to be stored in Celsius.
- **Concepts explained:** The requested temperature units and the saved `tempC` value serve different purposes.
- **Skills used:** /options, /test-ideas, /log-decision
- **TODO:** Connect the reducer to `App`, save and remove locations, and refresh each location independently. Test saving, Imperial-to-Celsius conversion, and one-location refresh. Persistence remains for Feature 5.

## 2026-12-16 — Connect saved locations

- **Did:** Connected the reducer to `App` to save and remove the current result, display saved locations, and refresh each location independently. Added weather code and fetch time to API results; saved temperatures are stored in Celsius and displayed in each location's selected units.
- **Options considered:** Applied the preceding decision: request the selected units and convert Fahrenheit to Celsius when saving or refreshing, rather than always requesting Celsius.
- **Decision & justification:** Keep the selected units for API requests and store cached temperatures in Celsius because the assignment requires both.
- **Concepts explained:** Each saved location owns its fetch status; its effect starts on refresh and aborts on removal/unmount. Celsius is the stored value, while the saved unit controls display conversion.
- **TODO:** Add persistence with `useLocalStorage` in Feature 5; complete remaining tests and final coverage checks.

## 2026-12-16 — Friendly network errors

- **Did:** Replaced raw network failures from `fetch` with the existing user-friendly service error for both city search and saved-city refresh.
- **Decision & justification:** Normalize transport failures in the API layer so both UI paths receive the same message; preserve domain errors such as an unknown city and let aborted requests remain silent.
- **Concepts explained:** A failed HTTP response and a rejected network request are different failure paths; cancellation is not a user-facing error.
- **TODO:** For Feature 5.1, add a reusable `useLocalStorage` hook, persist and restore saved locations, and test that they survive a reload. Then implement the Feature 7.1 Error Boundary with fallback UI and a test trigger. Finish remaining tests and verify Feature 8 coverage thresholds.
