#!/usr/bin/env node
import { execSync, spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const publicDir = path.join(rootDir, 'public');
const pluginSlug = 'ador-tutorial-portal';
const pluginDir = path.join(rootDir, pluginSlug);
const targetZip = path.join(publicDir, 'ador-tutorial-portal.zip');
const distZip = path.join(distDir, 'ador-tutorial-portal.zip');
const PLUGIN_VERSION = '9.9.50';

const EXCLUDED_FILES = new Set([
  'download.html',
  'ador-tutorial-portal.php',
  'adortutorial.php',
  'Monthly report.pdf',
  '.htaccess',
  '.gitignore',
  '.DS_Store',
]);

const DUPLICATE_ZIPS_TO_REMOVE = [
  path.join(publicDir, 'ador-tutorial-center-dist.zip'),
  path.join(publicDir, 'ador-tutorial-center-wp-plugin.zip'),
  path.join(publicDir, 'adortutorial-full-site.zip'),
  path.join(publicDir, 'adortutorial-wordpress-plugin.zip'),
  path.join(rootDir, 'adortutorial-full-site.zip'),
  path.join(distDir, 'ador-tutorial-center-dist.zip'),
  path.join(distDir, 'ador-tutorial-center-wp-plugin.zip'),
  path.join(distDir, 'adortutorial-full-site.zip'),
  path.join(distDir, 'adortutorial-wordpress-plugin.zip'),
];

function copyDistTree(srcDir, destDir, relRoot = '') {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(destDir, { recursive: true });
  const entries = fs.readdirSync(srcDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    if (entry.isDirectory()) {
      if (entry.name === 'aistudio' || entry.name === 'vendor') continue;
      if (relRoot === 'educational-levels' && entry.name === 'parents') continue;
      const nextRel = relRoot ? `${relRoot}/${entry.name}` : entry.name;
      copyDistTree(path.join(srcDir, entry.name), path.join(destDir, entry.name), nextRel);
    } else if (entry.isFile()) {
      if (entry.name.endsWith('.zip') || entry.name.endsWith('.map') || EXCLUDED_FILES.has(entry.name)) continue;
      fs.copyFileSync(path.join(srcDir, entry.name), path.join(destDir, entry.name));
    }
  }
}

// 1. Ensure fresh Vite production build exists in dist/ directly from active src/
const lifecycleEvent = process.env.npm_lifecycle_event || '';
if (lifecycleEvent !== 'postbuild' || !fs.existsSync(path.join(distDir, 'index.html'))) {
  console.log('[package-wp] Running fresh vite production build...');
  execSync('npx vite build', { cwd: rootDir, stdio: 'inherit' });
}

// 2. Verify compiled dist/index.html and extract exact hashed JS & CSS entry filenames
const distIndexHtmlPath = path.join(distDir, 'index.html');
if (!fs.existsSync(distIndexHtmlPath)) {
  console.error('[package-wp] dist/index.html missing after build.');
  process.exit(1);
}
const distIndexHtml = fs.readFileSync(distIndexHtmlPath, 'utf8');
const entryJsMatch = distIndexHtml.match(/src=["']\.?\/assets\/([a-zA-Z0-9._-]+\.(?:js|mjs))(?:\?[^"']*)?["']/i);
const entryCssMatch = distIndexHtml.match(/href=["']\.?\/assets\/([a-zA-Z0-9._-]+\.css)(?:\?[^"']*)?["']/i);
if (!entryJsMatch) {
  console.error('[package-wp] Could not locate compiled entry JS script in dist/index.html.');
  process.exit(1);
}
const entryJsFile = entryJsMatch[1];
const entryCssFile = entryCssMatch ? entryCssMatch[1] : 'index.css';

// 3. Remove any duplicate zip files or stale adortutorial-wordpress-plugin/ directory permanently
for (const dupZip of DUPLICATE_ZIPS_TO_REMOVE) {
  if (fs.existsSync(dupZip)) {
    fs.rmSync(dupZip, { force: true });
  }
}
const staleWpDir = path.join(rootDir, 'adortutorial-wordpress-plugin');
if (fs.existsSync(staleWpDir)) {
  fs.rmSync(staleWpDir, { recursive: true, force: true });
}

// 4. Preserve full-app.php template content before wiping canonical ador-tutorial-portal/
const canonicalTemplatePath = path.join(pluginDir, 'templates', 'full-app.php');
let tplContent = '';
if (fs.existsSync(canonicalTemplatePath)) {
  tplContent = fs.readFileSync(canonicalTemplatePath, 'utf8');
} else {
  tplContent = `<?php\n/**\n * Template Name: Ador Full-Screen Portal (No Theme Chrome)\n */\nif ( ! defined( 'ABSPATH' ) ) { exit; }\nif ( function_exists( 'adortutorial_render_full_portal_now' ) ) {\n\tadortutorial_render_full_portal_now( 'website' );\n}\n`;
}

// Clean canonical ador-tutorial-portal/ directory completely (deletes all old hashed assets!)
fs.rmSync(pluginDir, { recursive: true, force: true });
fs.mkdirSync(path.join(pluginDir, 'templates'), { recursive: true });

// Copy compiled dist/ (dist/index.html, dist/assets/*, PDFs, images, favicons) directly into ador-tutorial-portal/
copyDistTree(distDir, pluginDir);

// 5. Write canonical ador-tutorial-portal/adortutorial.php with exact PLUGIN_VERSION and exact hashed JS/CSS bundle constants
const rootPhpSrc = path.join(rootDir, 'ador-tutorial-portal.php');
if (!fs.existsSync(rootPhpSrc)) {
  console.error('[package-wp] Root ador-tutorial-portal.php not found.');
  process.exit(1);
}
let phpContent = fs.readFileSync(rootPhpSrc, 'utf8');
phpContent = phpContent.replace(/(\*\s*Version:\s*)[^\r\n]+/, `$1${PLUGIN_VERSION}`);
phpContent = phpContent.replace(
  /(if\s*\(\s*!\s*defined\(\s*'ADOR_PORTAL_VERSION'\s*\)\s*\)\s*\{\s*define\(\s*'ADOR_PORTAL_VERSION'\s*,\s*')[^']+('\s*\);\s*\})/,
  `$1${PLUGIN_VERSION}$2\nif ( ! defined( 'ADOR_PORTAL_ENTRY_JS' ) ) {\n\tdefine( 'ADOR_PORTAL_ENTRY_JS', '${entryJsFile}' );\n}\nif ( ! defined( 'ADOR_PORTAL_ENTRY_CSS' ) ) {\n\tdefine( 'ADOR_PORTAL_ENTRY_CSS', '${entryCssFile}' );\n}`
);
fs.writeFileSync(path.join(pluginDir, 'adortutorial.php'), phpContent, 'utf8');

// Bridge file without duplicate Plugin Name header so existing activations of ador-tutorial-portal/ador-tutorial-portal.php stay active
fs.writeFileSync(
  path.join(pluginDir, 'ador-tutorial-portal.php'),
  `<?php\nif ( ! defined( 'ABSPATH' ) ) {\n\texit;\n}\nrequire_once __DIR__ . '/adortutorial.php';\n`,
  'utf8'
);

// Guard index.php, uninstall.php, and readme.txt
fs.writeFileSync(
  path.join(pluginDir, 'index.php'),
  `<?php\nif ( ! defined( 'ABSPATH' ) ) {\n\texit;\n}\nrequire_once __DIR__ . '/adortutorial.php';\nif ( function_exists( 'adortutorial_render_full_portal_now' ) && ! is_admin() ) {\n\tadortutorial_render_full_portal_now( 'website' );\n}\n`,
  'utf8'
);
fs.writeFileSync(
  path.join(pluginDir, 'uninstall.php'),
  `<?php\nif ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {\n\texit;\n}\n`,
  'utf8'
);
fs.writeFileSync(
  path.join(pluginDir, 'readme.txt'),
  `=== Ador Tutorial & Educational Support Portal ===\nContributors: adortutorial\nTags: education, tutoring, ethiopia, portal\nRequires at least: 5.0\nTested up to: 6.7\nStable tag: ${PLUGIN_VERSION}\nLicense: GPLv2 or later\n\nOfficial WordPress Plugin for Ador Tutorial & Educational Support Service.\nBundle JS: assets/${entryJsFile}\nBundle CSS: assets/${entryCssFile}\n`,
  'utf8'
);

// Write templates into ador-tutorial-portal/templates/ and root of ador-tutorial-portal/
const templatesDestDir = path.join(pluginDir, 'templates');
for (const tplName of ['full-app.php', 'page-portal.php', 'ador-full-canvas.php', 'clean-portal.php', 'ador-full-portal-template.php']) {
  fs.writeFileSync(path.join(templatesDestDir, tplName), tplContent, 'utf8');
}
for (const rootTplName of ['full-app.php', 'page-portal.php', 'ador-full-portal-template.php']) {
  fs.writeFileSync(path.join(pluginDir, rootTplName), tplContent, 'utf8');
}

// 6. Package ONLY ONE clean zip archive: public/ador-tutorial-portal.zip
fs.mkdirSync(publicDir, { recursive: true });
if (fs.existsSync(targetZip)) {
  fs.unlinkSync(targetZip);
}

const pyScript = `
import os, time, zipfile
from pathlib import Path

plugin_dir = Path(${JSON.stringify(pluginDir)})
target_zip = Path(${JSON.stringify(targetZip)})
plugin_slug = ${JSON.stringify(pluginSlug)}

def add_dir(zf, rel_path):
    rel_path = rel_path.replace("\\\\", "/").rstrip("/") + "/"
    zinfo = zipfile.ZipInfo(rel_path)
    zinfo.date_time = time.localtime(time.time())[:6]
    zinfo.external_attr = (0o040755 << 16) | 0x10
    zf.writestr(zinfo, b"")

def add_file(zf, full_path, rel_path):
    rel_path = rel_path.replace("\\\\", "/")
    zinfo = zipfile.ZipInfo(rel_path)
    zinfo.date_time = time.localtime(time.time())[:6]
    zinfo.external_attr = 0o100644 << 16
    with open(full_path, "rb") as f:
        zf.writestr(zinfo, f.read(), compress_type=zipfile.ZIP_DEFLATED)

with zipfile.ZipFile(target_zip, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
    add_dir(zf, plugin_slug)
    priority = ["adortutorial.php", "ador-tutorial-portal.php", "index.php", "index.html", "readme.txt", "uninstall.php"]
    added = set()
    for fname in priority:
        fpath = plugin_dir / fname
        if fpath.exists():
            add_file(zf, fpath, f"{plugin_slug}/{fname}")
            added.add(fpath.resolve())
    for root, dirs, files in os.walk(plugin_dir):
        dirs[:] = sorted([d for d in dirs if not d.startswith(".")])
        files = sorted([f for f in files if not f.startswith(".") and not f.endswith(".map")])
        rel_root = Path(root).relative_to(plugin_dir)
        if str(rel_root) != ".":
            add_dir(zf, f"{plugin_slug}/{rel_root.as_posix()}")
        for fname in files:
            full_p = Path(root) / fname
            if full_p.resolve() in added:
                continue
            rel_p = f"{plugin_slug}/{(rel_root / fname).as_posix()}" if str(rel_root) != "." else f"{plugin_slug}/{fname}"
            add_file(zf, full_p, rel_p)
            added.add(full_p.resolve())

# Integrity assertions on generated archive
entry_js = ${JSON.stringify(entryJsFile)}
entry_css = ${JSON.stringify(entryCssFile)}
with zipfile.ZipFile(target_zip, "r") as zf:
    bad = zf.testzip()
    if bad is not None:
        raise RuntimeError(f"Corrupt zip member: {bad}")
    names = zf.namelist()
    seen_lower = {}
    for n in names:
        nl = n.lower()
        if nl in seen_lower:
            raise RuntimeError(f"Case-insensitive duplicate in zip: {seen_lower[nl]} vs {n}")
        seen_lower[nl] = n
        if "aistudio" in nl:
            raise RuntimeError(f"Forbidden aistudio path in zip: {n}")
        if nl.endswith(".map") or nl.endswith(".zip"):
            raise RuntimeError(f"Forbidden file type in zip: {n}")
    assert f"{plugin_slug}/assets/{entry_js}" in names, f"Missing JS entry: {entry_js}"
    assert f"{plugin_slug}/assets/{entry_css}" in names, f"Missing CSS entry: {entry_css}"
    plugin_headers = []
    for n in names:
        if n.endswith(".php"):
            txt = zf.read(n).decode("utf-8", errors="ignore")
            if "Plugin Name:" in txt:
                plugin_headers.append(n)
    assert plugin_headers == [f"{plugin_slug}/adortutorial.php"], f"Unexpected Plugin Name headers: {plugin_headers}"
`;

const zipRes = spawnSync('python3', ['-c', pyScript], {
  cwd: rootDir,
  stdio: 'inherit',
});
if (zipRes.status !== 0) {
  console.error('[package-wp] Python zip creation exited with status:', zipRes.status);
  process.exit(zipRes.status || 1);
}

if (fs.existsSync(targetZip)) {
  const stats = fs.statSync(targetZip);
  if (fs.existsSync(distDir)) {
    fs.copyFileSync(targetZip, distZip);
  }
  console.log(
    `[package-wp] Packaged canonical ador-tutorial-portal v${PLUGIN_VERSION} -> public/ador-tutorial-portal.zip (${(
      stats.size / 1024
    ).toFixed(1)} KB) | JS: assets/${entryJsFile} | CSS: assets/${entryCssFile}`
  );
} else {
  console.error('[package-wp] Failed to create public/ador-tutorial-portal.zip');
  process.exit(1);
}
