# Resume Builder

A database-backed **resume / CV builder** you run entirely in Docker. Manage
multiple resumes, edit them through a guided multi-step form with a rich-text
editor, duplicate any resume with one click, and export a polished PDF rendered
by headless Chromium.

Originally a Flask + ReportLab app; now a **Node.js + Express + MongoDB**
application that renders PDFs with **Puppeteer**.

---

## ✨ Features

- **Multi-resume manager** — a listing page of every saved resume (stored in
  MongoDB) with **New / Edit / Copy / Download / Delete** actions.
- **Copy a resume** — duplicate any resume in one click; the copy opens straight
  in the editor as `Copy of <name>`.
- **Guided stepper editor** — the form is split into steps: Personal → Keywords →
  Summary → Experience → Projects → Skills → Education → Certifications →
  Preferences, with **Save** and **Save & Generate PDF**.
- **Rich-text editing** — Quill for summaries/bullets, SortableJS for drag-to-reorder.
- **Professional PDF export** — the `in_modern` template (dark header, two-column
  layout with a full-height sidebar), with auto-bolded tech keywords, clickable
  project links, and automatic page breaks.
- **Seeded default resume** — a locked sample resume is created on first boot so
  the app is never empty.
- **Zero host dependencies** — everything (Node, Chromium, MongoDB) runs in Docker.

---

## 🧱 Tech stack

| Concern | Choice |
|---|---|
| Web server | Express 4 |
| Views | EJS (server-rendered) |
| Database | MongoDB 8.0 |
| PDF rendering | Puppeteer-core → Debian Chromium |
| Rich text / sorting | Quill · SortableJS |
| Runtime | Node 22 LTS, fully Dockerized |

Pinned versions:

- **Node 22 LTS** (`node:22-bookworm`) — see [.nvmrc](.nvmrc)
- **express** `^4.21.2`
- **mongodb** (driver) `^6.12.0`
- **puppeteer-core** `^23.11.1` (uses the Debian-provided Chromium)
- **MongoDB server** `mongo:8.0`

---

## ✅ Requirements

You only need **two** things on the host — everything else runs inside containers:

| Requirement | Why | Notes |
|---|---|---|
| **Docker Desktop** (or Docker Engine + Compose v2) | runs the app, Chromium, and MongoDB | Windows/macOS: Docker Desktop. Linux: Docker Engine + `docker compose`. |
| **Git** | to clone the repository | Optional if you download the code as a ZIP. |

Recommended: **~2 GB free disk** for the first image build, and ports **5050**
free on the host.

> **Node.js is _not_ required on the host** — it ships inside the container. You
> only need Node locally if you want to run the app *without* Docker.

---

## 🚀 Set up on a brand-new machine (from zero to running)

### 1. Install Docker

- **Windows / macOS** — install **Docker Desktop** from
  <https://www.docker.com/products/docker-desktop/> and launch it (wait for the
  whale icon to say "running").
- **Linux** — install Docker Engine + the Compose plugin per
  <https://docs.docker.com/engine/install/>.

Verify:

```bash
docker --version
docker compose version
```

### 2. Install Git and clone the project

```bash
git clone https://github.com/samirajmeri96/resume-builder.git
cd resume-builder
```

### 3. First run — build the image once

The very first time on a new machine there is no image yet, so build it once:

```bash
docker compose up --build -d
```

This creates **two** containers — `resume-builder` (Node app) and
`resume-builder-mongo` (MongoDB 8.0) — and installs Chromium into the app image
via apt. The first build takes a few minutes; later runs are instant.

It also creates a **`./db`** folder in the project on first boot — that is
MongoDB's data directory, bind-mounted into the Mongo container. It is
git-ignored; don't commit it.

### 4. Verify it's up

```bash
docker compose ps                 # both services should be "running"
curl http://localhost:5050/health # -> {"ok":true}
```

If the app container is restarting, read the logs: `docker compose logs -f app`.

### 5. Open the app

Visit **<http://localhost:5050>**. On first boot the app connects to Mongo and
seeds a locked default resume, so you can Edit / Copy / Download immediately.

### 6. Everyday use — start without rebuilding

After the image exists, **always start it without a rebuild** (faster, and it
doesn't consume extra disk):

```bash
docker compose up --no-build -d
```

Rebuild only when `package.json` or the `Dockerfile` changes:

```bash
docker compose up --build -d
```

Stop it with:

```bash
docker compose down   # your resumes survive — data lives in ./db, not a volume
```

---

## ⚙️ Configuration

Environment variables (set in [docker-compose.yml](docker-compose.yml)):

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `5050` | Port the app listens on inside the container |
| `MONGO_URL` | `mongodb://mongo:27017` | MongoDB connection string |
| `MONGO_DB` | `resume_builder` | Database name |

- **Change the published port** — edit the `ports:` mapping in
  `docker-compose.yml` (e.g. `"8080:5050"`) to serve on `http://localhost:8080`.
- **Data persistence** — MongoDB data is bind-mounted to **`./db`** in the
  project folder, so your resumes survive `docker compose down` and restarts.
  Delete the `./db` folder to reset all data.

### Live code edits (no rebuilds)

The app source is bind-mounted into the container (`./src`, `./public`,
`./views`, `./server.js`), so:

- **Front-end edits** (`.ejs`, `.css`, client `.js`) — just refresh the browser.
- **Server-side edits** (routes/controllers/models) — reload Node with:

  ```bash
  docker compose restart app
  ```

You never need `--build` again unless you change dependencies in
`package.json` or the `Dockerfile`.

---

## 🗂️ Project structure

Layered MVC with **EJS** server-rendered views:

```
server.js                     entry point (connect Mongo → seed → start app)
src/
  app.js                      Express app: EJS engine, middleware, routes
  config/
    db.js                     MongoDB connection (with retry) + collection accessors
    defaultResume.js          the seeded sample resume
  models/resume.model.js      data-access layer (only place that touches Mongo)
  controllers/
    resume.controller.js      REST CRUD + copy
    pdf.controller.js         PDF from a stored record / from posted form data
    page.controller.js        renders the EJS pages
  routes/
    api.routes.js             JSON REST API  (mounted at /api)
    pages.routes.js           server-rendered pages (mounted at /)
  services/
    pdf.service.js            shared Puppeteer browser + renderPdf()
    resumeTemplate.js         in_modern PDF HTML generator
    sanitize.js               rich-text (HTML) sanitisation
views/                        list.ejs, editor.ejs, partials/*
public/
  css/styles.css              styles
  js/{app,list,editor}.js     client scripts
```

---

## 🔌 Endpoints

**Pages**

| Method | Path | Purpose |
|---|---|---|
| GET | `/` | listing of all resumes (**My Resumes**) |
| GET | `/resumes/new` | blank stepper editor |
| GET | `/resumes/:id/edit` | stepper editor pre-loaded with a resume |

**JSON API** (mounted at `/api`)

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/resumes` | list resumes (name, role, updatedAt) |
| POST | `/api/resumes` | create a resume |
| POST | `/api/resumes/:id/copy` | duplicate a resume → returns the new copy |
| GET | `/api/resumes/:id` | fetch one full resume |
| PUT | `/api/resumes/:id` | update a resume |
| DELETE | `/api/resumes/:id` | delete a resume (the seeded default is protected) |
| GET | `/api/resumes/:id/pdf` | generate + download PDF from the stored record |

**Standalone**

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | `{ "ok": true }` health check |
| POST | `/generate` | generate + download PDF from posted form data |

---

## 🧯 Troubleshooting

| Symptom | Fix |
|---|---|
| `http://localhost:5050` won't load | Check `docker compose ps`; view logs with `docker compose logs -f app`. |
| A code change isn't showing | Front-end: hard-refresh (Ctrl/Cmd+F5). Server-side: `docker compose restart app`. |
| PDF generation fails / blank | The app image needs Chromium; if you edited the Dockerfile, rebuild once with `docker compose up --build`. |
| Port 5050 already in use | Change the host port in `docker-compose.yml` (e.g. `"8080:5050"`). |
| Reset all resumes | Stop the app and delete the `./db` folder, then start again (the default reseeds). |

---

## 🧑‍💻 Running without Docker (optional)

Docker is the supported path. If you prefer to run the app directly, you must
supply the three things the image normally provides: **Node 22+**, a **Chromium
binary**, and a **running MongoDB**.

```bash
npm install
```

There is no `.env` loader — the app reads `process.env` directly, so export the
variables in your shell before `npm start`:

| Variable | Needed? | Example |
|---|---|---|
| `MONGO_URL` | defaults to `mongodb://mongo:27017`, which only resolves inside Compose — **set it** | `mongodb://localhost:27017` |
| `MONGO_DB` | optional | `resume_builder` |
| `PUPPETEER_EXECUTABLE_PATH` | **required** — `puppeteer-core` bundles no browser | see below |
| `PORT` | optional (default `5050`) | `5050` |

```bash
# macOS/Linux
export MONGO_URL=mongodb://localhost:27017
export PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium   # or the Chrome.app binary
npm start
```

```powershell
# Windows PowerShell
$env:MONGO_URL = "mongodb://localhost:27017"
$env:PUPPETEER_EXECUTABLE_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"
npm start
```

`npm run dev` is the same as `npm start` — there is no watcher, so restart the
process after server-side edits.
