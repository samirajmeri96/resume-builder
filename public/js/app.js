/*
 * app.js — shared client helpers used by both list and editor pages.
 */
function esc(s) {
  return (s || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

let _statusTimer;
function status(msg, type, dur) {
  clearTimeout(_statusTimer);
  const b = document.getElementById("sb");
  document.getElementById("sm").textContent = msg;
  document.getElementById("sp").style.display = type === "wait" ? "block" : "none";
  b.className = "sb show " + (type || "");
  if (dur) _statusTimer = setTimeout(() => b.classList.remove("show"), dur);
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function fileNameFor(name) {
  return (name || "Resume").trim().replace(/\s+/g, "_") + "_Resume.pdf";
}
