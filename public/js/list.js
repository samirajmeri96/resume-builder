/*
 * list.js — listing page interactions.
 *
 * Edit / Download are plain links (Download hits /api/resumes/:id/pdf which
 * responds with an attachment). Only Delete needs JS.
 */
async function copyResume(id, btn) {
  if (btn) btn.disabled = true;
  try {
    const res = await fetch("/api/resumes/" + id + "/copy", { method: "POST" });
    if (!res.ok) throw new Error("Copy failed");
    const doc = await res.json();
    status("Resume copied — opening editor…", "ok", 2000);
    location.href = "/resumes/" + doc._id + "/edit";
  } catch (err) {
    if (btn) btn.disabled = false;
    status("Error: " + err.message, "err", 5000);
  }
}

async function deleteResume(id) {
  if (!confirm("Delete this resume permanently?")) return;
  try {
    const res = await fetch("/api/resumes/" + id, { method: "DELETE" });
    if (!res.ok) throw new Error("Delete failed");
    status("Resume deleted", "ok", 2000);
    setTimeout(() => location.reload(), 400);
  } catch (err) {
    status("Error: " + err.message, "err", 5000);
  }
}
