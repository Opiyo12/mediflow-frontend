# MediFlow

Multi-tenant hospital management system: React + TypeScript + Vite + Tailwind CSS.
Design decisions are in [docs/DESIGN_REFERENCE.md](docs/DESIGN_REFERENCE.md).

## Getting started

```bash
npm install
npm run dev      # start the dev server
npm run build    # type-check and build for production
npm run lint     # check code quality
npm run format   # format all code with Prettier
```

Demo logins (mock API only, password `password123`):

| Email | Role |
|---|---|
| `super@mediflow.test` | Super Admin (manages all facilities) |
| `admin@riverside.test` | Facility Admin, Riverside General Hospital |
| `admin@sunrise.test` | Facility Admin of a **suspended** facility (sign-in is blocked) |

All demo accounts are listed on the login page.

## Who uses MediFlow (multi-tenancy)

```
MediFlow platform
└── Super Admin            creates facilities and their first admin; can suspend a facility
    └── Facility (tenant)  a hospital, clinic, medical centre, pharmacy or lab
        ├── Facility Admin manages the facility's staff and settings
        └── Staff          doctors, nurses, pharmacists, cashiers, ...
```

- Everyone signs in on the same login page. The account says which facility (if any) the user belongs to.
- Staff of a suspended facility cannot sign in.
- The sidebar only shows what the user's role may open (`src/app/layout/navigation.ts`), and
  `<ProtectedRoute allowedRoles={[...]}>` blocks the pages themselves (`src/app/router.tsx`).

## Environment: mock data or real API

| File | Used by | `VITE_USE_MOCK_API` | Result |
|---|---|---|---|
| `.env.development` | `npm run dev` | `true` | Fake data, no backend needed |
| `.env.production` | `npm run build` | `false` | Real backend at `VITE_API_URL` |

To test the real backend while developing, create `.env.development.local` (git-ignored) with
`VITE_USE_MOCK_API=false`.

Every module's `api/` folder follows the same pattern:

```
features/<module>/api/
├── <module>Api.ts    The functions the app calls. Each one: if mock → <module>Mock, else → apiRequest()
└── <module>Mock.ts   Fake functions with the same names and return types, using the mock database
```

- All real requests go through `apiRequest()` in `src/lib/apiClient.ts`.
- The mock database (`src/mocks/`) is saved in the browser, so data you create survives a refresh.
  To reset it to the demo data, run `localStorage.removeItem("mediflow.mockDb")` in the browser console.
- Settings are read from `src/config/env.ts`, never from `import.meta.env` directly.
- Values in `.env` files are visible in the browser, so never put secrets there.

## Folder structure

```
src/
├── main.tsx              Entry point: renders <App />
├── app/                  App-wide setup
│   ├── App.tsx           Global providers (auth) + router
│   ├── router.tsx        Every page/URL of the app, and who may open it
│   └── layout/           AppLayout (sidebar + top bar) and navigation.ts (the menu)
├── config/
│   ├── env.ts            Settings from the .env files (USE_MOCK_API, API_URL)
│   └── routes.ts         URL constants (ROUTES.login, ROUTES.facilities, ...)
├── assets/images/        Illustrations
├── components/           Shared, reusable UI (no business logic)
│   ├── ui/               Button, TextField, Select, Card, Badge, StatCard, Modal, PageHeader, ...
│   └── brand/            Logo
├── hooks/                Shared hooks (useApiData: load data with loading/error states)
├── lib/                  Shared helpers (apiClient, cn, format, validation, errors)
├── mocks/                Mock database + demo data (used only while the mock API is on)
├── styles/
│   └── index.css         Tailwind + MediFlow colour tokens
├── pages/                App-level pages that don't belong to a module (404)
└── features/             One folder per MODULE
    ├── auth/             Sign in, sessions, roles, route guards
    ├── dashboard/        The home page; content depends on the user's role
    └── facilities/       Super admin: list, add, view, suspend facilities
        ├── api/          facilitiesApi.ts (mock or real) + facilitiesMock.ts
        ├── components/   UI used only by this module
        ├── pages/        FacilitiesPage, NewFacilityPage, FacilityDetailsPage
        ├── utils/        Form validation, filtering
        ├── constants.ts  Labels and badge colours
        ├── types.ts
        └── index.ts      Public exports of the module
```

### Rules of thumb

1. **A new module = a new folder in `src/features/`** (e.g. `staff`, `patients`, `pharmacy`), using the same sub-folders as `facilities`. Only create the sub-folders a module needs.
2. **Import a module through its `index.ts`**: `import { useAuth } from "@/features/auth"`, not from deep files.
3. **Reusable UI goes in `src/components/ui`**. Module-specific UI stays inside the module.
4. **Server calls only in a module's `api/` folder.** Pages and components never call `fetch` directly.
5. **URLs only from `ROUTES`**, never typed by hand.
6. **A new page** = a route in `router.tsx` (with `allowedRoles` if it is not for everyone) + a menu item in `navigation.ts`.
7. Use the `@/` alias for imports across folders (`@/components/ui`). Use relative imports (`../types`) inside the same module.
8. Run `npm run format` before committing, so all code keeps the same style.

## Login flow

```
Visit any protected page ──(not signed in)──► /login
      ▲                                          │ validate form
      │                                          │ authApi.login()
      └──── back to the page you wanted ◄────────┘ save session
```

- **Keep me signed in** ticked → session saved in `localStorage` (survives closing the browser); otherwise `sessionStorage`.
- Signed-in users visiting `/login` are sent to the dashboard.
- With the mock API on, the login page lists the demo accounts. With the real API, that list is
  hidden and the demo data is left out of the production build.
