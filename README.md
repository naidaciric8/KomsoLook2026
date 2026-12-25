# Komšolook – Your street. Your voice.

A community platform where neighbours **report local issues**, **support each other's reports** and **start online petitions**, so the most urgent problems get prioritised and sent to local authorities.

> CS412 Web Application Development – final project  
> Social responsibility topic: **community support / local infrastructure & safety**

---

## 1. The problem

Potholes, broken street lights, overflowing bins and dangerous crossings are usually reported in Facebook groups or not at all. Single complaints get lost, the same problem is reported ten times, and the municipality has no idea which problem affects the most people.

### What people told us

We ran an anonymous online survey with 10 questions and received **72 responses**. The clearest result: in **35 of 72
answers** the person never reported a problem, and of the 37 who did, only **17** say it was solved.

| Question | Result |
| --- | --- |
| Notice problems at least a few times a month | 62 (86%) |
| Never reported a problem | 35 (49%) |
| – did not know whom to contact | 19 |
| – thought it would not help | 16 |
| Reported a problem and it was solved | 17 of 37 |
| How hard is it to report? (5 = very hard) | 3.4 |
| Satisfied with how fast problems are solved? (5 = fully) | 2.4 |
| Would definitely or probably use an app like this | 48 (67%) |

**Biggest problems** (several answers possible): roads 37, waste 31, water and sewage 24, street lights 23,
unsafe crossings 16, stray dogs 14, parks and playgrounds 11.

**What would motivate them, and what we built:**

| People want | Votes (of 72) | In Komšolook |
| --- | --- | --- |
| Quick report with a photo and location | 34 | 4-step form with a map |
| To see the status of their report | 30 | Status and timeline on every report |
| Anonymous reports | 27 | No account, the name is optional |
| Automatic delivery to the right service | 26 | E-mail to the authority at 15 supports |
| Support from neighbours | 14 | "Me too" button |

*We shared the link in our own groups. 39 of the 72 responses came within seven minutes and were filled in for about
10 seconds each, so the survey shows a trend and does not represent the whole country.*

## 2. Our solution

| Feature | What it does |
| --- | --- |
| **Report an issue** | 4-step form: category, description & severity, location, optional photo |
| **"Me too" support** | One click per neighbour. Every support raises the priority score |
| **Priority board** | All open issues ranked by a transparent score (see formula below) |
| **Automatic escalation** | At **15 supports** an issue is automatically *sent* to the responsible authority |
| **Petitions** | Start a petition (optionally linked to an issue), collect signatures, delivered at the goal |
| **Comments & timeline** | Neighbours add updates, every status change is shown on a timeline |
| **Authority view** | Officials log in with a password, see all reports in one table and change their status |
| **Map** | Every report is a dot on a live map; the exact spot is picked on the map when reporting |
| **Similar reports** | The form warns if an unresolved report of the same category exists within 300 m |
| **Search & filters** | Filter by category, city (all of Bosnia and Herzegovina), status; sort by priority, newest, most supported |
| **Responsive** | Works on phones, tablets and desktops |
| **Installable (PWA)** | Can be added to the home screen and opens even without internet |
| **Accessible** | Labels for screen readers, and the spot on the map can be picked with the keyboard |
| **Bosnian / English** | Language switch in the header, remembered in `localStorage` |
| **Dark / light theme** | Theme switch in the header; first visit follows the operating system setting |

### Priority formula

```text
score = severity × 10 + supports × 3 + days open (max 30) + petition signatures ÷ 10
severity: low = 1, medium = 2, high = 3, critical = 4
Critical ≥ 100 · High ≥ 70 · Medium ≥ 40 · Low < 40     (resolved issues = 0)
```

### Screenshots

| Home page | Who are you? |
| --- | --- |
| ![Home page with a live map](docs/screenshots/home.jpg) | ![Choice between citizen and official](docs/screenshots/welcome.jpg) |

| Picking the spot on the map | Priority board |
| --- | --- |
| ![Report form with a marked spot](docs/screenshots/report-map.jpg) | ![Reports ranked by score](docs/screenshots/priority-board.jpg) |

**Official view** – all reports in one table, the most urgent first:

![Official view with statuses and filters](docs/screenshots/official-view.jpg)

---

## 3. Tech stack (everything we covered in class)

| Part | Technology |
| --- | --- |
| Frontend | **React 19 + TypeScript**, built with **Vite** |
| Routing, data loading & forms | **React Router** (`createBrowserRouter`, `loader`, `action`, `<Form>`, `useFetcher`) |
| State & effects | React Hooks: `useState`, `useEffect`, `useRef`, `useContext` + custom hooks |
| Language & theme | **React Context** (`i18n/SettingsContext.tsx`) + CSS variables with `[data-theme='dark']` |
| Styling | Plain **CSS** with CSS variables, Flexbox, Grid, media queries |
| Backend | **Node.js + Express** REST API |
| Database | **SQLite** (built into Node.js – `node:sqlite`), plain SQL queries |
| Map | **Leaflet** (`react-leaflet`) + free **OpenStreetMap** tiles, no API key needed |
| E-mail | **Nodemailer** + Gmail (optional, settings in `server/.env`) |

---

## 4. How to run it

Requirements: **Node.js 22.13 or newer** (`node -v` to check). Download from https://nodejs.org (LTS).

```bash
# 1. install everything (root, server and client) – only the first time
npm run setup

# 2. start backend + frontend together
npm run dev
```

Open **http://localhost:5173**

- API runs on http://localhost:4000 (Vite forwards every `/api` request to it).
- The database file is created automatically in `server/data/komsolook.db` and filled with demo data.
- `npm run reset-db` (or the *Reset demo data* button in the footer, visible only to officials) puts the demo data back – do it before presenting.

---

## 4b. E-mail to the authority (optional)

When a report reaches 15 supports (or an official sets it to "sent"), the server sends an **urgent e-mail** (marked as important) with the title, description, location, category, number of supports and a link to the report. The e-mail is in the language chosen in the app (English or Bosnian). Code: `server/src/mailer.js`, called from `toggleSupport()` and `updateIssueStatus()` in `server/src/repository.js`.

To turn it on:

1. Create a Gmail address for the demo, turn on 2-Step Verification and create an **App password**.
2. Copy `server/.env.example` to `server/.env` and fill in `MAIL_USER`, `MAIL_APP_PASSWORD` and `MAIL_TO`.
3. Restart `npm run dev`.

Without `server/.env` the app works normally and just skips the e-mail. `.env` is in `.gitignore`, so the password never goes to GitHub.

## 4c. Citizens and officials

The first screen asks **"Who are you?"**:

- **Citizen** – enters right away, no account. Reports can even be anonymous (leave the name empty).
- **Official** – types the official password (`OFFICIAL_PASSWORD` in `server/.env`). The server checks it and returns a random token (`server/src/auth.js`). The token is saved in `localStorage` and sent as `Authorization: Bearer <token>`. Only requests with a valid token may change a status (`PATCH /api/issues/:id/status` uses the `requireOfficial` middleware).
- Officials see everything a citizen sees **plus** the **Official view** (`/official`): all reports in a table, the most urgent first, with filters and a status select.

## 4d. The map

- **`/map`** shows every report as a dot. The colour shows its status and the page refreshes every 10 seconds. The home page has a small preview and each report page shows its own spot.
- **Picking the spot:** in the report form the neighbour clicks on the map or presses *Use my location* (`components/LocationPicker.tsx`). The coordinates travel in hidden form fields.
- **Validation:** the server accepts only spots inside Bosnia and Herzegovina (`server/src/validation.js`).
- **Similar reports:** `client/src/utils/similar.ts` looks for unresolved reports of the same category within 300 m and the form suggests supporting them instead of creating a duplicate.
- **Older reports** without a spot have `lat` and `lng` set to `NULL`. They work normally, only without a map.

## 4e. Phones, accessibility and privacy

- **Install:** `client/public/manifest.webmanifest` and the icons let people add the app to their home screen.
- **Offline:** the service worker (`client/public/sw.js`) keeps the app files, so the app opens without internet. Reports are not cached, because old data would be misleading. The user sees a clear message instead. It runs only in the production build (`npm run build`), not in `npm run dev`.
- **Accessibility:** buttons and errors are readable by screen readers. On the map, the arrows move it and Enter picks the centre.
- **Errors:** messages for 400, 429 and no connection are shown in the selected language.
- **Privacy:** citizens need no account or e-mail, and reports can be anonymous. The browser keeps a random neighbour id (and the name, if you type one), so one person can support a report once.

## 5. Project structure

```text
KomsoLook2026/
├── package.json            ← "npm run dev" starts both apps
├── server/                 ← BACKEND (Express + SQLite)
│   ├── test/               ← automated tests (npm test)
│   └── src/
│       ├── index.js        ← creates the Express app, middleware, starts the server
│       ├── db.js           ← SQLite connection + CREATE TABLE statements
│       ├── repository.js   ← ALL SQL queries + business rules (escalation, petition goal)
│       ├── priority.js     ← priority score formula
│       ├── rateLimit.js    ← limits for support and sign requests
│       ├── validation.js   ← server-side validation of incoming data
│       ├── constants.js    ← categories, support threshold
│       ├── authorities.js  ← real local companies (the only list)
│       ├── mailer.js       ← urgent e-mail to the authority
│       ├── mailTexts.js    ← texts of the e-mail (en + bs)
│       ├── auth.js         ← official login (token)
│       ├── seed.js         ← demo data
│       └── routes/
│           ├── issues.js   ← /api/issues endpoints
│           ├── petitions.js ← /api/petitions endpoints
│           └── auth.js     ← /api/auth (official login)
└── client/                 ← FRONTEND (React + TypeScript)
    └── src/
        ├── main.tsx        ← renders <RouterProvider>
        ├── router.tsx      ← every route with its loader / action
        ├── loaders/        ← loads data and handles forms for each page
        ├── types.ts        ← TypeScript interfaces (Issue, Petition, …)
        ├── data/
        │   ├── api.ts      ← the ONLY place that calls fetch()
        │   ├── neighbor.ts ← anonymous neighbour id in localStorage
        │   ├── session.ts  ← citizen / official role in localStorage
        │   ├── locations.ts ← BiH cities by region
        │   └── constants.ts ← categories, colours, labels
        ├── i18n/           ← translations (en + bs), SettingsContext (language + theme), useSettings hook
        ├── hooks/          ← useCountUp, useDocumentTitle, useFormat
        ├── utils/          ← priority level, dates, image resize
        ├── components/     ← Navbar, IssueCard, SupportButton, PetitionCard, …
        ├── pages/          ← Home, Issues, IssueDetail, ReportIssue, PriorityBoard, Petitions, …
        └── styles/index.css
```

### How a request flows (good to explain in the presentation)

1. User opens `/issues/issue-1` → React Router runs that route's **`loader`**.
2. The loader calls `getIssue()` in `data/api.ts` → `fetch('/api/issues/issue-1')`.
3. Express route `GET /api/issues/:id` → `findIssueById()` in `repository.js` → SQL `SELECT`.
4. JSON goes back, the page reads it with `useLoaderData()` and renders.
5. Pressing **Me too** submits a `useFetcher` form → route **`action`** → `POST /api/issues/:id/support` → SQL `INSERT` (or `DELETE`) inside a **transaction**, and if supports ≥ 15 → `UPDATE issues SET status = 'sent'`.
6. React Router then re-runs the loaders, so the page updates automatically.

---

## 6. REST API

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/issues` | All issues, newest first (`?sort=priority` returns the most urgent first) |
| GET | `/api/issues/:id` | One issue (with supporters, comments, history) |
| POST | `/api/issues` | Report a new issue |
| POST | `/api/issues/:id/support` | Toggle "Me too" |
| POST | `/api/issues/:id/comments` | Add a comment |
| PATCH | `/api/issues/:id/status` | Change status (**officials only**, needs the token) |
| POST | `/api/auth/official` | Official login: `{ password }` → `{ token }` |
| GET | `/api/auth/check` | Is the official's token still valid? |
| POST | `/api/auth/logout` | Official logout |
| GET | `/api/petitions` | All petitions |
| GET | `/api/petitions/:id` | One petition |
| POST | `/api/petitions` | Start a petition |
| POST | `/api/petitions/:id/sign` | Sign a petition |
| GET | `/api/stats` | Numbers for the home page |
| POST | `/api/reset` | Reset demo data (**officials only**, needs the token) |

Every issue also contains `priorityScore`, calculated in `server/src/priority.js`.

### Errors

- `400` – invalid data (`{ errors: { field: message } }`) or broken JSON
- `401` – wrong password, or the official's token is missing or no longer valid
- `404` – the issue, petition or route does not exist
- `429` – too many clicks from one address

## 6b. Security and tests

- **Validation:** every form is checked again on the server (`server/src/validation.js`). SQL queries use `?` parameters, so user input is never part of the SQL text.
- **Officials only:** changing a status and resetting the demo data go through the `requireOfficial` middleware.
- **Rate limit:** at most 30 "Me too" clicks and 10 petition signatures per minute from one address (`server/src/rateLimit.js`).
- **Passwords:** they live only in `server/.env`, which is never committed.

```bash
npm test
```

This runs 12 tests with Node's built-in test runner: validation, the priority formula, sending a report at 15 supports, signing a petition once, reset protection and the rate limit. They use an in-memory database, so real data is never touched.

## 7. Database (ER model)

```text
issues (id PK, title, description, category, severity, neighborhood, address, lat, lng, photo, author, status, created_at)
  ├── supports       (issue_id FK, neighbor_id, created_at)        PK = (issue_id, neighbor_id)
  ├── comments       (id PK, issue_id FK, author, text, created_at)
  └── status_history (id PK AUTOINCREMENT, issue_id FK, status, note, date)

petitions (id PK, title, description, goal, author, issue_id FK NULL, status, created_at)
  └── signatures     (petition_id FK, neighbor_id, name, date)      PK = (petition_id, neighbor_id)
```

- **1:N** relationships: an issue has many supports, comments and history rows; a petition has many signatures.
- **Composite primary keys** guarantee that one neighbour can support an issue / sign a petition only **once**.
- `CHECK` constraints keep `severity` and `status` valid; `ON DELETE CASCADE` removes child rows.
- `lat` and `lng` are `REAL` and may be `NULL`. `db.js` adds them automatically to databases created before the map.

## 8. Possible future improvements

Real user accounts for every citizen, image storage on a file server instead of the database.