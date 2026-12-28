# Decision log — Mini-shop (Task 3)

## 2026-12-24 — State library choice

- **Did:** I chose the state library for the shop. No application code in this step.
- **Options considered:** Redux Toolkit and Zustand. I went through the questions in `docs/state-management.md` → _Questions to weigh_: amount of setup code, selectors, immutable updates, tools, testing, and the pair with Task 4.
- **Decision & justification:** I chose Zustand.
  - My shop is small, and Zustand needs less setup: one `create` call and no provider around the app.
  - Both libraries have selectors, so this did not decide the choice.
  - The only extra tool I need is saving the cart. Zustand has `persist` for it; Redux needs a separate library.
  - The store is easy to test: call an action, check the cart, and reset the store before each test.
  - In Task 4 Zustand goes together with TanStack Query. This is a plus, but not the main reason.
- **Concepts explained:**
  - A store keeps shared data outside components.
  - A selector takes only the needed part of the store. The component updates when the selector result changes, so a selector should not create a new array or object on every call.
  - An immutable update creates a new cart and gives it to `set`. The old cart is not changed, so React can see the difference.
- **TODO:** Decide what to keep in the store, how to save the cart, what goes to Context, the router, and the tests.

## 2026-12-24 — Store shape

- **Did:** I decided what the store keeps. No application code in this step.
- **Options considered:**
  - One store for products and cart, or two separate stores.
  - A cart item with only the product `id` and quantity, or with the title and price too.
  - Saving the total in the store, or calculating it.
  - I compared: how simple the code is, what the cart shows right after a reload, and what can become wrong when data changes. Products come from the server; the cart belongs to the user.
  - Reading: `docs/state-management.md` → [Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure): do not store what can be calculated, and avoid duplicated data.
- **Decision & justification:**
  - One store: the shop is small, and all data and actions are in one file.
  - A cart item keeps `id`, title, price and quantity: only what the cart shows. The cart works on every page and right after a reload, even when the product list is not loaded. The downside: it shows the price from the moment of adding, which can become old.
  - I duplicate the title and price on purpose: the cart must work on pages where the product list is not loaded.
  - Products are loaded in the catalog, because only the catalog shows the list.
  - The item count and the total are calculated from the cart, so they always match it.
- **Concepts explained:** Derived data is calculated from other data and is not stored separately.
- **TODO:** Decide how to save the cart, what goes to Context, the router, and the tests.

## 2026-12-25 — Router and pages

- **Did:** Added `react-router`, a shared `Layout` with the menu, and two pages: `/` (catalog) and `/about`. The catalog is still empty. One test opens About and goes back.
- **Options considered:** React Router, TanStack Router, or no router. I compared what I already know and what the task needs: the cart must stay when the user goes to another page.
- **Decision & justification:** React Router, because I used it in Task 2. The second page is needed to show that the cart stays after navigation.
- **Concepts explained:** `Layout` stays on the screen, and `Outlet` shows the current page inside it.
- **TODO:** Load the products into the store and show them in the catalog.

## 2026-12-25 — Products in the store

- **Did:** Added `src/store/shopStore.ts`: the store keeps the products, the loading state and the error state, and loads the products from FakeStore API. Two tests check a successful and a failed request.
- **Options considered:** FakeStore API or a local `products.json`. For tests: a real request or a replaced `fetch`.
- **Decision & justification:** FakeStore API, because the task suggests it and the catalog will show real loading and errors. In tests I replace `fetch`, so they do not depend on another site. The store is reset before each test.
- **Concepts explained:** `create` makes the store. `set` puts new values into it and keeps the other values.
- **TODO:** Show the products in the catalog.

## 2026-12-25 — Products in the catalog

- **Did:** The catalog asks the store to load the products and shows them as cards, with a loading and an error message. Added simple styles. Two tests check the products and the error.
- **Options considered:** Taking the whole store in the component, or taking each value with its own selector.
- **Decision & justification:** A selector for each value. The catalog will not update when only the cart changes.
- **Concepts explained:** `useEffect` starts loading when the catalog opens. A selector connects the component to one value in the store.
- **TODO:** Add products to the cart, remove them and change the quantity.

## 2026-12-25 — Cart actions

- **Did:** Added the cart to the store with three actions: add, remove and change the quantity. Each product card has an "Add to cart" button. The cart is not shown on the page yet. Four tests check the actions.
- **Options considered:** When the quantity goes below 1: remove the product automatically, or do not allow it and have a separate Remove button.
- **Decision & justification:** A separate Remove button, and the minus button will be disabled at 1. The user will not remove a product by accident, and the store needs no special case for 0.
- **Concepts explained:** The actions do not change the old cart. `map`, `filter` and `[...cart, item]` create a new array, so the components that use the cart see the change.
- **TODO:** Show the cart with the total and save it after a reload.

## 2026-12-26 — Cart on the page

- **Did:** Added the `Cart` component to the shared `Layout`: the products with minus, plus and Remove buttons, the number of items and the total. The cart is saved to `localStorage`. Four tests check the cart on the page and what is saved.
- **Options considered:** The cart on a separate page, or a block in `Layout`. Saving with `persist` from Zustand, or calling `localStorage` myself. Saving the whole store, or only the cart.
- **Decision & justification:** A block in `Layout`, so the user sees the cart on both pages. `persist` saves and restores the cart, so I do not write this code myself. Only the cart is saved, because the products come from the server.
- **Concepts explained:** `persist` wraps the store: it writes to `localStorage` after each change and reads from it when the app starts. `partialize` chooses what to save. `reduce` calculates the count and the total from the cart.
- **TODO:** Add the light and dark theme with Context.

## 2026-12-26 — Theme and Context

- **Did:** Added a light and dark theme with Context API and a button at the top of the page. One test switches the theme to dark and back.
- **Options considered:** Keeping the theme in the Zustand store, or in Context.
- **Decision & justification:** Why the theme is in Context and the cart is in the store:
  - The theme is one value for the whole app, and it changes rarely. Context is enough for it and is already in React.
  - The cart changes often, and different parts of the page use different parts of the store. A component takes only its part with a selector.
  - Context has no selectors. When its value changes, every component that reads it renders again. With the cart in one Context together with the products, the catalog would render again after each click on "Add to cart".
- **Concepts explained:** `ThemeProvider` keeps the theme in `useState` and gives it to all components inside. `useEffect` writes the theme to `data-theme` on the `html` element, and CSS changes the colors.
- **TODO:** Add end-to-end tests.

## 2026-12-26 — Cart page

- **Did:** Moved the cart from `Layout` to its own page, `/cart`. The header has a link with the number of items and the total. Two new tests check the selectors and open the cart from the header.
- **Options considered:** Keeping the whole cart on every page, or a separate page with a short summary in the header.
- **Decision & justification:** A separate page. With many products the cart pushed the catalog down. The summary in the header stays on every page.
- **Concepts explained:** The header and the cart page need the same total, so the selector `selectTotal` is next to the store, together with `selectCount`. Both return a number, so the link in the header updates only when a number changes.
- **TODO:** Add end-to-end tests.

## 2026-12-28 — End-to-end tests

- **Did:** Added four Playwright tests: add products, change the quantity and remove a product, keep the cart after navigation and reload, switch the theme.
- **Options considered:** The real FakeStore API, or a replaced answer with `page.route`.
- **Decision & justification:** A replaced answer. The tests do not depend on another site and always have the same two products, so I can check exact totals.
- **Concepts explained:** Unit tests check one part in a simulated browser. End-to-end tests open the built app in a real browser and click like a user.
- **TODO:** Check the app against the task and deploy it.

## 2026-12-28 — Deployment

- **Did:** Added `vercel.json` for the deployment on Vercel.
- **Options considered:** Vercel, Netlify or GitHub Pages.
- **Decision & justification:** Vercel, because I used it for Task 2.
- **Concepts explained:** The app has one HTML file, and React Router opens the right page in the browser. `vercel.json` returns `index.html` for every address that is not a file, so `/cart` works after a reload.
- **TODO:** Open the live site and check the cart, the theme and direct links by hand.
