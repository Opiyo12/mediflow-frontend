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
| `lab@riverside.test`, `labhead@riverside.test` | Two Lab Technicians of Riverside: one enters results, the other verifies |
| `cashier@riverside.test` | Riverside's Cashier: opens the cash shift, takes payments, pays out approved refunds |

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

## The facility side

When facility staff sign in, `FacilityLayout` first loads their **workspace** (`features/facility/workspace/`):
their facility, its plan, the modules it can use, and their role's permissions. Every facility page reads it with
`useWorkspace()`:

```tsx
const { workspace, can, hasModule } = useWorkspace();
if (can("staff.create")) { /* show "Add staff" */ }
```

- **A module the facility can use** = chosen for the facility (core modules always are) + switched on in Module
  Management + included in its plan.
- **The menu is built per person** (`src/app/layouts/facilityMenu.ts`): a module shows when the facility can use it
  AND the role has `<module>.view`. "Staff" shows for `staff.view`. A doctor sees the clinical modules; a cashier sees Billing.
- **Pages are guarded too:** `<RequirePermission permission="staff.view">` around a route, and the module page
  (`/modules/:moduleKey`) refuses modules the person can't open. Each module shows a "being built" page until its screens exist.
- **The server checks again:** every facility mock API starts with `requirePermission()` (`src/mocks/callerWorkplace.ts`),
  so typing a URL or calling the API by hand can't get around the menu.

### Staff management (Facility Admin)

`/staff` lists everyone who works at the facility.

- **Add staff:** name, email and role. If the email already has a MediFlow account (e.g. they work at another
  facility), that account is linked and they keep their password. Otherwise a new account gets a first password.
- **Change role** and **Deactivate / Reactivate** (from the ⋯ menu). Deactivated people can't sign in to this
  facility; their account and history are kept.
- **Plan limit:** only active staff count. At the limit, "Add staff" and "Reactivate" are turned off and a warning
  explains why. The server refuses it as well.
- **Safety rules** (`staff/utils/staffRules.ts`, shared by screen and server): nobody changes their own role or
  status; only a Facility Admin can make or change an admin; a facility always keeps at least one active admin.
- Every change is written to the Audit Logs.

### Patient registration

Modelled on how hospital systems do it (OpenMRS / Bahmni registration, the NHS patient banner, the HL7 FHIR
"Patient" resource). The **Patient registration** menu item opens `/patients` (role needs `registration.view`).

Words used: **MRN** (medical record number, one per patient per facility), **patient record**, **demographics**
(who the patient is, as opposed to clinical data), **payer** (self-pay, insurance or corporate), **potential
duplicate**. Later modules use **visit** (one occasion of care) and **encounter** (triage, consultation...).

- **Search first, register second.** Search by name, MRN, ID number or phone (digits only, so "0711204330" finds
  "0711 204 330"). Filter by sex, payer and registration date, sort, 10 per page. If nobody matches,
  **Register new patient** opens the form with the search already filled in.
- **Register patient** (`registration.create`), six numbered sections: 1. patient identity, 2. identification,
  3. contact and address, 4. next of kin (a parent or guardian for a child), 5. payer, 6. allergies & alerts.
  Fields marked `*` are required. A side panel shows the patient as typed and the state of each section;
  Cancel / Register stay fixed at the bottom. Leaving with unsaved changes asks first.
- **Business rules** (all in `src/features/facility/patients/registrationRules.ts`, checked by the form AND again
  by the server, IDs BR-REG-01 to 18), the main ones:
  - names: letters of any language, spaces, `-`, `'` and `.`, at most 50 characters;
  - date of birth: not in the future, at most 120 years ago; or an **estimated age** in years and months
    (a baby of 0 years 6 months), saved as an estimated date of birth;
  - phones: 9 to 15 digits;
  - a patient **under 18 needs a parent or guardian** (name, relationship, phone);
  - insurance needs the insurer and member number; corporate needs the company;
  - **allergy status** is recorded on purpose: *Not recorded*, *No known allergies (NKA)* or *Has allergies*
    with the list. An empty list never means "no allergies". There is no self-reported blood group: it comes
    from the laboratory.
  - the same ID document (national ID, passport, birth certificate, refugee ID; spaces and dashes ignored) can't
    be on two records: registering or saving it is **refused**;
  - **potential duplicates** (same phone, or same name and birth year) are shown with the reason: open the
    record, or confirm it is a different person;
  - the **MRN** comes from the server, from the facility's initials (`RGH-00013`), in order, never reused;
  - saving over a record someone else changed meanwhile is refused (HTTP 409): **Load the latest version**.
- **Patient card, physical and digital:** after registering, and from the record (**Patient card**). It shows
  the facility's logo and name, the patient's name, MRN, date of birth and sex, and a **QR code**.
  **Print card** prints only the card (bank-card size); **Download** saves it as a picture, and **Share** (phones and
  tablets) sends it, e.g. by WhatsApp, so the patient keeps it on their phone.
- **Scanning a card:** the QR code holds only a link with the MRN (`/patients/mrn/RGH-00013`), never the name.
  A phone or tablet camera opens the record after signing in; a desk scanner "types" it into the patient search and
  Enter opens the record. Only the patient's own facility finds them.
- **Patient record** (`/patients/:id`): the **patient banner** ("FAMILY, Given (Title)", MRN, date of birth and
  age, sex, ID, phone, allergy status in colour, payer), then **Demographics** and **Visits** tabs (every
  emergency and outpatient visit, with its outcome and any follow-up date; clinical staff open an outpatient
  visit's consultation from there). **Edit demographics** needs `registration.edit`.
- **Privacy:** a facility only ever sees its own patients; the Audit Logs record the MRN, never the name; the
  browser tab shows the MRN, not the name.

### Emergency & casualty: fast-track intake and triage

The **Emergency & casualty** module (optional; role needs `emergency.view`) opens `/emergency`. **Emergency care is
never blocked**, either by a missing identity or by payment. Rules BR-EMG-01..12 and BR-TRI-01..08 are in
`src/features/facility/visits/triageRules.ts`; the form checks them and the server checks them again.

- **Quick registration** (`emergency.create`): one click, every field optional. It creates a **temporary record**
  (a real MRN plus the alias `EMG-{YYYY}-{SEQ}`; sex may be "unknown", the age unknown or estimated) and its
  emergency visit. A patient who already has a record is found first (**Registered patient**), so no second record
  is made. A patient has at most one open visit, emergency or outpatient (BR-VIS-01).
- **Billing is deferred** automatically for emergency visits, and the deferral is recorded in the Audit Logs.
  The Billing module will settle the charges after stabilisation.
- **Board:** *Awaiting triage* (by arrival, target 15 min), *Waiting for a clinician* (acuity first, then arrival:
  a RED patient is always on top), *In treatment*. Waiting times and over-target flags; it reloads every 30 s.
- **Triage** (`emergency.edit`): South African Triage Scale (adult TEWS) with the WHO emergency signs. The screen
  suggests an acuity (RED / ORANGE / YELLOW / GREEN) and says why; **the nurse decides**:
  - any emergency sign, unresponsive or glucose < 3 → RED; a very urgent sign, SpO2 < 92 % or pain 8–10 → at least ORANGE;
  - GREEN or YELLOW only with a complete assessment (adults: every TEWS item; children: breathing, heart rate,
    temperature, AVPU);
  - choosing a lower acuity than suggested needs a reason, audited as a warning;
  - vitals must be possible values; blood pressure is a pair; re-triage keeps the history.
  The thresholds should be reviewed by the facility's clinical lead before use.
- **Closing a visit** needs an outcome; "left without being seen" only before treatment; a referral or a death
  needs a note.
- **Identifying the patient once stable**, from the temporary record:
  - **Merge into existing record** (`registration.approve`, "merge patient records"; Facility Admin by default):
    pick the confirmed record, see any sex or age mismatch, give a reason and confirm the identity. Visits and triage
    move; known allergies are added; the temporary record is kept as "merged" and points to the target. Refused if
    both records have an open visit. Audited with MRNs only.
  - **Complete registration**: the normal form with every BR-REG rule, after a duplicate check. The record keeps
    its MRN and becomes a confirmed patient.
- **Security:** the server refuses any request when the module is off for the facility, as well as requests for
  another facility's data or without the permission.
- **Triage is shared with OPD:** the triage page, the queue row and the rules live in `features/facility/visits/`.

API the real backend must provide (the mock in `visits/api/visitsMock.ts` shows the behaviour). Changes send
`expectedUpdatedAt` and get **409** if someone saved first:

| Method | Path | |
|---|---|---|
| GET | `/emergency/board` | open emergency visits in priority order, and `closedToday` |
| POST | `/emergency/quick-registrations` | temporary patient + visit |
| POST | `/emergency/visits` | visit for an existing patient (`patientId`) |
| GET | `/visits/:id` | visit with triage history (emergency or outpatient; permission by visit type) |
| POST | `/visits/:id/triage` | the server works out TEWS and the suggestion again |
| POST | `/visits/:id/start-treatment` | |
| POST | `/visits/:id/close` | `outcome`, `note` (outpatient: only "left without being seen") |
| GET | `/patients/:id/visits` | the patient's visits |
| POST | `/patients/:id/merge` | `targetPatientId`, `reason` |

Database changes for the backend: `patients` gains `identity_status` (confirmed / temporary / merged),
`temporary_alias` (unique per facility) and the merge details, and `sex` allows `unknown`. New tables are
`visits` (facility, patient, visit number unique per facility, type, status, arrival mode, acuity, timestamps,
outcome, billing status) and `triage_assessments` (visit, vitals, signs, TEWS, suggested and chosen acuity,
override reason, recorded by). Every query is scoped by `facility_id`.

### Outpatient department (OPD): check-in, triage, consultation

The **Outpatient (OPD)** module (core; role needs `opd.view`) opens `/opd`. Rules BR-VIS-01 and BR-OPD-01..14 are
in `src/features/facility/visits/opdRules.ts`; the screens check them and the server checks them again.

| Who (default roles) | Can |
|---|---|
| Receptionist (`opd.view`, `opd.create`) | see the waiting list, check patients in. Not the clinical notes. |
| Nurse (`opd.edit`) | triage, read consultations, transfer to Emergency, close as "left without being seen" |
| Doctor (`opd.approve`, "sign consultation notes") | start, write and sign consultations, add addenda, record allergies |

- **Check-in** (`opd.create`): find the patient (only **confirmed** records; a temporary emergency record is
  completed or merged first), choose the **clinic** (General OPD, Paediatrics, Medical, Surgical, Dental, Eye),
  **new visit or follow-up**, and the reason. The visit's **payer** is a copy of the patient's usual payer, or
  another one for this visit (same rules as registration: insurer + member number, or company). A patient with any
  open visit is refused (BR-VIS-01). Billing is *standard*: the payment step comes with the Billing module.
- **Waiting list:** *Awaiting triage* (by arrival), *Waiting for a clinician* (acuity, then arrival), *In
  consultation*. Clinic and follow-up chips; reloads every 30 s.
- **Triage:** the same SATS triage as Emergency (`/opd/visits/:id/triage`, `opd.edit`).
- **RED or ORANGE** is flagged "Needs emergency care". **Transfer to Emergency** (when that module is on) keeps the
  visit number and triage, makes it an emergency visit and defers billing; both are audited.
- **Consultation** (`/opd/visits/:id/consultation`): a clinician starts it (before triage only after confirming;
  audited as a warning, flagged on the board). Latest vital signs at the top, then presenting complaint, history,
  examination, **ICD-10 diagnoses** (search by code or words; exactly one **primary**; provisional or confirmed;
  no code twice), allergy check, plan and **disposition**. **Save draft** at any time.
- **Sign and close visit** needs: presenting complaint, at least one diagnosis with one primary, the patient's
  **allergy status recorded** (the clinician can record it right there, on the patient's record), and a
  disposition: *discharged* (optional follow-up date, tomorrow to one year ahead), *referred* or *admitted*
  (where to). Signing closes the visit.
- **Laboratory tests** are ordered from the consultation (see Laboratory below). Signing while results are still
  to come asks the clinician to confirm (BR-LAB-13); the results still reach the signed consultation.
- **Signed notes never change.** Corrections are **addenda** (at least 5 characters), each with who and when.
- **Privacy:** the Audit Logs carry visit numbers and MRNs, never names or clinical text. The ICD-10 list is a
  starter list of common codes (`visits/icd10.ts`); the full WHO list should come from the server.

| Method | Path | |
|---|---|---|
| GET | `/opd/board` | open outpatient visits in priority order, `closedToday`, `canTransfer` |
| POST | `/opd/check-ins` | `patientId`, `clinic`, `isFollowUp`, `reasonForVisit`, `visitPayer` (null = usual payer) |
| POST | `/visits/:id/transfer-to-emergency` | |
| GET | `/visits/:id/consultation` | the consultation or null (`opd.edit`) |
| POST | `/visits/:id/consultation` | start it (`opd.approve`) |
| PUT | `/visits/:id/consultation` | save the draft |
| POST | `/visits/:id/consultation/sign` | sign: checks BR-OPD-09, closes the visit |
| POST | `/visits/:id/consultation/addenda` | `text` |
| PUT | `/visits/:id/patient-allergies` | `allergyStatus`, `allergies`, `expectedPatientUpdatedAt` |

Database changes for the backend: `visits` gains `clinic`, `is_follow_up`, `visit_payer` (category, name, member
number) and `follow_up_date`. A new table `consultations` (visit, status draft/signed, the notes, started by/at,
signed by/at) with `consultation_diagnoses` (ICD-10 code, primary, certainty) and `consultation_addenda` (text,
added by/at).

### Laboratory: orders, specimens, results, verification

The **Laboratory** module (role needs `laboratory.view`) opens `/laboratory`. It follows the HL7 FHIR model
(ServiceRequest → Specimen → Observation → DiagnosticReport) and common laboratory practice (ISO 15189: two
identifiers on every specimen, a second person verifies, critical results are phoned and read back). Rules
BR-LAB-01..15 are in `src/features/facility/laboratory/labRules.ts`; the screens check them and the server
checks them again.

| Who (default roles) | Can |
|---|---|
| Doctor (`laboratory.view`, `laboratory.create`) | order tests from the consultation, cancel them, read released results, mark them as seen |
| Nurse (`laboratory.view`) | see orders and released results |
| Lab Technician (`view`, `create`, `edit`, `approve`) | collect, reject, enter results; verify and correct results entered by someone else |

- **Where clinicians request tests:** the **Laboratory** card in the OPD consultation; **Lab tests** on each
  Emergency board row; or **Request tests** on the Laboratory page (choose the patient's open visit, then the
  tests). Only a visit's clinician sees these (`laboratory.create` plus `opd.approve` or `emergency.edit`).
- **Order** (BR-LAB-01..02): tests from the catalogue, priority **STAT / urgent /
  routine** and clinical information. The visit must be open, the person must be its clinician. The same test
  can't be pending twice on a visit; a test for one sex only (pregnancy test) is refused for the other.
- **Worklist** (BR-LAB-03): STAT first, then urgent, then routine, oldest first. Turnaround targets STAT 1 h,
  urgent 4 h, routine 24 h; late tests are flagged. Reloads every 30 s.
- **Specimen** (BR-LAB-04..05): collecting gives a new **accession number** (`RGH-L-2026-00001`, never reused).
  The printed label carries the name, MRN and accession number; its QR code holds the accession number only. A
  specimen that can't be used is **rejected** with a reason (haemolysed, clotted, insufficient, unlabelled, wrong
  container, leaked); the test waits for a new specimen with a new number.
- **Results** (BR-LAB-06): every value required (text notes optional); numbers checked for decimals and possible
  limits ("5,4" is read as 5.4). Flags are worked out from the patient's sex and age: **L / H** outside the
  reference range, **LL / HH** beyond the critical limit, **A** for an abnormal choice. They show live while typing;
  the server works them out again.
- **Verification** (BR-LAB-07..08): a **second person** verifies and releases. A facility where one person works
  alone can allow **self-verification** (Settings → Laboratory); each such report is marked and audited. A
  **critical** result is released only with the call documented: who was told, by phone or in person, when, and
  that they read it back.
- **Clinicians** see released results only (BR-LAB-09), in the consultation and the patient's **Results** tab,
  and mark them as seen.
- **Corrections** (BR-LAB-10): a released result is never overwritten. A correction needs a reason (10+
  characters); the old values stay in the history, the clinician must look again, a critical value needs a new call.
- **Cancel** before results, with a reason (BR-LAB-11). Closing a visit without a signed consultation cancels the
  tests still waiting for a specimen (BR-LAB-12). Merging a temporary record moves its orders (BR-LAB-15).
- **Privacy:** the Audit Logs carry accession and visit numbers and test codes, never names or result values.
  The test list is a starter catalogue of 16 common tests (`laboratory/labCatalog.ts`); a catalogue editor comes later.

| Method | Path | |
|---|---|---|
| GET | `/laboratory/worklist` | `pending` (priority order) and `releasedToday` |
| GET | `/laboratory/orders/:id` | one order (unverified results only for `laboratory.edit`) |
| GET / POST | `/visits/:id/lab-orders` | the visit's orders / order tests: `testCodes`, `priority`, `clinicalNote` |
| GET | `/patients/:id/lab-results` | released results, newest first |
| POST | `/laboratory/orders/:id/cancel` | `reason` |
| POST | `/laboratory/orders/:id/acknowledge` | the clinician has seen the result |
| POST | `/laboratory/orders/:id/specimen` | collect (new accession number) |
| POST | `/laboratory/orders/:id/specimen/reject` | `reason`, `note` |
| PUT | `/laboratory/orders/:id/results` | `values` (parameter code → text) |
| POST | `/laboratory/orders/:id/verify` | `criticalCall` (required for LL / HH) |
| POST | `/laboratory/orders/:id/corrections` | `values`, `reason`, `criticalCall` |
| PUT | `/facility/laboratory-settings` | `allowSelfVerification` (`settings.edit`) |

Every change sends `expectedUpdatedAt` (409 if someone saved first). Database changes for the backend: a table
`lab_orders` (visit, patient, test code, priority, clinical note, status, ordered/resulted/verified/acknowledged/
cancelled by and at, self-verified flag), `lab_specimens` (accession number, unique per facility; collected or
rejected with reason), `lab_results` (parameter, value, flag, reference range used), `lab_critical_calls` and
`lab_corrections` (previous values, reason, by and at); `facilities` gains `lab_allows_self_verification`.

### Billing: charges, cashier, receipts, refunds, cash shifts

The **Billing** module (core; role needs `billing.view`) opens `/billing`. It is built for money control: nothing a
patient receives goes unbilled, nothing is held back or handed out unpaid by mistake, every shilling in or out has a
numbered receipt, and every cashier shift is counted. Rules BR-BIL-01..12 are in
`src/features/facility/billing/billingRules.ts`; the screens check them and the server checks them again.

| Who (default roles) | Can |
|---|---|
| Cashier (`billing.view`, `billing.create`) | open / close own cash shift, take payments, print receipts, pay out approved refunds |
| Facility Admin (all, incl. `billing.edit`, `billing.approve`) | set prices, waive charges, approve refunds, see every shift |
| Receptionist (`billing.view`) | see bills and the price list |

- **Charges are automatic** (BR-BIL-01): the OPD consultation (new or follow-up) at check-in, the emergency attendance
  when the visit starts, each laboratory test when ordered. Priced from the facility's **price list** at that moment;
  a later price change doesn't touch existing charges. An item with no price is still charged (0), flagged and audited.
- **Who pays** (BR-BIL-02): a cash visit -> the patient. Insurance or company -> **on account**, up to the facility's
  limit per visit; above it the patient pays.
- **Payment rule** (BR-BIL-03, Settings -> Billing, chosen by each facility):
  - *Before each service* (default): a cash patient's consultation can't start, and a specimen can't be collected,
    until the charge is paid. The OPD board and the lab show **Awaiting payment**.
  - *At the end of the visit*: care is never held up; unpaid bills wait at the cashier.
  - Either way, emergency care is never held up (billing deferred) and insured patients run on account.
- **Cashier** (BR-BIL-04, 08): open the **shift** with the float, take **payments** for whole charges of one visit:
  cash (change shown), mobile money or card (transaction code required). Every payment has a **receipt number**
  (`RGH-R-2026-00001`) and a till-roll receipt to print. **Closing the shift**: count the cash; expected = float +
  cash in - cash refunded; a difference needs a note, is kept, and is shown to management (`/billing/shifts`).
- **Cancelled services** (BR-BIL-05): unpaid -> void; already paid -> **refund due**. A patient who left without
  being seen isn't charged for the consultation.
- **Waivers and refunds** (BR-BIL-06, 07): a supervisor (`billing.approve`) waives an unpaid charge or approves a
  refund, with a reason (10+ characters). The refund is then paid out by **a different person** (a cashier, in an
  open shift) and gets its own number (`RGH-RF-2026-00001`).
- **Prices** (BR-BIL-09, `/billing/prices`): management only (`billing.edit`); cashiers can read them. Every change is
  audited with the old and new price.
- **Privacy:** the Audit Logs carry receipt, refund and visit numbers and amounts, never patient names.

| Method | Path | |
|---|---|---|
| GET | `/billing/queue` | visits waiting to pay, refunds due, today's receipts |
| GET | `/billing/visits/:id` | the visit's bill: charges, payments, refunds, totals |
| POST | `/billing/visits/:id/payments` | `chargeIds`, `method`, `reference`, `tendered` |
| GET / POST | `/billing/shifts` | every shift (`billing.approve`) / open a shift: `openingFloat` |
| GET | `/billing/shifts/mine` | the caller's open shift |
| POST | `/billing/shifts/:id/close` | `countedCash`, `note`, `expectedUpdatedAt` |
| POST | `/billing/charges/:id/waive` | `reason` |
| POST | `/billing/charges/:id/refund-approval` | `reason` |
| POST | `/billing/charges/:id/refund` | `method`, `reference` |
| GET / PUT | `/billing/prices`, `/billing/prices/:code` | the price list / `price` |
| PUT | `/facility/billing-settings` | `currency`, `paymentRule`, `accountLimitPerVisit` (`settings.edit`) |

Database changes for the backend: tables `price_items` (facility, code, price, changed by/at), `charges` (visit,
patient, item, source service, amount, payer self/account, status, reasons), `payments` (receipt number unique per
facility, method, reference, tendered, shift, cashier), `refunds` (number, charge, approver, paid out by, shift) and
`cash_shifts` (cashier, float, expected, counted, difference, note); `facilities` gains `currency`, `payment_rule`,
`account_limit_per_visit`. Amounts are whole units of the facility's currency.

### Settings: facility profile (Facility Admin)

**Administration → Settings** (`/settings`, role needs `settings.view`) shows the facility's details and its
**logo**. With `settings.edit` the admin uploads a PNG, JPEG or WebP (up to 2 MB); the browser shrinks it to
256 × 256 before saving. Without a logo, cards show the facility's initials. When the Laboratory module is on, a
**Laboratory** card switches self-verification on or off (off by default). Changes go to the Audit Logs.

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
  To reset it to the demo data, run `localStorage.removeItem("mediflow.mockDb.v22")` in the browser console.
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
│       ├── workspace/       The signed-in person's facility, modules and permissions: useWorkspace(), RequirePermission
│       ├── dashboard/       Home page: the person's modules; plan, staff and modules for the admin
│       ├── staff/           Staff management: add, change role, deactivate, plan staff limit
│       ├── patients/        Patient registration: list + search, register (duplicate check), patient file, edit
│       ├── visits/          Shared by Emergency and OPD: visits, triage page, queue row, triage + OPD rules, ICD-10
│       ├── emergency/       Emergency board, quick registration, close visit
│       ├── opd/             OPD waiting list, check-in, consultation (diagnoses, allergy check, addenda)
│       ├── laboratory/      Lab worklist, order page (specimen, results, verification), test catalogue + rules
│       ├── billing/         Cashier desk, bills, receipts, refunds, cash shifts, price list + rules
│       ├── settings/        Facility profile and logo (Settings)
│       └── module-pages/    The page of each module (/modules/:moduleKey) until it is built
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
| Facility staff | `/dashboard` | `/patients`, `/emergency`, `/opd`, `/opd/visits/vis-r3/consultation`, `/laboratory`, `/billing`, `/staff`, `/modules/pharmacy` |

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

- **Colours: hospital blue.** The main colour is a clear medical blue (`--primary: #0b6fc2`) on a very light
  blue page, with a deep-to-sky blue brand gradient on the logo and sign-in panel (`brand-deep`, `brand`,
  `brand-bright`). Dark mode uses a bright sky blue on navy. Every text/background pair passes WCAG AA contrast.
  To change the look, change the tokens in `src/styles/index.css`, never colours inside components.
- **Light and dark mode**: the sun/moon button in the top bar (and on the login page). The choice is saved
  in the browser; the first visit follows the computer's setting. Colours come from tokens such as
  `bg-surface`, `text-fg`, `border-line` (see `src/styles/index.css`), so components never need `dark:` classes.
- **Hamburger button**: on large screens it shrinks the sidebar to icons (remembered after refresh);
  on phones it opens the menu as a drawer.
- **Account menu**: click your avatar (top right) to see your account and **Sign out**.
- Small animations (`motion-safe:animate-fade-in`, `animate-scale-in`, `animate-slide-up`) are skipped
  for people who turn on "reduce motion".