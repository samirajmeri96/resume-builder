/*
 * services/resumeTemplate.js — HTML/CSS generator for the IN_MODERN resume PDF.
 *
 * This produces the print document that Chromium rasterises to PDF. It is NOT
 * a UI template (those live in /views as EJS) — it is a specialised, programmatic
 * A4 layout, so it stays as string generation rather than a view template.
 * Keyword auto-bolding and clickable project links are preserved.
 */

// ── BOLD KEYWORDS ─────────────────────────────────────────────────
const BOLD_KW = [
  "PHP", "Laravel", "CakePHP", "CodeIgniter", "WordPress", "Node.js", "Express.js",
  "React.js", "JavaScript", "jQuery", "HTML5", "CSS3", "Bootstrap", "MySQL", "SQLite",
  "REST API", "RESTful API", "RESTful APIs", "AJAX", "JSON", "Git", "GitLab", "MVC",
  "OOP", "TDD", "Agile", "Scrum", "QA", "6+", "65,000+", "8+", "4-6", "15+"
];

const { cleanRich, isHtml } = require("./sanitize");

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const BOLD_RE = new RegExp(
  "(" + BOLD_KW.slice().sort((a, b) => b.length - a.length).map(escapeRe).join("|") + ")",
  "g"
);

function boldKW(text) {
  return esc(text || "").replace(BOLD_RE, "<strong>$1</strong>");
}

// Rich-text fields may hold Quill HTML or legacy plain text:
//   HTML  → render as-is (sanitised).
//   plain → escape + auto-bold tech keywords (original behaviour).
function renderRich(text) {
  const s = String(text == null ? "" : text);
  return isHtml(s) ? cleanRich(s) : boldKW(s);
}

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ── DATA NORMALISATION ────────────────────────────────────────────
function xdata(d) {
  return {
    NAME: d.name || "YOUR NAME",
    ROLE: d.role || "SOFTWARE ENGINEER",
    CON: [d.email, d.phone, d.linkedin, d.location].map((s) => (s || "").trim()).filter(Boolean),
    KWS: Array.isArray(d.keywords) ? d.keywords : [],
    SUM: d.summary || "",
    JOBS: Array.isArray(d.jobs) ? d.jobs : [],
    PROJ: Array.isArray(d.projects) ? d.projects : [],
    SKL: Array.isArray(d.skills) ? d.skills : [],
    EDEG: d.edu_deg || "",
    ELOC: d.edu_loc || "",
    EGPA: d.edu_gpa || "",
    CNAM: d.cert_name || "",
    CORG: d.cert_org || "",
    CDAT: d.cert_date || "",
    PRF: Array.isArray(d.prefs) ? d.prefs : [],
  };
}

// ── SHARED FRAGMENTS ──────────────────────────────────────────────
// Project label is a link ONLY when a URL is present; otherwise plain label.
function projLink(p) {
  const label = (p.label || "").trim();
  const url = (p.url || "").trim();
  if (!url) return label ? esc(label) : "";
  const shown = label || url;
  const href = /^[a-zA-Z][\w+.-]*:\/\//.test(url) ? url : "https://" + url;
  return `<a href="${esc(href)}">${esc(shown)}</a>`;
}

// Legacy per-bullet array → styled list (used only for old records).
function legacyBullets(list) {
  return `<ul class="bl">${(list || []).map((b) => `<li>${boldKW(b)}</li>`).join("")}</ul>`;
}

// Job responsibilities: a single rich-text field (bulletsHtml), with a
// fallback to the legacy bullets array for records saved before the change.
function jobBody(j) {
  if (j.bulletsHtml != null && String(j.bulletsHtml).trim() !== "") {
    return `<div class="rich">${renderRich(j.bulletsHtml)}</div>`;
  }
  return legacyBullets(j.bullets);
}

function jobHtml(j) {
  return `
    <div class="job">
      <div class="jtop">
        <span class="jtitle">${esc(j.title)}</span>
        <span class="jdates">${esc(j.dates)}</span>
      </div>
      <div class="jco">${esc(j.company)}</div>
      ${jobBody(j)}
    </div>`;
}

function projHtml(p) {
  const link = projLink(p);
  return `
    <div class="proj">
      <div class="ptop">
        <span class="pname">${esc(p.name)}</span>
        ${link ? `<span class="plink">${link}</span>` : ""}
      </div>
      <div class="pstack">Stack: ${esc(p.stack)}</div>
      <div class="pdesc rich">${renderRich(p.desc)}</div>
    </div>`;
}

const BASE_CSS = `
  *{margin:0;padding:0;box-sizing:border-box;}
  @page{size:A4;margin:0;}
  html,body{font-family:Helvetica,Arial,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact;}
  a{color:inherit;text-decoration:none;}
  strong{font-weight:700;}
  section{margin-bottom:4mm;}
  ul.bl{list-style:none;margin:1mm 0 0 0;}
  ul.bl li{position:relative;padding-left:5mm;font-size:7.2pt;line-height:1.42;margin-bottom:1.1mm;}
  ul.bl li::before{content:"";position:absolute;left:0.6mm;top:1.1mm;width:1.6mm;height:1.6mm;}
  .job{margin-bottom:3.5mm;}
  .jtop{display:flex;justify-content:space-between;align-items:baseline;gap:6mm;}
  .jtitle{font-weight:700;font-size:8.8pt;}
  .jdates{font-weight:700;font-size:7.5pt;white-space:nowrap;}
  .jco{font-weight:700;font-style:italic;font-size:7.5pt;margin-top:0.6mm;}
  .proj{margin-bottom:3mm;}
  .ptop{display:flex;justify-content:space-between;align-items:baseline;gap:6mm;}
  .pname{font-weight:700;font-size:8.2pt;}
  .plink{font-size:7.5pt;}
  .pstack{font-weight:700;font-style:italic;font-size:7.2pt;margin-top:0.5mm;}
  .pdesc{font-size:7.2pt;line-height:1.4;margin-top:0.5mm;}
  .sum{font-size:7.8pt;line-height:1.5;}
  /* Rich-text (Quill) content rendered inside jobs / projects / summary. */
  .rich p{font-size:7.4pt;line-height:1.45;margin:0 0 1mm;}
  .rich p:last-child{margin-bottom:0;}
  .rich strong,.rich b{font-weight:700;}
  .rich em,.rich i{font-style:italic;}
  .rich u{text-decoration:underline;}
  .rich s{text-decoration:line-through;}
  .rich a{text-decoration:underline;}
  .rich ul,.rich ol{list-style:none;padding:0;margin:.5mm 0 0;counter-reset:li;}
  .rich li{position:relative;padding-left:5mm;font-size:7.2pt;line-height:1.42;margin-bottom:1.1mm;}
  .rich ul>li::before,.rich li[data-list="bullet"]::before{content:"";position:absolute;
    left:.6mm;top:1.1mm;width:1.6mm;height:1.6mm;background:#9a6332;}
  .rich ol>li:not([data-list="bullet"]){counter-increment:li;}
  .rich ol>li:not([data-list="bullet"])::before{content:counter(li) ".";position:absolute;
    left:0;top:0;font-weight:700;}
`;

// ══════════════════════════════════════════════════════════════════
// IN_MODERN (dark header, two-column, green)
// ══════════════════════════════════════════════════════════════════
function inModern(d) {
  // Full-height sidebar via a body background gradient: in print the body
  // background propagates to the whole page canvas, so the beige column +
  // divider + cream column fill EVERY page top-to-bottom regardless of content.
  const css = `
    body{color:#5a5148;
      background:linear-gradient(to right,
        #f0ebe2 0mm, #f0ebe2 63.85mm,
        #d6cfca 63.85mm, #d6cfca 64.15mm,
        #faf7f2 64.15mm, #faf7f2 100%);}
    .hdr{background:#1a1714;border-top:1.5mm solid #4e8346;padding:9mm 10mm 6mm;
      display:flex;justify-content:space-between;align-items:flex-start;}
    .hdr h1{color:#faf7f2;font-size:26pt;font-weight:700;letter-spacing:.5px;}
    .rolepill{display:inline-block;margin-top:3mm;background:#4e8346;color:#faf7f2;
      font-size:7.5pt;font-weight:700;padding:1.6mm 3mm;border-radius:1.5mm;}
    .hcon{text-align:right;color:#f0ebe2;font-size:7.8pt;line-height:1.9;padding-top:1mm;}
    .kwbar{background:#2a2320;border-bottom:.6mm solid #9a6332;padding:2mm 6mm;
      text-align:center;}
    .kwbar span{display:inline-block;background:#3a3330;color:#4e8346;font-weight:700;
      font-size:7pt;padding:1mm 2mm;border-radius:1mm;margin:0 1.2mm;}
    .body{display:flex;align-items:stretch;}
    .side{width:64mm;padding:7mm 5mm;}
    .mainc{flex:1;padding:7mm 11mm 10mm 7mm;}
    .side h3{color:#9a6332;font-size:7.8pt;font-weight:700;text-transform:uppercase;
      border-top:.5mm solid #4e8346;padding-top:1.5mm;margin:5mm 0 2mm;}
    .side h3:first-child{margin-top:0;}
    .side .skrow{margin-bottom:2.5mm;border-bottom:.3mm solid #d6cfca;padding-bottom:2mm;}
    .side .skrow b{display:block;color:#9a6332;font-size:7.5pt;font-weight:700;margin-bottom:.8mm;}
    .side .skrow span{color:#5a5148;font-size:7.2pt;line-height:1.45;}
    .side .blk{margin-bottom:2mm;}
    .side .blk .t{color:#1a1714;font-weight:700;font-size:8pt;}
    .side .blk .s{color:#5a5148;font-size:7.6pt;line-height:1.5;}
    .side .pref{color:#5a5148;font-size:7.6pt;line-height:1.5;margin-bottom:1mm;}
    .mainc h2{color:#1a1714;font-size:9.5pt;font-weight:700;text-transform:uppercase;
      border-bottom:.3mm solid #d6cfca;padding:0 0 1.5mm 3mm;margin-bottom:2.5mm;
      border-left:2.5mm solid #9a6332;}
    .jtitle,.pname,.edeg,.cnam{color:#1a1714;}
    .jdates,.plink{color:#9a6332;}
    .jco,.pstack{color:#4e8346;}
    ul.bl li::before{background:#9a6332;}
    strong{color:#1a1714;}
    .sum{color:#5a5148;}
  `;
  const body = `
    <header class="hdr">
      <div>
        <h1>${esc(d.NAME)}</h1>
        <div class="rolepill">${esc(d.ROLE)}</div>
      </div>
      <div class="hcon">${d.CON.map((c) => `<div>${esc(c)}</div>`).join("")}</div>
    </header>
    <div class="kwbar">${d.KWS.map((k) => `<span>${esc(k)}</span>`).join("")}</div>
    <div class="body">
      <aside class="side">
        <h3>Technical Skills</h3>
        ${d.SKL.map((s) => `<div class="skrow"><b>${esc(s.label)}</b><span>${esc(s.value)}</span></div>`).join("")}
        <h3>Education</h3>
        <div class="blk"><div class="t">${esc(d.EDEG)}</div><div class="s">${esc(d.ELOC)}</div><div class="s">${esc(d.EGPA)}</div></div>
        <h3>Certifications</h3>
        <div class="blk"><div class="t">${esc(d.CNAM)}</div><div class="s">${esc(d.CORG)}</div><div class="s">${esc(d.CDAT)}</div></div>
        <h3>Work Preferences</h3>
        ${d.PRF.map((p) => `<div class="pref">${esc(p)}</div>`).join("")}
      </aside>
      <main class="mainc">
        <section><h2>Professional Summary</h2><div class="sum rich">${renderRich(d.SUM)}</div></section>
        <section><h2>Work Experience</h2>${d.JOBS.map(jobHtml).join("")}</section>
        <section><h2>Projects</h2>${d.PROJ.map(projHtml).join("")}</section>
      </main>
    </div>`;
  return { css, body };
}

// ── TEMPLATE REGISTRY (single template for now) ───────────────────
const TEMPLATE_FNS = { in_modern: inModern };
const TEMPLATES = new Set(Object.keys(TEMPLATE_FNS));

function generateHtml(template, rawData) {
  const d = xdata(rawData);
  const fn = TEMPLATE_FNS[template] || inModern;
  const { css, body } = fn(d);
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8">
<style>${BASE_CSS}${css}</style>
</head><body>${body}</body></html>`;
}

module.exports = { generateHtml, TEMPLATES };
