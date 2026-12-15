# Interview Guide

## 1. Elevator pitch

Stockroom is a responsive inventory dashboard built with React, TypeScript, and Bootstrap. It integrates with an ASP.NET Core API for product, category, and stock operations, while a separate persistent demo mode makes it easy to try without a backend. It emphasizes readable components, explicit errors, and behavior-focused tests.

## 2. Architecture

`src/pages` contains the three route views. Components handle presentation and forms; `useInventory` loads product and category data. `src/services/index.ts` selects the Axios-backed service or the local demo service, both described by `InventoryService` in `src/types/index.ts`. The backend remains a separate project.

## 3. Major component responsibilities

- `ApplicationLayout` provides the sidebar, top bar, and route outlet.
- `DashboardPage` computes summaries; `ProductsPage` filters and pages the catalog; `CategoriesPage` manages categories.
- `ProductTable`, `SummaryCard`, and `InventoryStatusBadge` render reusable information.
- `ProductForm`, `InventoryAdjustmentModal`, and `ConfirmDialog` handle user actions.
- `LoadingSpinner`, `ErrorAlert`, `EmptyState`, and `Pagination` provide shared feedback and controls.

## 4. React components and hooks

Components take typed props and keep page-specific interaction state local. `useInventory` uses `useState`, `useCallback`, and `useEffect` to fetch and refresh data. `useForm` from React Hook Form manages form registration, validation, and submission state.

## 5. TypeScript

Strict mode checks product, category, page, request, and service types. `ProductDetails` excludes quantity from updates, matching the API and reducing the chance of accidentally overwriting a concurrent stock adjustment. Types don't validate server JSON at runtime.

## 6. REST communication

`client.ts` configures one Axios instance from `VITE_API_BASE_URL`. `products.ts` and `categories.ts` implement the API routes. Product stock changes use `/increase` and `/decrease`; updates omit quantity. The API's paged product response is loaded until all products have been retrieved.

## 7. Asynchronous requests

`useInventory` fetches products and categories concurrently with `Promise.all`; it displays loading or error feedback and exposes `refresh`. Action dialogs await mutations and refresh after success. React Hook Form's `isSubmitting`, and explicit busy state in `ConfirmDialog`, disable repeated submissions.

## 8. State management

React local state holds filters, selected dialogs, loading, errors, and notices. No global store is needed for this small application. Navigating to a page loads current data; demo state persists separately in local storage.

## 9. Form validation

`ProductForm` checks required text, SKU syntax, an existing category, and numeric bounds. `InventoryAdjustmentModal` requires a positive whole number. `CategoryForm` requires a name. Backend ProblemDetails errors remain authoritative and appear in the dialog.

## 10. Routing

`App.tsx` uses `BrowserRouter`, nested routes, and `ApplicationLayout`'s `Outlet` for dashboard, products, and categories. Unknown routes redirect to the dashboard. Production hosting needs an SPA fallback.

## 11. CORS

The browser enforces cross-origin access. The API must explicitly allow the frontend's origin, headers, and methods. The inspected API has no CORS policy by default; the README provides a development configuration. CORS is not authentication.

## 12. API errors

`errorMessage` in `services/client.ts` extracts ASP.NET Core ProblemDetails `detail` or validation `errors`, and supplies readable network, 400, 404, 409, and server-error messages. Dialogs keep errors visible without pretending a mutation succeeded. An API failure never switches to demo mode.

## 13. Automated tests

Vitest runs React Testing Library tests in jsdom. `inventory.test.tsx` mocks the service and exercises user-visible rendering, filtering, validation, loading, errors, and confirmation. `services.test.ts` checks pagination and demo stock behavior. Run `npm test`.

## 14. Likely interview questions

1. **Why use a service interface?** `InventoryService` lets the same pages use the real API or explicit demo implementation.
2. **How is demo mode selected?** `services/index.ts` checks whether `VITE_DEMO_MODE` equals `true` at startup.
3. **Is demo mode a network fallback?** No; an API error is shown to the user.
4. **How do summaries include all products?** `productsApi.getProducts` requests pages of 100 until `totalCount` is reached.
5. **How are products searched?** `ProductsPage` filters loaded product names and SKUs case-insensitively.
6. **Where does category filtering happen?** In `ProductsPage`, before client-side pagination.
7. **What is the table page size?** Ten products per visible page; API retrieval uses up to 100 per request.
8. **What counts as low stock?** Positive quantity at or below the threshold; zero is separately classified as out of stock.
9. **How is inventory value calculated?** `DashboardPage` sums price multiplied by quantity across fetched products.
10. **Why not send quantity when editing?** The API rejects unknown update properties and provides atomic inventory adjustment endpoints.
11. **How do you prevent duplicate SKUs?** The API enforces uniqueness; the demo service checks case-insensitively, and errors appear in the form.
12. **What happens when stock is insufficient?** The API returns a conflict; the adjustment dialog shows its detail. Demo mode checks the same condition.
13. **How is a category deletion protected?** A confirmation is shown, and the API or demo service rejects categories in use.
14. **How are requests prevented from being submitted twice?** Form buttons are disabled while `isSubmitting`; confirmation has a busy flag.
15. **How are backend validation errors displayed?** `errorMessage` combines ProblemDetails validation messages into a visible alert.
16. **How do you test loading?** A mocked unresolved promise keeps the loading indicator visible in the dashboard test.
17. **How is the backend URL configured?** The Axios client reads `VITE_API_BASE_URL`; no endpoint module hardcodes the host.
18. **Where is demo data stored?** The demo service stores it under `inventory-dashboard-demo-v1` in local storage.
19. **What happens if a paginated response is incomplete?** The service throws an error instead of displaying partial totals.
20. **What is one scaling limitation?** The client fetches the full inventory for summaries and filters; server aggregates and paging would scale better.

## 15. Five production improvements

1. Add authentication, authorization, and appropriate operational controls.
2. Move aggregates, filtering, and pagination to the server for large catalogs.
3. Implement dialog focus trapping and comprehensive accessibility testing.
4. Add browser end-to-end and API contract tests in CI.
5. Use financial-safe decimal handling and address concurrent paginated snapshots.
