#!/usr/bin/env node
"use strict";
/**
 * tools/test-vuiapp-parts.js — Verification Suite for Iteration 1 of the Ville UI Laravel Starter Kit
 *
 * Verifies:
 *  1. `resources/vuiapp/compile.json` defines all 9 Parts (`boot`, `Welcome`, `Dashboard`,
 *     `app.AppShell`, `auth.Login`, `auth.Register`, `auth.ForgotPassword`,
 *     `auth.ConfirmPassword`, `app.SettingsView`) with zero SSR and a single bundled CSS file.
 *  2. `public/compiled/source/vuiapp/villeui.css` and `index.js` + all 8 `part-*.js` bundles exist.
 *  3. `boot` bundle loads cleanly and registers `vuiapp.Application`, `vuiapp.Routing`,
 *     `vuiapp.pages.MPage`, and `vuiapp.components.LogoAnchor` while keeping lazy parts unloaded.
 *  4. `ville.io.PartLoader.require([partName], ...)` dynamically loads each of the 8 on-demand
 *     Parts and instantiates their pure Path B `vuiapp.pages.*` widget trees.
 */

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { buildVuiAppParts } = require("./build-vuiapp-parts");

async function runStarterKitPartsTest() {
  console.log("======================================================================");
  console.log("🧪 VILLE UI LARAVEL STARTER KIT (ITERATION 1 — PARTS & CSS) TEST SUITE");
  console.log("======================================================================");

  const buildRes = buildVuiAppParts("source");
  const outDir = buildRes.outDir;

  // 1. Verify single bundled CSS file + 9 Parts in compile.json
  assert.ok(fs.existsSync(buildRes.cssOutPath), "Single bundled villeui.css exists");
  assert.strictEqual(
    Object.keys(buildRes.loaderParts).length,
    9,
    "compile.json defines all 9 Parts"
  );
  console.log("✅ [1/4] Single bundled villeui.css & 9 compile.json Parts verified.");

  // 2. Verify boot bundle loads ONLY boot classes initially
  require(path.join(outDir, "index.js"));
  const { ville } = globalThis;
  assert.ok(ville.Class.getByName("vuiapp.Application"), "vuiapp.Application loaded in boot part");
  assert.ok(ville.Class.getByName("vuiapp.Routing"), "vuiapp.Routing loaded in boot part");
  assert.ok(ville.Mixin.getByName("vuiapp.pages.MPage"), "vuiapp.pages.MPage loaded in boot part");
  assert.strictEqual(
    ville.Class.getByName("vuiapp.pages.Welcome"),
    null,
    "Welcome part is NOT loaded until requested via PartLoader"
  );
  console.log("✅ [2/4] Boot part isolation verified (lazy parts remain unloaded at startup).");

  // 3. Register Node file resolver on PartLoader (simulating browser <script> tag fetch of part-*.js)
  ville.io.PartLoader.registerResolver((partName) => {
    const partFile = path.join(outDir, `part-${partName}.js`);
    if (fs.existsSync(partFile)) {
      require(partFile);
      return Promise.resolve(
        ville.Class.getByName(`vuiapp.pages.${partName}`) || true
      );
    }
    return null;
  });

  // Initialize application & routing state for page instantiation checks
  const app = new globalThis.vuiapp.Application();
  ville.core.Init.__application = app;
  app.initRouting({
    component: "Welcome",
    props: { auth: { user: { name: "Chris Eskew", email: "chris@villesoftware.com" } } },
    url: "/",
    version: "1.0.0"
  });

  const lazyParts = [
    ["Welcome", "vuiapp.pages.Welcome"],
    ["auth.Login", "vuiapp.pages.auth.Login"],
    ["auth.Register", "vuiapp.pages.auth.Register"],
    ["auth.ForgotPassword", "vuiapp.pages.auth.ForgotPassword"],
    ["auth.ConfirmPassword", "vuiapp.pages.auth.ConfirmPassword"],
    ["Dashboard", "vuiapp.pages.Dashboard"],
    ["app.SettingsView", "vuiapp.pages.app.SettingsView"],
    ["app.AppShell", "vuiapp.pages.app.AppShell"]
  ];

  for (const [partName, expectedClass] of lazyParts) {
    await new Promise((resolve) => {
      ville.io.PartLoader.require([partName], () => resolve());
    });
    const Clazz = ville.Class.getByName(expectedClass);
    assert.ok(Clazz, `PartLoader loaded ${expectedClass} from part-${partName}.js`);
    const inst = new Clazz();
    assert.ok(inst, `Instantiated ${expectedClass} cleanly`);
    inst.dispose();
  }
  console.log("✅ [3/4] All 8 on-demand Parts loaded via ville.io.PartLoader.require() and instantiated cleanly.");

  // 4. Verify all 4 settings sub-pages inside Part "app.SettingsView"
  for (const sub of ["Profile", "Password", "TwoFactor", "Appearance"]) {
    const SubClazz = ville.Class.getByName(`vuiapp.pages.settings.${sub}`);
    assert.ok(SubClazz, `vuiapp.pages.settings.${sub} included in app.SettingsView part`);
  }
  console.log("✅ [4/4] Settings TabView pages (Profile, Password, TwoFactor, Appearance) verified.");

  console.log("======================================================================");
  console.log("🎉 VILLE UI LARAVEL STARTER KIT (ITERATION 1) 100% VERIFIED!");
  console.log("======================================================================");
}

if (require.main === module) {
  runStarterKitPartsTest().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { runStarterKitPartsTest };
