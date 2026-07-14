/*
 * models/resume.model.js — data-access layer for resumes.
 *
 * All MongoDB access for the resumes collection lives here; controllers never
 * touch the driver directly. Only whitelisted fields are persisted.
 */
const { getResumes, ObjectId } = require("../config/db");
const defaultResume = require("../config/defaultResume");
const { cleanRich } = require("../services/sanitize");

const RESUME_FIELDS = [
  "name", "role", "email", "phone", "linkedin", "location", "summary",
  "keywords", "jobs", "projects", "skills",
  "edu_deg", "edu_loc", "edu_gpa", "cert_name", "cert_org", "cert_date",
  "prefs", "template",
];

// Keep only known fields so arbitrary client payload can't pollute the document,
// and sanitise the rich-text (HTML) fields before they are stored.
function pick(body) {
  const out = {};
  for (const k of RESUME_FIELDS) if (body[k] !== undefined) out[k] = body[k];
  if (!out.template) out.template = "in_modern";

  if (out.summary !== undefined) out.summary = cleanRich(out.summary);
  if (Array.isArray(out.jobs)) {
    out.jobs = out.jobs.map((j) => {
      const job = { ...j };
      if (job.bulletsHtml !== undefined) job.bulletsHtml = cleanRich(job.bulletsHtml);
      delete job.bullets; // legacy per-bullet array is replaced by bulletsHtml
      return job;
    });
  }
  if (Array.isArray(out.projects)) {
    out.projects = out.projects.map((p) => {
      const proj = { ...p };
      if (proj.desc !== undefined) proj.desc = cleanRich(proj.desc);
      return proj;
    });
  }
  return out;
}

function isValidId(id) {
  return ObjectId.isValid(id);
}

function toId(id) {
  try {
    return new ObjectId(id);
  } catch {
    return null;
  }
}

// A blank resume scaffold for the "new" form.
function empty() {
  return {
    name: "", role: "", email: "", phone: "", linkedin: "", location: "", summary: "",
    keywords: [], jobs: [], projects: [], skills: [], prefs: [],
    edu_deg: "", edu_loc: "", edu_gpa: "", cert_name: "", cert_org: "", cert_date: "",
    template: "in_modern",
  };
}

async function list() {
  return getResumes()
    .find({}, { projection: { name: 1, role: 1, updatedAt: 1, createdAt: 1, locked: 1 } })
    .sort({ updatedAt: -1 })
    .toArray();
}

// Seed the built-in default resume once. Idempotent: $setOnInsert means a
// restart never duplicates it or clobbers the user's later edits.
async function seedDefault() {
  const now = new Date();
  const result = await getResumes().updateOne(
    { seedKey: "default" },
    { $setOnInsert: { ...defaultResume, createdAt: now, updatedAt: now } },
    { upsert: true }
  );
  if (result.upsertedCount) console.log("🌱 Seeded the default resume");
}

async function get(id) {
  const _id = toId(id);
  if (!_id) return null;
  return getResumes().findOne({ _id });
}

async function create(body) {
  const now = new Date();
  const doc = { ...pick(body), createdAt: now, updatedAt: now };
  const result = await getResumes().insertOne(doc);
  return { _id: result.insertedId, ...doc };
}

// Duplicate an existing resume into a brand-new document. pick() whitelists
// only the resume fields, so _id, locked, seedKey and timestamps are dropped —
// the copy is a normal, deletable resume, never a protected seed.
async function duplicate(id) {
  const src = await get(id);
  if (!src) return null;
  const now = new Date();
  const doc = {
    ...pick(src),
    name: `Copy of ${src.name || "Untitled Resume"}`,
    createdAt: now,
    updatedAt: now,
  };
  const result = await getResumes().insertOne(doc);
  return { _id: result.insertedId, ...doc };
}

async function update(id, body) {
  const _id = toId(id);
  if (!_id) return null;
  const result = await getResumes().findOneAndUpdate(
    { _id },
    { $set: { ...pick(body), updatedAt: new Date() } },
    { returnDocument: "after" }
  );
  // Driver-version tolerance: some return {value}, others return the doc.
  return result && (result.value || (result._id ? result : null));
}

async function remove(id) {
  const _id = toId(id);
  if (!_id) return false;
  const result = await getResumes().deleteOne({ _id });
  return result.deletedCount > 0;
}

module.exports = { list, get, create, duplicate, update, remove, empty, isValidId, seedDefault };
