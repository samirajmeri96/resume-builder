/*
 * controllers/pdf.controller.js — PDF generation endpoints.
 *
 *   fromRecord : GET /api/resumes/:id/pdf  — render a stored resume (Download)
 *   fromBody   : POST /generate            — render posted form data (Save & Generate)
 */
const Resume = require("../models/resume.model");
const { renderPdf, pdfFilename } = require("../services/pdf.service");

function sendPdf(res, buf, filename) {
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  res.send(buf);
}

exports.fromRecord = async (req, res, next) => {
  if (!Resume.isValidId(req.params.id)) return res.status(400).json({ error: "Invalid id" });
  try {
    const doc = await Resume.get(req.params.id);
    if (!doc) return res.status(404).json({ error: "Not found" });
    sendPdf(res, await renderPdf(doc), pdfFilename(doc));
  } catch (err) {
    next(err);
  }
};

exports.fromBody = async (req, res, next) => {
  try {
    const data = req.body || {};
    sendPdf(res, await renderPdf(data), pdfFilename(data));
  } catch (err) {
    next(err);
  }
};
