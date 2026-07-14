/*
 * routes/pages.routes.js — server-rendered pages, mounted at /.
 */
const express = require("express");
const page = require("../controllers/page.controller");

const router = express.Router();

router.get("/", page.list);
router.get("/resumes/new", page.newForm);
router.get("/resumes/:id/edit", page.editForm);

module.exports = router;
