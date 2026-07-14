/*
 * routes/api.routes.js — JSON REST API, mounted at /api.
 */
const express = require("express");
const resume = require("../controllers/resume.controller");
const pdf = require("../controllers/pdf.controller");

const router = express.Router();

router.get("/resumes", resume.list);
router.post("/resumes", resume.create);
router.post("/resumes/:id/copy", resume.copy);
router.get("/resumes/:id", resume.getOne);
router.put("/resumes/:id", resume.update);
router.delete("/resumes/:id", resume.remove);
router.get("/resumes/:id/pdf", pdf.fromRecord);

module.exports = router;
