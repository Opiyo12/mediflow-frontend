# MediFlow — Design & Module Reference

> Reference document for designing MediFlow before building. Nothing here is implemented yet.
> Goal: a hospital management system that is **organised, easy to navigate, and solves the real disorganisation in each department**. Built incrementally.

---

## 1. Design principles

1. **Role-first, not module-first.** Each user lands on a home screen built for their job (receptionist, nurse, doctor, lab, pharmacist, cashier, admin). Nobody should have to hunt through 27 tiles to do their daily work.
2. **Worklists over menus.** Most hospital work is a queue: patients waiting, lab requests pending, prescriptions to dispense, bills to settle. The main screen of each department should be its **queue**, not a blank form.
3. **Every number is clickable.** A KPI card such as "Low stock: 5" opens the filtered list of those 5 items. Statistics exist to lead to action.
4. **The patient is the centre.** Global patient search is always one keystroke away. Opening a patient shows one consistent patient banner (name, MRN, age/sex, allergies, insurance, current visit status) across every module.
5. **Show what needs attention first.** Alerts (critical lab results, expiring drugs, unpaid bills, emergencies) come before routine information.
6. **Calm, consistent UI.** One primary colour, neutral surfaces, and semantic colours used *only* for status. There's no decorative colour.
7. **Few clicks for frequent tasks.** Register patient, send to triage, prescribe, dispense and take payment should each take ≤ 3 clicks from the role home.

---

## 2. Analysis of the reference screenshots

### Reference A: module tile launcher (27 icon tiles)

| Keep | Avoid / improve |
|---|---|
| Shows the full scope of a hospital system at a glance | **No grouping.** Admin, Pharmacy, Biomedical Waste and Licence Mgt all have equal weight. It's hard to scan |
| Big click targets, friendly for non-technical staff | **No information on the tiles.** The tiles show no counts and no pending items, so the user must open each module to see if anything needs them |
| Each module has a clear label | Mixed 3D/clip-art icon styles look dated. Serif headings reduce readability |
| | Large welcome banner wastes prime space ("Hello Admin") |
| | The sidebar has only three icons, so the navigation actually lives in the tile grid |

**Takeaway:** keep a module launcher, but **group the modules by category**, show only the modules the user's role can access, and put a live count badge on each tile (e.g. Pharmacy • 12 pending).

### Reference B: KPI cards + 7-day charts

| Keep | Avoid / improve |
|---|---|
| KPI cards with a **main number plus a context line** (e.g. "1/1 beds occupied", "₹9,500.00") | Rainbow left borders: every card has a different colour, so colour carries no meaning |
| Mix of operational (OPD today), financial (Bills, Outstanding) and inventory (Low stock) metrics | Emoji icons look inconsistent and unprofessional |
| "Low stock" and "IPD outstanding" are **actionable** metrics, not vanity numbers | The charts are dominated by empty bars. They need a comparison (vs last week) or a sensible empty state |
| Simple 7-day trend charts for visits and revenue | There's no trend indicator on the cards (↑ 12% vs yesterday) |
| | The cards aren't clickable, so you can't drill down |

**Takeaway:** this is the right *kind* of dashboard. Refine it: use neutral cards with consistent icons, reserve colour for status (red only when something is wrong), show deltas vs the previous period, and make every card link to its list.

---

## 3. Module organisation (information architecture)

Group modules into a few categories in the sidebar. MVP modules are marked **[MVP]**. The rest come in later increments.

| Group | Modules |
|---|---|
| **Front Office** | Patient Registration **[MVP]**, Appointments, Queue / Triage **[MVP]**, Help Desk |
| **Clinical** | OPD Consultation **[MVP]**, Emergency, IPD / Admissions & Beds, Nursing, OT / Theatre, Day Care, Physiotherapy, Diet |
| **Diagnostics** | Laboratory **[MVP]**, Radiology / Imaging, Blood Bank |
| **Pharmacy & Supplies** | Pharmacy Dispensing **[MVP]**, Pharmacy Inventory **[MVP]**, Main Store / Procurement, Suppliers & Purchase Orders |
| **Finance** | Billing / Cashier **[MVP]**, Insurance & Claims, Accounts, Price lists / Tariffs |
| **Records & Reports** | Medical Records (MRD), Reports & Analytics (MIS) |
| **Administration** | Users & Roles **[MVP]**, Departments & Settings **[MVP]**, HR & Payroll, Notifications (SMS/WhatsApp), Audit Log |
| **Support services** (later) | Maintenance, CSSD, Linen & Laundry, Biomedical Waste, Transport, Licences |

### Core MVP flow

```
Registration → Triage/Queue → Consultation → Lab (optional) → Billing → Pharmacy
                                   │               │               ▲         │
                                   ├── e-prescription ─────────────┼─────────┘
                                   └── lab request ──► results ────┘ (back to doctor)
                                   Pharmacy dispense ──► stock auto-decreases
```

---

## 4. Layout and navigation

```
┌──────────────────────────────────────────────────────────────────────────┐
│ ☰ MediFlow   [ 🔍 Search patient / MRN / phone   Ctrl+K ]   + New ▾  🔔 3  👤 │  ← top bar
├───────────────┬──────────────────────────────────────────────────────────┤
│ Home          │ Pharmacy › Dispensing                       (breadcrumb)  │
│ FRONT OFFICE  │ ┌──────────────────────────────────────────────────────┐ │
│  Registration │ │ PATIENT BANNER: Jane Doe • MRN 000123 • F 34y        │ │
│  Queue     8  │ │ ⚠ Allergy: Penicillin • Insurance: XYZ • Visit: OPD  │ │
│ CLINICAL      │ └──────────────────────────────────────────────────────┘ │
│  Consultation │                                                          │
│ DIAGNOSTICS   │   Page content: worklist / form / detail                 │
│  Laboratory 4 │                                                          │
│ PHARMACY      │                                                          │
│  Dispensing 12│                                                          │
│  Inventory  ⚠ │                                                          │
│ FINANCE       │                                                          │
│  Billing      │                                                          │
│ ADMIN         │                                                          │
└───────────────┴──────────────────────────────────────────────────────────┘
```

- **Sidebar**: grouped and collapsible, filtered by role. Count badges show pending work.
- **Top bar**: global patient search (Ctrl+K), a "+ New" quick-action menu (new patient, new visit, new sale), notifications and the user menu.
- **Breadcrumbs** on every page.
- **Patient banner** whenever a patient is in context, with allergies always visible in red.
- **Tabs inside the patient record**: Overview · Visits · Vitals · Prescriptions · Lab · Bills · Documents.
- **Tables**: search, filters, status badges, sticky header, pagination, and row click to open the detail view.
- **Responsive**: works on desktop first, usable on tablets (nurses, wards).

---

## 5. Statistics: what each dashboard shows

Organise statistics into **four layers** on every dashboard, top to bottom:

1. **Alerts**: things that need action now.
2. **KPI cards (today)**: count plus context line plus delta vs yesterday, each clickable.
3. **Worklist**: the department queue.
4. **Trends**: 7/30-day charts, lower on the page.

### Admin / Management (overview)
| Section | Metrics |
|---|---|
| Alerts | Critical stock-outs, expired drugs in stock, unpaid bills > N days, system/user issues |
| KPIs today | OPD visits · New patients · Admissions / bed occupancy % · Revenue today · Pharmacy sales · Lab orders · Outstanding balance · Low-stock items |
| Trends | Patient visits (7/30 days) · Revenue by source (OPD / lab / pharmacy / IPD) · Top 10 diagnoses · Payment-method split (cash / mobile money / insurance) |
| Performance | Average waiting time (registration → doctor) · Patients per doctor · Department revenue ranking |

### Reception
- KPIs: registered today, waiting in queue, seen, average wait time
- Worklist: today's queue with status (Waiting → Triage → With doctor → Lab → Billing → Pharmacy → Done)
- Quick actions: new patient, find patient, new visit

### Triage / Nurse
- KPIs: waiting for triage, emergencies, triaged today
- Worklist: queue sorted by priority (Emergency / Urgent / Normal)

### Doctor
- KPIs: my patients waiting, seen today, lab results ready for review
- Worklist: my queue; *results ready* highlighted
- Alerts: critical/abnormal lab results

### Laboratory
- KPIs: pending requests, samples collected, results pending verification, completed today, average turnaround time
- Worklist: requests by status (Requested → Paid → Sample collected → Result entered → Verified)
- Alerts: urgent/STAT requests, overdue tests

### Pharmacy ⭐
| Section | Metrics |
|---|---|
| Alerts | Out of stock · Below reorder level · Expiring in 30/60/90 days · Expired still in stock · Controlled-drug discrepancies |
| KPIs today | Prescriptions pending · Dispensed today · Sales today (amount) · Low-stock items · Stock value |
| Worklist | Prescription queue (Pending payment → Ready to dispense → Dispensed / Partially dispensed) |
| Trends | Top 10 dispensed drugs · Fast vs slow movers · Sales 7/30 days · Stock-take variance |

### Cashier / Billing
- KPIs: collected today, by payment method, pending bills, insurance claims pending
- Worklist: patients waiting to pay
- End-of-shift summary and reconciliation

---

## 6. Department pain point → UI feature

| Department | Disorganisation today | UI feature that fixes it |
|---|---|---|
| Reception | Duplicate files, long queues, lost records | Duplicate check on registration (name + phone + DOB), global search, live queue board |
| Triage | Emergencies wait behind routine cases | Priority-sorted queue with colour-coded priority badges |
| Doctor | No history, illegible prescriptions, lost lab requests | Patient timeline, e-prescription, e-lab request, results inbox |
| Lab | Lost/delayed results, mixed-up samples, unpaid tests | Status-based worklist, sample IDs/labels, payment gate, abnormal flags |
| Billing | Unbilled services, manual receipts | Auto-charges from orders, printable receipts, shift reconciliation |
| Pharmacy | Stock-outs, expiries, theft, dispensing errors, unpaid drugs | Reorder & expiry alerts, FEFO batch picking, audit log per movement, prescription-linked dispensing, payment gate |
| Management | No visibility | Role dashboards with drill-down, MIS reports |

---

## 7. Design system (draft)

### Colours (Tailwind)
| Token | Value | Use |
|---|---|---|
| `primary` | `cyan-700` #0E7490 | Primary buttons, active nav, links |
| `primary-dark` | `cyan-800` #155E75 | Hover, sidebar accent |
| `primary-soft` | `cyan-50` #ECFEFF | Selected row, active nav background |
| `bg` | `slate-50` #F8FAFC | Page background |
| `surface` | `white` | Cards, tables |
| `border` | `slate-200` | Borders, dividers |
| `text` | `slate-900` | Main text |
| `muted` | `slate-500` | Labels, secondary text |
| `success` | `green-600` | Paid, completed, in stock |
| `warning` | `amber-600` | Pending, low stock, expiring |
| `danger` | `red-600` | Critical, out of stock, expired, allergies |
| `info` | `blue-600` | Informational, scheduled |

Sidebar option: dark (`slate-900`) with teal accents, or white with a `primary-soft` active state. Decide at build time.

### Typography
- Font: **Inter** (or system-ui). There are no serif fonts in the app UI.
- Scale: 12 (labels/badges) · 14 (body, tables) · 16 · 20 (section titles) · 24–30 (KPI numbers, page titles).
- Use tabular numbers for money and counts.

### Core components to build once and reuse
- `KpiCard`: icon, label, value, context line, delta, link
- `StatusBadge`: one place mapping status to colour
- `DataTable`: search, filters, pagination, empty state
- `PatientBanner`
- `Worklist` / queue board
- `AlertList`
- `PageHeader` with breadcrumbs and actions
- `Modal`, `Drawer` (quick view without leaving the list), `Toast`
- Charts: one library (e.g. Recharts), with consistent colours

### Icons
- One line-icon set only (e.g. **Lucide**). No emoji and no 3D clip-art.

---

## 8. Where to look for inspiration

| Source | What to borrow |
|---|---|
| Open-source EMRs (OpenMRS, Bahmni) | Patient-centric navigation, visit/encounter structure, patient banner |
| ERPNext Healthcare / Odoo | Module grouping, list → form → detail pattern, workspace pages per module |
| Large hospital EHRs (Epic, Oracle Health) | Role-based home screens, worklists, in-context patient header |
| Modern SaaS dashboards (Stripe, Linear, Vercel) | Clean KPI cards with deltas, calm neutral UI, keyboard search (Ctrl+K) |
| Dribbble / Behance "hospital dashboard" | Visual styling ideas only. Check them against the principles above, since many are pretty but impractical |

---

## 9. Incremental build plan

| Phase | Scope |
|---|---|
| 0 | App shell: layout, sidebar, top bar, design tokens, core components, auth & roles |
| 1 | Patient registration + search + patient record |
| 2 | Visits, queue & triage |
| 3 | OPD consultation, e-prescription, lab requests |
| 4 | Laboratory worklist & results |
| 5 | Billing / cashier |
| 6 | Pharmacy: dispensing + inventory (batches, expiry, reorder, stock movements) |
| 7 | Dashboards & reports per role |
| 8+ | IPD/beds, insurance claims, procurement, HR, SMS notifications, etc. |

---

## 10. Open questions (decide before building)

- [ ] Currency and payment methods (cash, mobile money, card, insurance providers)?
- [ ] Which insurance schemes, and are claims submitted electronically?
- [ ] Backend choice (e.g. Node/Express, Laravel/PHP since XAMPP is present, or a BaaS)? Which database?
- [ ] Single hospital or multiple branches?
- [ ] Must it work offline / on a local network?
- [ ] Will patients be identified by a national ID number?
- [ ] Do prescriptions require payment before dispensing, or can some patients (inpatients, insured) get credit?
- [ ] Printing needs: receipts, lab reports, prescription labels, patient cards?
- [ ] Sidebar style: dark or light?
