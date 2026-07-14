/*
 * app.js — Express application setup (view engine, middleware, routes).
 * The entry point (server.js) connects to Mongo, then calls createApp().
 */
const path = require("path");
const express = require("express");

const pagesRoutes = require("./routes/pages.routes");
const apiRoutes = require("./routes/api.routes");
const pdf = require("./controllers/pdf.controller");

function createApp() {
  const app = express();

  // EJS views.
  app.set("view engine", "ejs");
  app.set("views", path.join(__dirname, "..", "views"));

  app.use(express.json({ limit: "2mb" }));
  app.use(express.static(path.join(__dirname, "..", "public")));

  // Serve the rich-text editor + drag-sort library straight from the installed
  // npm packages (no CDN, no vendoring into the repo).
  const nm = path.join(__dirname, "..", "node_modules");
  app.use("/vendor/quill", express.static(path.join(nm, "quill", "dist")));
  app.use("/vendor/sortablejs", express.static(path.join(nm, "sortablejs")));

  // CORS (allows the UI to call the API from other origins if ever needed).
  app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type");
    if (req.method === "OPTIONS") return res.sendStatus(204);
    next();
  });

  // Standalone endpoints.
  app.get("/health", (_req, res) => res.json({ ok: true }));
  app.post("/generate", pdf.fromBody);

  // Routers.
  app.use("/api", apiRoutes);
  app.use("/", pagesRoutes);

  // Central error handler.
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: err.message });
  });

  return app;
}

module.exports = { createApp };
