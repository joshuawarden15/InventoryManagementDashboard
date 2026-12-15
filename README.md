# Stockroom — Inventory Management Dashboard

A focused React portfolio application for tracking products, categories, and stock. It connects to the accompanying ASP.NET Core Inventory Management API or runs independently with fictional local demo data.

## Features

- Inventory summary cards and a table of products at or below their reorder threshold.
- Product search, category filtering, pagination, details, create, edit, delete, restock, and withdraw.
- Category listing, creation, editing, and deletion. The API rejects deleting a category that contains products.
- Responsive navigation, validated forms, confirmation dialogs, loading states, and actionable errors.
- Optional demo mode with 15 fictional products and four categories, persisted in browser local storage.

Low stock on the summary card means **positive quantity at or below the reorder threshold**; out-of-stock products are counted separately. The attention table includes both. Inventory value is quantity × unit price, displayed in USD. Totals are calculated over all fetched products, not the visible table page.

## Stack

React, TypeScript (strict mode), Vite, Bootstrap 5 and Bootstrap Icons, React Router, Axios, React Hook Form, Vitest, React Testing Library, ESLint, and Prettier.

## Architecture

Pages use `useInventory` for loading and refreshing inventory. `services/index.ts` selects either the Axios API services or a separate local-storage demo service at startup. Both implement the same `InventoryService` interface. Forms call service methods and refresh the view after successful changes. Server errors remain visible; API failure never enables demo mode.

```mermaid
flowchart LR
  UI[Pages and reusable components] --> Hooks[useInventory]
  UI --> Services[InventoryService]
  Hooks --> Services
  Services --> API[Axios product and category services]
  Services --> Demo[Demo service]
  API --> Backend[ASP.NET Core REST API]
  Backend --> DB[(SQLite)]
  Demo --> Storage[(Browser localStorage)]
```

### Folder structure

```text
src/
  components/  Layout, tables, dialogs, forms, and feedback
  hooks/       Inventory loading and refresh
  pages/       Dashboard, products, categories
  services/    API client, endpoint modules, and demo implementation
  tests/       Component and service tests
  types/       API and service types
  utils/       Inventory status and currency formatting
```

## Prerequisites and installation

- Node.js 24 LTS (or a Node version supported by the installed Vite release) and npm.
- For API mode: .NET 10 SDK and the separate `InventoryManagementApi` project.

```powershell
npm ci
Copy-Item .env.example .env
npm run dev
```

Open the address printed by Vite, normally `http://localhost:5173`. On systems that block PowerShell scripts, use `npm.cmd` instead of `npm`.

## Configuration

| Variable            | Example                 | Purpose                                                            |
| ------------------- | ----------------------- | ------------------------------------------------------------------ |
| `VITE_API_BASE_URL` | `http://localhost:5165` | API origin, without `/api`; defaults to this local URL when unset. |
| `VITE_DEMO_MODE`    | `false`                 | Set to exactly `true` to use local demo data instead of the API.   |

Restart Vite after changing `.env`. Vite variables are embedded in client-side code; never place secrets in them.

### Run the backend

In a separate terminal, from the API solution directory:

```powershell
dotnet restore
dotnet run --project InventoryManagementApi --launch-profile http
```

The API's HTTP profile uses `http://localhost:5165`; Swagger is at `http://localhost:5165/swagger`. Set `VITE_API_BASE_URL` to the actual API origin if it differs. The API creates its SQLite database on first run; consult the backend README for its seeding and database lifecycle.

The implementation follows the available API's `items/page/pageSize/totalCount` response, `/increase` and `/decrease` adjustment routes, and category CRUD endpoints. Product updates intentionally omit quantity because the API disallows unknown properties and uses separate atomic adjustment endpoints.

### CORS for local development

The inspected backend does not currently register a CORS policy. Browsers will block direct cross-origin requests until the API allows the exact Vite origin. In the **separate API project**, add a policy before `builder.Build()`:

```csharp
builder.Services.AddCors(options => options.AddPolicy("Dashboard", policy =>
    policy.WithOrigins("http://localhost:5173")
          .AllowAnyHeader()
          .AllowAnyMethod()));
```

Then call `app.UseCors("Dashboard");` before `app.MapControllers();`. Restart the API. Use the actual frontend origin (scheme, hostname, and port); `127.0.0.1` and `localhost` are different origins. Restrict allowed origins appropriately for deployment. CORS is enforced by browsers, so a successful command-line request alone does not prove browser access.

### Demo mode

Set `VITE_DEMO_MODE=true` in `.env`, then run `npm run dev`. The header displays **Demo mode**. Changes persist in local storage for that browser and origin; remove the `inventory-dashboard-demo-v1` local-storage key in browser developer tools to reset the fictional data. Demo mode is isolated from the real API and does not synchronize with it.

## Quality checks and production build

```powershell
npm run lint
npm run typecheck
npm test
npm run build
npm run preview
```

CI runs the first four checks and the production build on pushes and pull requests. The production files are generated in `dist`. For deployment, configure the web server to serve `index.html` for client-side routes.

## Screenshots

- Dashboard: _add an actual screenshot here._
- Products: _add an actual screenshot here._
- Mobile navigation: _add an actual screenshot here._

## Known limitations

- This unauthenticated portfolio demo is not intended for public or sensitive inventory without appropriate security and operational controls.
- Browser integration with the API requires the CORS change above; the dashboard does not modify the backend.
- All product pages are fetched for summaries and client-side filtering. This is straightforward for small catalogs but not suitable for very large inventories. Concurrent API changes during paginated reads can produce a non-atomic snapshot.
- Values use JavaScript numbers and USD formatting; financial-grade precision and internationalization are not implemented.
- Demo data is browser-local and is not shared across browsers or devices. The simple modal implementation does not implement a focus trap.

## Potential improvements

Use server-side aggregates and paging, add accessible dialog focus management, introduce integration and browser end-to-end tests, improve concurrency handling and currency precision, and add appropriate authentication and authorization before any real deployment.

GitHub Copilot was used to accelerate development; the application and its behavior should still be reviewed and verified by its maintainers.
