/*
 * controllers/resume.controller.js — JSON REST API for resume CRUD.
 */
const Resume = require("../models/resume.model");

exports.list = async (_req, res, next) => {
  try {
    res.json(await Resume.list());
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const doc = await Resume.create(req.body || {});
    res.status(201).json(doc);
  } catch (err) {
    next(err);
  }
};

exports.copy = async (req, res, next) => {
  if (!Resume.isValidId(req.params.id)) return res.status(400).json({ error: "Invalid id" });
  try {
    const doc = await Resume.duplicate(req.params.id);
    if (!doc) return res.status(404).json({ error: "Not found" });
    res.status(201).json(doc);
  } catch (err) {
    next(err);
  }
};

exports.getOne = async (req, res, next) => {
  if (!Resume.isValidId(req.params.id)) return res.status(400).json({ error: "Invalid id" });
  try {
    const doc = await Resume.get(req.params.id);
    if (!doc) return res.status(404).json({ error: "Not found" });
    res.json(doc);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  if (!Resume.isValidId(req.params.id)) return res.status(400).json({ error: "Invalid id" });
  try {
    const doc = await Resume.update(req.params.id, req.body || {});
    if (!doc) return res.status(404).json({ error: "Not found" });
    res.json(doc);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  if (!Resume.isValidId(req.params.id)) return res.status(400).json({ error: "Invalid id" });
  try {
    const doc = await Resume.get(req.params.id);
    if (!doc) return res.status(404).json({ error: "Not found" });
    // The seeded default resume is protected from deletion.
    if (doc.locked) return res.status(403).json({ error: "This default resume cannot be deleted." });
    await Resume.remove(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};
