#!/usr/bin/env node
"use strict";
/**
 * tools/watch-vuiapp.js — Lightweight zero-dependency file watcher for
 * Ville UI Laravel Starter Kit (`resources/vuiapp/` -> `public/compiled/source/vuiapp/`).
 */

const fs = require("fs");
const path = require("path");
const { buildVuiAppParts } = require("./build-vuiapp-parts");

const PROJECT_ROOT = path.resolve(__dirname, "..");
const WATCH_DIR = path.join(PROJECT_ROOT, "resources/vuiapp");

let timer = null;
let building = false;
let pending = false;

function runBuild(reason) {
  if (building) {
    pending = true;
    return;
  }
  building = true;
  const started = Date.now();
  try {
    if (reason) {
      console.log(`\n🔄 [watch-vuiapp] Change detected (${reason}) — rebuilding...`);
    }
    buildVuiAppParts("source");
    console.log(`⏱️  [watch-vuiapp] Rebuilt in ${Date.now() - started} ms — reload browser (⌘R)`);
  } catch (err) {
    console.error("❌ [watch-vuiapp] Build error:", err && err.stack ? err.stack : err);
  } finally {
    building = false;
    if (pending) {
      pending = false;
      runBuild("queued change");
    }
  }
}

console.log(`👀 [watch-vuiapp] Watching ${path.relative(PROJECT_ROOT, WATCH_DIR)}...`);
runBuild();

fs.watch(WATCH_DIR, { recursive: true }, (eventType, filename) => {
  if (!filename || filename.endsWith(".DS_Store")) return;
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => runBuild(`${eventType}: ${filename}`), 120);
});
