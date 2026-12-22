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
| `admin@riverside.test` | Facility Admin of Riverside (active) **and** Lakeview (pending): one account, two memberships |
| `admin@sunrise.test` | Facility Admin of a **suspended** facility (sign-in is blocked) |
| `admin@oldtown.test` | Facility Admin of a **closed / archived** facility (sign-in is blocked) |

All demo accounts are listed on the login page.

## Who uses MediFlow (multi-tenancy)

```
MediFlow platform
└── Super Admin            registers facilities, activates / suspends / closes them
    └── Facility (tenant)  a hospital, clinic, medical centre, pharmacy or lab
        ├── Facility Admin manages the facility's staff and settings
        └── Staff          doctors, nurses, pharmacists, cashiers, ...
```

### The super admin side at a glance

Every section of the super admin menu is built. They fit together like this:

```
Register facility ─► Medical Facilities ─► activate / suspend / close / restore
       │                   │
       │ chooses a plan    │ each facility has
       ▼                   ▼
Subscriptions & Plans   modules (Module Management) + staff with roles (Roles & Permissions)
   payments, trials            │
                               ▼
                        Global Users: every account, lock / reset password
                               │
     facilities report problems ──► Support & Issues: tickets, replies, internal notes

Every change above ──► Audit Logs (who, what, when, which facility)
All of it summed up ──► Analytics & Reports (totals, facility journey, month by month)
```

| Menu | What it's for |
|---|---|
| Dashboard | Greeting and quick actions |
| Medical Facilities | Register, activate, suspend, close and restore facilities |
| Global Users | Every account on the platform; lock, unlock, reset password |
| Module Management | Switch modules on or off for the whole platform |
| Roles & Permissions | What each role may do; custom roles |
| Subscriptions & Plans | Billing of every facility; edit the Trial, Basic and Premium plans |
| Analytics & Reports | The whole platform in numbers |
| Audit Logs | A read-only history of every important change |
| Support & Issues | Questions and problems from facilities |

People and facilities are linked in three separate pieces (`src/features/accounts/types.ts`):

```
UserAccount       one per person, for the whole platform (email + password)
TenantMembership  "this account works at this facility, with this role"
Facility          the hospital or clinic
```

So one person can work at several facilities. Registering a facility either **creates** a new
account for its admin or **reuses** an existing one, then adds a membership with the
`facility_admin` role.

### Facility life cycle

```
           activate              suspend
pending ───────────► active ◄────────────► suspended
   │                  │      reinstate          │
   └──────────────────┴──── close ──────────────┘
                              ▼
                     closed (archived) ── restore ──► active
                              │
                              └── delete permanently (type the name to confirm)
```

- Only staff of an **active** facility can sign in. Pending, suspended and closed facilities get a clear message.
- Which actions are allowed for each status: `ACTIONS_BY_STATUS` in `src/features/super-admin/facilities/constants.ts`.
- Every change is written to the facility's **Activity** tab.
- Every facility has a plan (see below) and runs on **MediFlow Cloud** or **Self-hosted**.

### Subscriptions & plans

Super admin → Subscriptions & Plans has two tabs: **Subscriptions** (every facility's billing) and **Plans** (what each plan includes).

| Plan | Price (placeholder) | Modules | Staff accounts |
|---|---|---|---|
| **Trial** | Free for 30 days | Every module | Up to 10 |
| **Basic** | $49 / month | Core + 7 chosen modules | Up to 25 |
| **Premium** | $149 / month | Every module, including future ones | No limit |

- Plans are **data, not code**: the super admin edits price, trial length, staff limit, support and modules (`Edit plan`).
  The starting values are in `src/features/plans/defaultPlans.ts`.
- A facility can use a module only when it is on for the platform, **included in its plan**, and on for the facility.
  Modules outside the plan show "Not in the Basic plan" in the facility's Configuration.
- Moving to a smaller plan, or removing modules from a plan, switches those modules off for the affected facilities.
  The dialog lists them first, and the change is written to each facility's Activity tab.
- `subscription.endsAt` is the **trial end** for a trial, and the **paid-until date** for a paid plan.
  From it the app works out the billing status: On trial, Trial ended, Paid, Due soon (7 days or less), Overdue.
- Actions: **Extend trial**, **Choose / Change plan**, **Record payment** (1, 3, 6 or 12 months, added to the paid-until date).
  They are on the Subscriptions page and on each facility's Subscription tab, which also shows the payment history.
- Monthly revenue counts **active** facilities on paid plans. Archived facilities aren't billed.
- The staff limit is shown ("4 of 25") and warned about; blocking new staff over the limit comes with staff management.
- All the rules are in `src/features/plans/planRules.ts`, shared by the screens and the mock API.
- Demo: Hillcrest's payment is due soon, Sunrise is overdue (and suspended), Lakeview is on trial.

### Modules

MediFlow has 26 modules in 5 categories (`src/features/modules/catalog.ts`). A module is used by a facility only when:

1. it is switched **on for the platform** (super admin → Module Management),
2. the facility's **plan includes it** (super admin → Subscriptions & Plans), and
3. it is switched **on for that facility** (facility → Configuration tab).

**Core** modules (registration, OPD, billing) are always on, everywhere. **Beta** modules are new and can be switched on for early adoption.
Some modules **need** another one (for example Discharge, ICU and Bed management need Inpatient). Switching one on also switches on what it needs, and a needed module can't be switched off while something uses it. This is set by `requires` in `catalog.ts`.

To add a module, make one core, or change what it needs, edit `catalog.ts` only.

### Global Users

Super admin → Global Users lists every account on the platform, and the facilities where each person works.

- A person **can sign in** when their account isn't locked and they still work at an **active** facility.
  Otherwise they show as **Locked** or **No access**.
- **Lock account:** the person can't sign in anywhere until unlocked. Their facilities and roles are kept. You can't lock your own account.
- **Reset password:** gives a temporary password, shown once, to pass on privately.
- Demo: Peter Collins (`reception@riverside.test`) starts locked, and John Carter used to work at Riverside.

### Roles & permissions

Every facility starts with 7 **built-in roles**: Facility Admin, Receptionist, Nurse, Doctor, Lab Technician, Pharmacist and Cashier.
The super admin can change what each role may do, and add **custom roles** (super admin → Roles & Permissions).

- A permission is written `"area.action"`, e.g. `"billing.approve"`. The areas are every module, plus Staff accounts and Facility settings.
  The actions are View, Create, Edit, Delete and Approve (`src/features/roles/permissions.ts`).
- Create, Edit, Delete and Approve also give View. Removing View removes the whole row.
- **Facility Admin** has full access, and its permissions can't be changed.
- Built-in roles can't be renamed or deleted. A custom role can be deleted only when no staff have it.
- The starting permissions of the built-in roles are in `src/features/roles/defaultRoles.ts`.
- Check a permission with `hasPermission(role, "laboratory.approve")`.

### Analytics & Reports

Super admin → Analytics & Reports shows the whole platform, read from top to bottom:

1. **Headline numbers:** active facilities, staff accounts, monthly revenue, open tickets. Each card opens its section.
2. **Facility journey:** Registered → Activated → Paying → Paying and active. Each step is part of the one before,
   so the numbers only go down; the card shows how many stopped before each step. Below it: facilities per status and per plan.
3. **Month by month** (last 6 or 12 months): new facilities, and money received.
4. **Module usage** (how many facilities use each module) and **activity** (audit events per category, last 30 days).

**Export CSV** downloads the month-by-month figures. The server works the numbers out (`reportsApi.getPlatformReport()`);
the page only shows them. The charts are plain HTML in `src/components/charts/` (`ColumnChart`, `BarList`), with no chart library;
hover a column to see its value, and screen readers get the same data as a table.

### Audit Logs

Super admin → Audit Logs is a read-only history of everything important on the platform: who did it, when, and to which facility.

- Events are recorded automatically by the API (in the mock: `recordEvent()` in `src/mocks/auditLog.ts`, called before saving).
  Recorded today: facility changes, subscriptions and payments, plan edits, modules on/off, role changes,
  account locks and password resets, sign-ins and **refused sign-ins**, and support ticket changes.
- Each event has a **category**, a **severity** (info, warning, critical) and an **action** code such as `facility.suspend`.
- Filter by category, facility (or platform-wide only), person, period, warnings only, or search. **Export CSV** downloads what the filters show.
- A facility's Activity tab has **Open in Audit Logs**, which opens the page filtered on that facility (`?facility=<id>`).
- Event texts are stored in English, exactly as recorded; the page around them is translated.

### Support & Issues

Super admin → Support & Issues holds the questions and problems facilities report, as **tickets** (`#1001`, `#1002`, ...).

- Status: **Open** → **In progress** → **Waiting for facility** → **Resolved** (a resolved ticket can be reopened).
- Sending a **reply** marks the ticket as waiting for the facility. An **internal note** is only seen by the MediFlow team.
- A ticket **needs a reply** when it isn't resolved and the facility wrote last.
- The list shows the most important first: unresolved, then urgent, then the longest-waiting.
- **New ticket** logs a ticket for a facility that phoned or emailed; it is assigned to you.
- Status, priority and assignee changes are recorded in the Audit Logs.
- Later, facility admins will raise and follow their own tickets (`src/features/support/` is shared for that).

Who can open which pages:

- Each side has its own layout and menu (`src/app/layouts/`), and
  `<ProtectedRoute allowedRoles={[...]}>` blocks the pages themselves (`src/app/router/router.tsx`).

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
  To reset it to the demo data, run `localStorage.removeItem("mediflow.mockDb.v9")` in the browser console.
- Settings are read from `src/config/env.ts`, never from `import.meta.env` directly.
- Values in `.env` files are visible in the browser, so never put secrets there.

## Languages (English / French)

The language dropdown in the top bar switches between English and French. The choice is remembered.

Every page of the super admin side is translated. The texts live in one file per area
(`common`, `auth`, `dashboard`, `facilities`, `users`, `modules`, `roles`, `plans`, `audit`, `support`, `reports`):

```
src/i18n/translations/
├── en/<area>.ts   English texts, e.g. "facilities.title": "Medical Facilities"
└── fr/<area>.ts   French texts under the same keys (TypeScript errors if one is missing)
```

To show a text in both languages:

1. Add it to `translations/en/<area>.ts`, e.g. `"facilities.title": "Medical Facilities"`.
2. Add the French under the same key in `translations/fr/<area>.ts`.
3. Use it in a component:
   ```tsx
   const { t } = useTranslation();
   return <h1>{t("facilities.title")}</h1>;
   ```

Good to know:

- **Values:** `t("roles.saved", { name: "Nurse" })` fills in `{name}`.
- **Counts:** write two keys, `x.one` and `x.other`, and pick with `plural()`:
  `` t(`roles.staffCount.${plural(count)}`, { count }) `` gives "1 staff member" / "3 staff".
- **Dates:** `formatDateIn(date, language)` and `formatDateTimeIn(date, language)` from `src/lib/format.ts`.
- **Form checks:** the validators take `t`, e.g. `validateEmail(email, t)`, so messages are translated.
- **Stored data stays as it is:** codes are saved, not names (departments are saved as `opd`, `pharmacy`…,
  shown with `t(`department.${key}`)`). Audit event texts, server error messages and CSV exports stay in English.

## Folder structure

The app has two sides, and the folders follow them:
the **super admin** manages the platform, and **facility staff** work inside one facility.

```
src/
├── main.tsx                 Entry point: renders <App />
├── app/                     App-wide setup (no business logic)
│   ├── App.tsx              Providers + router
│   ├── providers/           AppProviders (theme + auth) and theme/ (light / dark mode)
│   ├── router/router.tsx    Every page/URL, in 3 groups: signed out, super admin, facility
│   └── layouts/
│       ├── AuthLayout.tsx        Login pages: brand panel + form
│       ├── SuperAdminLayout.tsx  Platform pages, with the super admin menu
│       ├── FacilityLayout.tsx    Facility pages, with the facility menu
│       └── sidebar-layout/       The frame both dashboards share: SidebarLayout, Sidebar, Topbar, UserMenu
├── features/                One folder per MODULE
│   ├── auth/                Sign in, sessions, roles, route guards, HomeRedirect
│   ├── accounts/            Platform-wide user accounts (used by both sides)
│   ├── modules/             The module catalog (catalog.ts), ModuleCard, which modules are on (used by both sides)
│   ├── roles/               Roles, the permission catalog, default roles, hasPermission() (used by both sides)
│   ├── plans/               Plans, subscriptions, payments, billing status, the subscription dialogs (used by both sides)
│   ├── audit/               Audit events: types, categories, severities, auditApi
│   ├── support/             Support tickets: types, ticket rules, badges, supportApi (used by both sides)
│   ├── super-admin/         Pages under /platform
│   │   ├── dashboard/
│   │   ├── facilities/      Register, list, view and manage facilities
│   │   ├── modules/         Module Management: switch modules on/off for the platform
│   │   ├── roles/           Roles & Permissions: edit what each role may do
│   │   ├── subscriptions/   Subscriptions & Plans: every facility's billing, edit the plans
│   │   ├── users/           Global Users: every account, its facilities, lock/unlock, reset password
│   │   ├── reports/         Analytics & Reports: totals, facility journey, monthly charts
│   │   ├── audit-logs/      Audit Logs: filter, search and export the history
│   │   └── support/         Support & Issues: ticket list, ticket conversation, new ticket
│   └── facility/            Pages for facility staff
│       └── dashboard/
├── i18n/                    Languages (English / French): translations/en|fr/<area>.ts, useTranslation()
├── components/              Shared, reusable UI (no business logic)
│   ├── ui/                  Button, TextField, Card, Badge, Modal, Dropdown, Tabs, Stepper, ChoiceCard, ...
│   ├── charts/              ColumnChart, BarList: simple charts in plain HTML
│   └── brand/               Logo
├── config/                  env.ts (settings from .env) and routes.ts (every URL)
├── hooks/                   Shared hooks (useApiData)
├── lib/                     Shared helpers (apiClient, cn, csv, format, validation, errors)
├── mocks/                   Mock database + demo data (only while the mock API is on)
├── pages/                   App-level pages that belong to no module (404)
├── assets/images/
└── styles/index.css         Tailwind + colour tokens (light and dark) + small animations
```

Inside a module (example: `features/super-admin/facilities/`):

```
├── api/          facilitiesApi.ts (mock or real) + facilitiesMock.ts
├── components/   UI used only by this module (registration/ = wizard steps, details/ = tabs)
├── pages/        FacilitiesPage, RegisterFacilityPage, FacilityDetailsPage
├── utils/        Registration steps + validation, filtering, links, address format
├── constants.ts  Facility types, statuses, actions, departments
├── types.ts
└── index.ts      Public exports of the module
```

### URLs

| Who | Home | Example |
|---|---|---|
| Super admin | `/platform` | `/platform/facilities/fac-riverside?tab=staff` |
| Facility staff | `/dashboard` | (staff, patients, ... will follow) |

`/` sends every signed-in user to their own home. Opening the other side's pages also sends you home.

### Rules of thumb

1. **A new module = a new folder** under `features/super-admin/` or `features/facility/` (e.g. `facility/staff`). Data used by both sides gets its own top-level module (like `accounts`). Only create the sub-folders a module needs, and only create a module when it is actually built.
2. **Import a module through its `index.ts`**: `import { useAuth } from "@/features/auth"`, not from deep files.
3. **Shared code stays outside `features/`**: reusable UI in `components/ui`, helpers in `lib`, hooks in `hooks`. Shared code never imports from a feature.
4. **Server calls only in a module's `api/` folder.** Pages and components never call `fetch` directly.
5. **URLs only from `ROUTES`**, never typed by hand.
6. **A new page** = a route in its group in `router.tsx` + a menu item in `SuperAdminLayout.tsx` or `FacilityLayout.tsx`.
   Menu items whose page is not built yet are listed in `src/app/router/plannedPages.ts` and show a "Coming soon" page; when you build one, remove it from that list.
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

## Look and feel

- **Light and dark mode**: the sun/moon button in the top bar (and on the login page). The choice is saved
  in the browser; the first visit follows the computer's setting. Colours come from tokens such as
  `bg-surface`, `text-fg`, `border-line` (see `src/styles/index.css`), so components never need `dark:` classes.
- **Hamburger button**: on large screens it shrinks the sidebar to icons (remembered after refresh);
  on phones it opens the menu as a drawer.
- **Account menu**: click your avatar (top right) to see your account and **Sign out**.
- Small animations (`motion-safe:animate-fade-in`, `animate-scale-in`, `animate-slide-up`) are skipped
  for people who turn on "reduce motion".