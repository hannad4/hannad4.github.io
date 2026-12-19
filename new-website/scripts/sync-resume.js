#!/usr/bin/env node
// Copies the latest resume PDF into public/ so it ships with the site at /resume.pdf.
// Runs automatically before `npm run build`. If no local resume checkout is found,
// the copy already committed in public/ is kept so the build never breaks.
const fs = require("fs");
const os = require("os");
const path = require("path");

const root = path.resolve(__dirname, "..");
const dest = path.join(root, "public", "resume.pdf");

const candidates = [
  process.env.RESUME_PDF,
  path.join(os.homedir(), "Documents", "resume", "resume.pdf"),
  path.join(root, "..", "resume", "resume.pdf"),
].filter(Boolean);

const source = candidates.find((p) => fs.existsSync(p));

if (!source) {
  const fallback = fs.existsSync(dest)
    ? "keeping the committed public/resume.pdf"
    : "public/resume.pdf is missing";
  console.warn(`[sync-resume] no local resume found - ${fallback}`);
  process.exit(0);
}

if (path.resolve(source) === dest) {
  console.log("[sync-resume] public/resume.pdf is already the source file");
  process.exit(0);
}

fs.copyFileSync(source, dest);
console.log(`[sync-resume] copied ${source} -> public/resume.pdf`);
