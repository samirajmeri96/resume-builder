/*
 * editor.js — stepper editor.
 *
 * Rich-text (Quill) editors for Summary, per-job Responsibilities (a single
 * field), and per-project Description. Experience cards are drag-sortable
 * (SortableJS). Data is hydrated from the server-injected record and saved via
 * the REST API.
 */
(function () {
  const R = window.__RESUME__ || {};
  let editingId = window.__ID__ || null;

  let kws    = Array.isArray(R.keywords) ? R.keywords.slice() : [];
  let jobs   = Array.isArray(R.jobs)     ? R.jobs.map(normalizeJob) : [];
  let projs  = Array.isArray(R.projects) ? R.projects.slice() : [];
  let skills = Array.isArray(R.skills)   ? R.skills.slice()   : [];
  let prefs  = Array.isArray(R.prefs)    ? R.prefs.slice()    : [];
  let summaryHtml = R.summary || "";
  let currentStep = 0;
  let summaryQuill = null;
  let jobsSortable = null;

  const STEPS = [
    { id: "personal",       label: "Personal Info" },
    { id: "keywords",       label: "Keywords Bar" },
    { id: "summary",        label: "Professional Summary" },
    { id: "experience",     label: "Work Experience" },
    { id: "projects",       label: "Projects" },
    { id: "skills",         label: "Technical Skills" },
    { id: "education",      label: "Education" },
    { id: "certifications", label: "Certifications" },
    { id: "preferences",    label: "Work Preferences" },
  ];

  // scalar model key -> input id  (summary is a Quill editor, not here)
  const DOM_ID = {
    name: "p-name", role: "p-role", email: "p-email", phone: "p-phone",
    linkedin: "p-linkedin", location: "p-location",
    edu_deg: "edu-deg", edu_loc: "edu-loc", edu_gpa: "edu-gpa",
    cert_name: "cert-name", cert_org: "cert-org", cert_date: "cert-date",
  };

  const TOOLBAR = [["bold", "italic", "underline"], [{ list: "bullet" }, { list: "ordered" }], ["link"], ["clean"]];

  // ── Quill helpers ──────────────────────────────────────────────
  function makeQuill(el, html, placeholder, onChange) {
    const q = new Quill(el, { theme: "snow", placeholder: placeholder || "", modules: { toolbar: TOOLBAR } });
    if (html && html.trim()) q.clipboard.dangerouslyPasteHTML(html);
    q.on("text-change", () => onChange(quillHtml(q)));
    return q;
  }
  function quillHtml(q) {
    const h = q.root.innerHTML.trim();
    return h === "<p><br></p>" ? "" : h;
  }

  // Convert a legacy job (bullets array) into the single-field shape.
  function normalizeJob(j) {
    const job = Object.assign({}, j);
    if (typeof job.bulletsHtml !== "string") {
      job.bulletsHtml = Array.isArray(job.bullets) && job.bullets.length
        ? "<ul>" + job.bullets.map((b) => "<li>" + esc(b) + "</li>").join("") + "</ul>"
        : "";
    }
    delete job.bullets;
    return job;
  }

  // ── Hydrate / collect ──────────────────────────────────────────
  function hydrate() {
    Object.keys(DOM_ID).forEach((k) => {
      const el = document.getElementById(DOM_ID[k]);
      if (el) el.value = R[k] || "";
    });
    summaryQuill = makeQuill(document.getElementById("q-summary"), summaryHtml,
      "Write a 3–4 line professional summary…", (v) => { summaryHtml = v; });
    renderAll();
  }
  function collect() {
    const o = { keywords: kws, jobs, projects: projs, skills, prefs, summary: summaryHtml, template: "in_modern" };
    Object.keys(DOM_ID).forEach((k) => { o[k] = document.getElementById(DOM_ID[k]).value; });
    return o;
  }

  // ── Stepper ────────────────────────────────────────────────────
  function renderStepper() {
    document.getElementById("stepper").innerHTML =
      '<div class="nav-lbl">Sections</div>' +
      STEPS.map((s, i) =>
        `<div class="nav-item ${i === currentStep ? "active" : ""} ${i < currentStep ? "done" : ""}" data-step="${i}">
          <div class="step-num">${i < currentStep ? "✓" : (i + 1)}</div>${s.label}</div>`
      ).join("");
    document.querySelectorAll("#stepper .nav-item").forEach((el) =>
      el.addEventListener("click", () => gotoStep(+el.dataset.step)));
  }
  function gotoStep(i) {
    currentStep = Math.max(0, Math.min(STEPS.length - 1, i));
    document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
    document.getElementById("panel-" + STEPS[currentStep].id).classList.add("active");
    renderStepper();
    document.getElementById("btn-back").disabled = currentStep === 0;
    document.getElementById("btn-next").disabled = currentStep === STEPS.length - 1;
    document.getElementById("step-count").textContent = `Step ${currentStep + 1} of ${STEPS.length}`;
    window.scrollTo(0, 0);
  }

  // ── Save / Generate ────────────────────────────────────────────
  async function saveResume() {
    const payload = collect();
    status("Saving…", "wait");
    try {
      const url = editingId ? "/api/resumes/" + editingId : "/api/resumes";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e.error || "Save failed"); }
      const doc = await res.json();
      if (!editingId && doc._id) {
        editingId = doc._id;
        document.getElementById("topbar-context").textContent = "Editing Resume";
        history.replaceState({}, "", "/resumes/" + doc._id + "/edit");
      }
      status("✓ Saved to database", "ok", 3000);
      return true;
    } catch (err) {
      if (String(err.message).includes("Failed to fetch")) status("⚠ Server not reachable — is the container running?", "err", 6000);
      else status("Error: " + err.message, "err", 5000);
      return false;
    }
  }
  async function generatePdf(data) {
    status("Generating your PDF…", "wait");
    try {
      const res = await fetch("/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e.error || "Server error"); }
      downloadBlob(await res.blob(), fileNameFor(data.name));
      status("✓ PDF downloaded", "ok", 4000);
    } catch (err) {
      status("Error: " + err.message, "err", 5000);
    }
  }
  async function saveAndGenerate() { if (await saveResume()) await generatePdf(collect()); }

  // ── Section renderers ──────────────────────────────────────────
  function renderAll() { renderKws(); renderJobs(); renderProjs(); renderSkills(); renderPrefs(); }

  function renderKws() {
    document.getElementById("kwg").innerHTML = kws.map((k, i) =>
      `<div class="kw" data-i="${i}">${esc(k)} <span style="color:#666;font-size:13px">×</span></div>`).join("");
    document.querySelectorAll("#kwg .kw").forEach((el) =>
      el.addEventListener("click", () => { kws.splice(+el.dataset.i, 1); renderKws(); }));
  }
  function addKw() {
    const i = document.getElementById("kwi"), v = i.value.trim();
    if (v && !kws.includes(v)) { kws.push(v); renderKws(); }
    i.value = "";
  }

  function renderJobs() {
    document.getElementById("jobs").innerHTML = jobs.map((j, i) => `
      <div class="card job-card">
        <div class="ch">
          <div class="ct"><span class="drag-handle" title="Drag to reorder">⠿</span> ${esc(j.title) || "Role"}<span class="badge">${esc(j.dates)}</span></div>
          <button class="btn btn-red" data-act="job-rem" data-i="${i}">Remove</button>
        </div>
        <div class="fr">
          <div class="fg"><label>Job Title</label><input value="${esc(j.title)}" data-f="jobs" data-i="${i}" data-k="title"/></div>
          <div class="fg"><label>Dates</label><input value="${esc(j.dates)}" data-f="jobs" data-i="${i}" data-k="dates"/></div>
        </div>
        <div class="fg"><label>Company &amp; Location</label><input value="${esc(j.company)}" data-f="jobs" data-i="${i}" data-k="company"/></div>
        <div class="fg"><label>Responsibilities</label><div class="q-editor" data-job-quill="${i}"></div></div>
      </div>`).join("");
    document.querySelectorAll("#jobs [data-job-quill]").forEach((el) => {
      const i = +el.dataset.jobQuill;
      makeQuill(el, jobs[i].bulletsHtml, "List your responsibilities as bullet points…", (v) => { jobs[i].bulletsHtml = v; });
    });
    initJobsSortable();
  }
  function addJob() {
    jobs.push({ title: "New Role", company: "Company — City", dates: "Month YYYY – Present", bulletsHtml: "" });
    renderJobs();
  }
  // Drag-to-reorder experience cards (handle avoids fighting the inputs/editor).
  function initJobsSortable() {
    if (jobsSortable) return;
    jobsSortable = Sortable.create(document.getElementById("jobs"), {
      handle: ".drag-handle",
      animation: 150,
      ghostClass: "sortable-ghost",
      onEnd: (e) => {
        if (e.oldIndex === e.newIndex) return;
        const [moved] = jobs.splice(e.oldIndex, 1);
        jobs.splice(e.newIndex, 0, moved);
        setTimeout(renderJobs, 0); // re-render off the drag tick to resync indices
      },
    });
  }

  function renderProjs() {
    document.getElementById("projs").innerHTML = projs.map((p, i) => `
      <div class="card">
        <div class="ch"><div class="ct">${esc(p.name) || "Project"}</div>
          <div class="crow">
            <button class="bmove" data-act="proj-up" data-i="${i}" ${i === 0 ? "disabled" : ""} title="Move up">↑</button>
            <button class="bmove" data-act="proj-down" data-i="${i}" ${i === projs.length - 1 ? "disabled" : ""} title="Move down">↓</button>
            <button class="btn btn-red" data-act="proj-rem" data-i="${i}">Remove</button>
          </div></div>
        <div class="fr">
          <div class="fg"><label>Project Name</label><input value="${esc(p.name)}" data-f="projs" data-i="${i}" data-k="name"/></div>
          <div class="fg"><label>URL <span style="color:var(--muted);font-weight:400">(optional — no link shown if empty)</span></label><input value="${esc(p.url)}" placeholder="https://example.com" data-f="projs" data-i="${i}" data-k="url"/></div>
        </div>
        <div class="fr">
          <div class="fg"><label>Link Label <span style="color:var(--muted);font-weight:400">(name or year)</span></label><input value="${esc(p.label)}" placeholder="e.g. stilch.com or 2022" data-f="projs" data-i="${i}" data-k="label"/></div>
          <div class="fg"><label>Tech Stack</label><input value="${esc(p.stack)}" data-f="projs" data-i="${i}" data-k="stack"/></div>
        </div>
        <div class="fg"><label>Description</label><div class="q-editor" data-proj-quill="${i}"></div></div>
      </div>`).join("");
    document.querySelectorAll("#projs [data-proj-quill]").forEach((el) => {
      const i = +el.dataset.projQuill;
      makeQuill(el, projs[i].desc, "Describe the project…", (v) => { projs[i].desc = v; });
    });
  }
  function addProj() {
    projs.push({ name: "New Project", url: "", label: "", stack: "Laravel · MySQL", desc: "" });
    renderProjs();
  }
  function moveProj(i, dir) {
    const j = i + dir;
    if (j < 0 || j >= projs.length) return;
    [projs[i], projs[j]] = [projs[j], projs[i]];
    renderProjs();
  }

  function renderSkills() {
    document.getElementById("skillsc").innerHTML = skills.map((s, i) => `
      <div class="sg">
        <input value="${esc(s.label)}" placeholder="Category" data-f="skills" data-i="${i}" data-k="label"/>
        <input value="${esc(s.value)}" placeholder="Skill1, Skill2" data-f="skills" data-i="${i}" data-k="value"/>
        <button class="brem" style="margin-top:0" data-act="skill-rem" data-i="${i}">×</button>
      </div>`).join("");
  }
  function addSkill() { skills.push({ label: "New Category", value: "Skill 1, Skill 2" }); renderSkills(); }

  function renderPrefs() {
    document.getElementById("prefsc").innerHTML = prefs.map((p, i) => `
      <div class="bi" style="margin-bottom:8px">
        <input value="${esc(p)}" data-f="prefs" data-i="${i}"/>
        <button class="brem" style="margin-top:0" data-act="pref-rem" data-i="${i}">×</button>
      </div>`).join("");
  }
  function addPref() { prefs.push("New preference"); renderPrefs(); }

  // ── Event delegation ───────────────────────────────────────────
  document.querySelector(".main").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const i = +btn.dataset.i;
    switch (btn.dataset.act) {
      case "job-rem":   jobs.splice(i, 1); renderJobs(); break;
      case "proj-rem":  projs.splice(i, 1); renderProjs(); break;
      case "proj-up":   moveProj(i, -1); break;
      case "proj-down": moveProj(i, 1); break;
      case "skill-rem": skills.splice(i, 1); renderSkills(); break;
      case "pref-rem":  prefs.splice(i, 1); renderPrefs(); break;
    }
  });
  document.querySelector(".main").addEventListener("change", (e) => {
    const el = e.target.closest("[data-f]");
    if (!el) return;
    const f = el.dataset.f, i = +el.dataset.i, k = el.dataset.k;
    if (f === "jobs") jobs[i][k] = el.value;
    else if (f === "projs") projs[i][k] = el.value;
    else if (f === "skills") skills[i][k] = el.value;
    else if (f === "prefs") prefs[i] = el.value;
  });

  // ── Wire static buttons ────────────────────────────────────────
  document.getElementById("btn-back").addEventListener("click", () => gotoStep(currentStep - 1));
  document.getElementById("btn-next").addEventListener("click", () => gotoStep(currentStep + 1));
  document.getElementById("btn-save").addEventListener("click", saveResume);
  document.getElementById("btn-savegen").addEventListener("click", saveAndGenerate);
  document.getElementById("job-add").addEventListener("click", addJob);
  document.getElementById("proj-add").addEventListener("click", addProj);
  document.getElementById("skill-add").addEventListener("click", addSkill);
  document.getElementById("pref-add").addEventListener("click", addPref);
  document.getElementById("kw-add").addEventListener("click", addKw);
  document.getElementById("kwi").addEventListener("keydown", (e) => { if (e.key === "Enter") addKw(); });

  // ── Init ───────────────────────────────────────────────────────
  hydrate();
  gotoStep(0);
})();
