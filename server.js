/*
 * server.js — application entry point.
 *
 * Connects to MongoDB, builds the Express app, and starts listening. Keeps
 * process concerns (startup order, graceful shutdown) separate from the app
 * definition in src/app.js.
 */
const { createApp } = require("./src/app");
const db = require("./src/config/db");
const Resume = require("./src/models/resume.model");
const { closeBrowser } = require("./src/services/pdf.service");

const PORT = process.env.PORT || 5050;
let server;

(async () => {
  try {
    await db.connect();
    await Resume.seedDefault();
    const app = createApp();
    server = app.listen(PORT, () => {
      console.log(`\n✅ Resume Builder running at: http://localhost:${PORT}\n`);
    });
  } catch (err) {
    console.error("Startup failed:", err);
    process.exit(1);
  }
})();

async function shutdown() {
  if (server) server.close();
  await closeBrowser();
  await db.close().catch(() => {});
  process.exit(0);
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
