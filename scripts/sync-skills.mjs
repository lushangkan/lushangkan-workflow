#!/usr/bin/env node
/**
 * Cross-platform skill sync script for lushangkan-workflow (Windows + Linux/macOS).
 * - Windows: creates NTFS directory junctions (no admin rights required)
 * - Linux/macOS: creates POSIX directory symlinks
 * - Only manages skills from this repo's `skills/` and `submodules/matt-skills/` (via plugin.json)
 * - Removes deprecated workflow skills and previously-managed skills removed from source
 * - Never touches third-party skills installed in the target directory
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");
const SUBMODULE_ROOT = path.join(REPO_ROOT, "submodules", "matt-skills");
const MANIFEST_FILENAME = ".lushangkan-workflow-managed.json";

const DEPRECATED_SKILLS = new Set([
  "grill-me",
  "grilling",
  "wayfinder",
  "setup-matt-pocock-skills",
  "kiss-review",
  "behavior-validator",
  "plan-understanding-quiz",
  "output-style",
  "project-init-workflow",
]);

function parseArgs(argv) {
  const opts = {
    dryRun: false,
    alsoClaude: false,
    targets: [],
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--dry-run" || arg === "-n") {
      opts.dryRun = true;
    } else if (arg === "--also-claude") {
      opts.alsoClaude = true;
    } else if (arg === "--target" && argv[i + 1]) {
      opts.targets.push(path.resolve(argv[++i]));
    } else if (arg === "--help" || arg === "-h") {
      console.log(
        "Usage: node scripts/sync-skills.mjs [--dry-run] [--also-claude] [--target <dir>]"
      );
      process.exit(0);
    } else {
      console.error(`Unknown argument: ${arg}`);
      process.exit(1);
    }
  }
  if (opts.targets.length === 0) {
    opts.targets.push(path.join(os.homedir(), ".agents", "skills"));
    if (opts.alsoClaude) {
      opts.targets.push(path.join(os.homedir(), ".claude", "skills"));
    }
  }
  return opts;
}

function collectSkills() {
  const skills = new Map();

  // 1. Submodule skills declared in .claude-plugin/plugin.json
  const pluginJsonPath = path.join(SUBMODULE_ROOT, ".claude-plugin", "plugin.json");
  if (!fs.existsSync(pluginJsonPath)) {
    console.error(
      `Missing ${pluginJsonPath}. Run: git submodule update --init --recursive`
    );
    process.exit(1);
  }
  const plugin = JSON.parse(fs.readFileSync(pluginJsonPath, "utf8"));
  for (const rel of plugin.skills || []) {
    const absDir = path.resolve(SUBMODULE_ROOT, rel);
    const skillMd = path.join(absDir, "SKILL.md");
    if (!fs.existsSync(skillMd)) {
      console.error(`Broken skill path in plugin.json: ${skillMd}`);
      process.exit(1);
    }
    const name = path.basename(absDir);
    skills.set(name, { name, src: absDir, origin: "submodules/matt-skills" });
  }

  // 2. Local lushangkan-workflow skills (override submodule on name collision)
  const localSkillsDir = path.join(REPO_ROOT, "skills");
  if (fs.existsSync(localSkillsDir)) {
    for (const entry of fs.readdirSync(localSkillsDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const absDir = path.join(localSkillsDir, entry.name);
      if (!fs.existsSync(path.join(absDir, "SKILL.md"))) continue;
      skills.set(entry.name, {
        name: entry.name,
        src: absDir,
        origin: "lushangkan-workflow",
      });
    }
  }

  return skills;
}

function normalizePath(p) {
  const resolved = path.resolve(p);
  return process.platform === "win32" ? resolved.toLowerCase() : resolved;
}

function readLinkTarget(dest) {
  try {
    const stat = fs.lstatSync(dest);
    if (!stat.isSymbolicLink()) return null;
    const raw = fs.readlinkSync(dest);
    return path.resolve(path.dirname(dest), raw);
  } catch {
    return null;
  }
}

function syncTarget(targetDir, skills, dryRun) {
  console.log(`\n=== Target: ${targetDir} (${dryRun ? "DRY RUN" : "APPLY"}) ===`);
  if (!dryRun) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  const manifestPath = path.join(targetDir, MANIFEST_FILENAME);
  let previousManaged = [];
  if (fs.existsSync(manifestPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
      previousManaged = Array.isArray(parsed.skills) ? parsed.skills : [];
    } catch {
      previousManaged = [];
    }
  }

  const linkType = process.platform === "win32" ? "junction" : "dir";
  const counts = { linked: 0, unchanged: 0, replaced: 0, removed: 0 };

  // 1. Link or update all managed skills
  for (const [name, info] of [...skills.entries()].sort((a, b) =>
    a[0].localeCompare(b[0])
  )) {
    const dest = path.join(targetDir, name);
    let exists = false;
    let isLink = false;
    try {
      const st = fs.lstatSync(dest);
      exists = true;
      isLink = st.isSymbolicLink();
    } catch {
      exists = false;
    }

    if (exists && isLink) {
      const curTarget = readLinkTarget(dest);
      if (curTarget && normalizePath(curTarget) === normalizePath(info.src)) {
        counts.unchanged++;
        continue;
      }
      console.log(`  UPDATE  ${name} -> ${info.src} (${info.origin})`);
      if (!dryRun) {
        fs.rmSync(dest, { recursive: true, force: true });
        fs.symlinkSync(info.src, dest, linkType);
      }
      counts.replaced++;
    } else if (exists) {
      console.log(`  REPLACE ${name} (copy -> ${linkType}) -> ${info.src} (${info.origin})`);
      if (!dryRun) {
        fs.rmSync(dest, { recursive: true, force: true });
        fs.symlinkSync(info.src, dest, linkType);
      }
      counts.replaced++;
    } else {
      console.log(`  LINK    ${name} -> ${info.src} (${info.origin})`);
      if (!dryRun) {
        fs.symlinkSync(info.src, dest, linkType);
      }
      counts.linked++;
    }
  }

  // 2. Remove deprecated or formerly-managed skills no longer in source
  const toCheckRemove = new Set([...DEPRECATED_SKILLS, ...previousManaged]);
  for (const name of [...toCheckRemove].sort()) {
    if (skills.has(name)) continue;
    const dest = path.join(targetDir, name);
    if (!fs.existsSync(dest)) {
      // Also check broken symlink via lstatSync
      try {
        fs.lstatSync(dest);
      } catch {
        continue;
      }
    }
    console.log(`  REMOVE  ${name} (deprecated or removed from managed workflow)`);
    if (!dryRun) {
      fs.rmSync(dest, { recursive: true, force: true });
    }
    counts.removed++;
  }

  // 3. Write managed manifest
  const manifest = {
    updatedAt: new Date().toISOString(),
    platform: process.platform,
    repoRoot: REPO_ROOT,
    skills: [...skills.keys()].sort(),
  };
  if (!dryRun) {
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");
  }

  console.log(
    `Summary: total=${skills.size}, linked=${counts.linked}, replaced=${counts.replaced}, unchanged=${counts.unchanged}, removed=${counts.removed}`
  );
}

const opts = parseArgs(process.argv.slice(2));
const skills = collectSkills();
for (const target of opts.targets) {
  syncTarget(target, skills, opts.dryRun);
}
