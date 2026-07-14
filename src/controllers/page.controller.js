/*
 * controllers/page.controller.js — server-rendered EJS pages.
 */
const Resume = require("../models/resume.model");

// GET / — the listing of saved resumes.
exports.list = async (_req, res, next) => {
  try {
    const resumes = await Resume.list();
    res.render("list", { title: "My Resumes", resumes });
  } catch (err) {
    next(err);
  }
};

// GET /resumes/new — blank stepper editor.
exports.newForm = (_req, res) => {
  res.render("editor", { title: "New Resume", mode: "new", resume: Resume.empty() });
};

// GET /resumes/:id/edit — stepper editor pre-loaded with a resume.
exports.editForm = async (req, res, next) => {
  if (!Resume.isValidId(req.params.id)) return res.status(400).send("Invalid id");
  try {
    const resume = await Resume.get(req.params.id);
    if (!resume) return res.status(404).send("Resume not found");
    res.render("editor", { title: "Edit Resume", mode: "edit", resume });
  } catch (err) {
    next(err);
  }
};
