#!/usr/bin/env node
"use strict";
/**
 * tools/build-vuiapp-parts.js — Iteration 1 Parts & Single-CSS Builder for Ville UI Laravel Starter Kit
 *
 * Reads `resources/vuiapp/compile.json` and emits:
 *  1. Single bundled CSS stylesheet:
 *     - `public/compiled/source/vuiapp/villeui.css` (copied from `@villeui/core` `dist/villeui.css`)
 *  2. `boot` Entry Bundle (`public/compiled/source/vuiapp/index.js`):
 *     - `@villeui/core` Path B runtime (`237` classes, `0 qx.*` files)
 *     - Merged `compile.json` environment map (`qx.$$environment`)
 *     - Qooxdoo-compatible `qx.$$loader.parts` & `qx.$$loader.packages` manifest
 *       mapping all 9 Parts defined in `compile.json` (`boot`, `Welcome`, `Dashboard`,
 *       `app.AppShell`, `auth.Login`, `auth.Register`, `auth.ForgotPassword`,
 *       `auth.ConfirmPassword`, `app.SettingsView`)
 *     - Transpiled `boot` part classes (`vuiapp.pages.MPage`, `vuiapp.Routing`,
 *       `vuiapp.components.LogoAnchor`, `vuiapp.Application`)
 *     - Automatic `DOMContentLoaded` bootstrap calling `ville.core.Init.ready()`
 *  3. On-Demand Part Bundles (`public/compiled/source/vuiapp/part-<PartName>.js`):
 *     - Loaded dynamically by `ville.io.PartLoader.require([partName], callback, self)`
 */

const fs = require("fs");
const path = require("path");

const PROJECT_ROOT = path.resolve(__dirname, "..");
const VUIAPP_DIR = path.join(PROJECT_ROOT, "resources/vuiapp");
const COMPILE_JSON_PATH = path.join(VUIAPP_DIR, "compile.json");
const SOURCE_CLASS_DIR = path.join(VUIAPP_DIR, "source/class");

const VILLE_CORE_DIST_CANDIDATES = [
  path.join(PROJECT_ROOT, "node_modules/@villeui/core/dist"),
  path.resolve(PROJECT_ROOT, "../ville/dist"),
  path.resolve(PROJECT_ROOT, "../../Documents/My Projects/villesoftware/ville/dist")
];

const VILLE_CORE_REPO_CANDIDATES = [
  path.resolve(PROJECT_ROOT, "../ville"),
  path.resolve(PROJECT_ROOT, "../../Documents/My Projects/villesoftware/ville")
];

function resolveAndEnsureVilleCoreDist() {
  for (const distDir of VILLE_CORE_DIST_CANDIDATES) {
    if (
      fs.existsSync(path.join(distDir, "index.cjs")) &&
      fs.existsSync(path.join(distDir, "villeui.css"))
    ) {
      return distDir;
    }
  }

  for (const rootDir of VILLE_CORE_REPO_CANDIDATES) {
    const builderPath = path.join(rootDir, "tools/build-core-package.js");
    const distDir = path.join(rootDir, "dist");
    if (fs.existsSync(builderPath)) {
      const prevCwd = process.cwd();
      try {
        process.chdir(rootDir);
        const { buildCorePackage } = require(builderPath);
        buildCorePackage();
      } finally {
        process.chdir(prevCwd);
      }
      return distDir;
    }
  }

  throw new Error(
    `Could not locate @villeui/core dist. Run "npm install" first. Checked: ${VILLE_CORE_DIST_CANDIDATES.join(", ")}`
  );
}

function walkClassesInDir(dir, prefix = "vuiapp", out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      walkClassesInDir(full, `${prefix}.${ent.name}`, out);
    } else if (ent.name.endsWith(".js") && ent.name !== "__init__.js") {
      const base = ent.name.slice(0, -3);
      out.push(`${prefix}.${base}`);
    }
  }
  return out;
}

function expandPartClassPatterns(patterns, allClasses) {
  const matched = [];
  for (const pattern of patterns || []) {
    if (pattern.endsWith(".*")) {
      const prefix = pattern.slice(0, -1); // keep trailing dot
      for (const cls of allClasses) {
        if (cls.startsWith(prefix) && !matched.includes(cls)) {
          matched.push(cls);
        }
      }
    } else if (allClasses.includes(pattern) && !matched.includes(pattern)) {
      matched.push(pattern);
    }
  }
  return matched;
}

function buildVuiAppParts(targetMode = "source") {
  const compileConfig = JSON.parse(fs.readFileSync(COMPILE_JSON_PATH, "utf8"));
  const appConfig = compileConfig.applications[0];
  const appName = appConfig.name || "vuiapp";

  const outDir = path.join(PROJECT_ROOT, "public/compiled", targetMode, appName);
  fs.mkdirSync(outDir, { recursive: true });

  const villeDistDir = resolveAndEnsureVilleCoreDist();

  // 1. Copy single bundled CSS file (`villeui.css`)
  const cssSrcPath = path.join(villeDistDir, "villeui.css");
  const cssOutPath = path.join(outDir, "villeui.css");
  fs.copyFileSync(cssSrcPath, cssOutPath);

  const publicCssDir = path.join(PROJECT_ROOT, "public/css");
  fs.mkdirSync(publicCssDir, { recursive: true });
  fs.copyFileSync(cssSrcPath, path.join(publicCssDir, "villeui.css"));

  // 2. Discover all `vuiapp.*` classes & resolve Part memberships from `compile.json`
  const allAppClasses = walkClassesInDir(path.join(SOURCE_CLASS_DIR, "vuiapp"), "vuiapp");
  const partsConfig = appConfig.parts || {};
  const partMap = {};
  const loaderParts = {};
  const loaderPackages = {};
  let pkgCounter = 0;

  const buildStamp = Date.now();
  for (const [partName, partDef] of Object.entries(partsConfig)) {
    const expanded = expandPartClassPatterns(partDef.include || [], allAppClasses);
    partMap[partName] = expanded;
    const pkgId = String(pkgCounter++);
    loaderParts[partName] = [pkgId];
    if (partName === "boot") {
      loaderPackages[pkgId] = {
        uris: [`/compiled/${targetMode}/${appName}/index.js?v=${buildStamp}`]
      };
    } else {
      loaderPackages[pkgId] = {
        uris: [`/compiled/${targetMode}/${appName}/part-${partName}.js?v=${buildStamp}`]
      };
    }
  }

  // 3. Emit each non-boot Part file (`part-<PartName>.js`)
  const emittedParts = [];
  for (const [partName, classNames] of Object.entries(partMap)) {
    if (partName === "boot") continue;
    const chunks = [
      `/* Ville UI Part Bundle: "${partName}" (${classNames.join(", ")}) */`
    ];
    for (const clsName of classNames) {
      const relPath = clsName.replace(/\./g, "/") + ".js";
      const fullPath = path.join(SOURCE_CLASS_DIR, relPath);
      const src = fs.readFileSync(fullPath, "utf8");
      chunks.push(`/* === ${clsName} === */\n${src}`);
    }
    const partFilename = `part-${partName}.js`;
    fs.writeFileSync(path.join(outDir, partFilename), chunks.join("\n\n") + "\n", "utf8");
    emittedParts.push({ partName, filename: partFilename, classes: classNames });
  }

  // 4. Emit `boot` bundle (`index.js`) containing `@villeui/core` + environment + loader manifest + boot classes
  const mergedEnv = Object.assign(
    {},
    compileConfig.environment || {},
    appConfig.environment || {},
    {
      "qx.application": appConfig.class || "vuiapp.Application",
      "qx.theme": appConfig.theme || "ville.theme.ville.Theme"
    }
  );

  const coreCjsRaw = fs.readFileSync(path.join(villeDistDir, "index.cjs"), "utf8");
  const coreBrowserSafe = coreCjsRaw.replace(
    /\nmodule\.exports\s*=\s*\{[\s\S]*?\};\s*$/m,
    "\n"
  );

  const bootClasses = (partMap.boot || []).slice().sort((a, b) => {
    const weight = (n) =>
      n.endsWith(".MPage")
        ? 0
        : n.endsWith(".Routing")
        ? 1
        : n.includes(".components.")
        ? 2
        : 3;
    return weight(a) - weight(b);
  });

  const bootClassChunks = bootClasses.map((clsName) => {
    const relPath = clsName.replace(/\./g, "/") + ".js";
    const fullPath = path.join(SOURCE_CLASS_DIR, relPath);
    return `/* === ${clsName} (Part: boot) === */\n${fs.readFileSync(fullPath, "utf8")}`;
  });

  const indexJs = [
    `/* Ville UI Laravel Starter Kit (Iteration 1 — Parts-Based, No SSR, Single Bundled CSS) */`,
    `(function () {`,
    `  var g = typeof globalThis !== "undefined" ? globalThis : window;`,
    `  g.qx = g.qx || {};`,
    `  g.ville = g.ville || {};`,
    `  g.qx.$$environment = Object.assign({}, g.qx.$$environment || {}, ${JSON.stringify(mergedEnv, null, 2)});`,
    `  g.ville.$$environment = g.qx.$$environment;`,
    `  g.qx.$$loader = {`,
    `    parts: ${JSON.stringify(loaderParts, null, 2)},`,
    `    packages: ${JSON.stringify(loaderPackages, null, 2)},`,
    `    decodeUris: function (uris) { return uris; }`,
    `  };`,
    `})();`,
    coreBrowserSafe,
    ...bootClassChunks,
    `(function () {`,
    `  if (typeof document !== "undefined") {`,
    `    var startApp = function () {`,
    `      if (globalThis.ville && globalThis.ville.core && globalThis.ville.core.Init) {`,
    `        globalThis.ville.core.Init.ready();`,
    `      }`,
    `    };`,
    `    if (document.readyState === "loading") {`,
    `      document.addEventListener("DOMContentLoaded", startApp, { once: true });`,
    `    } else {`,
    `      startApp();`,
    `    }`,
    `  }`,
    `})();`,
    ``
  ].join("\n\n");

  fs.writeFileSync(path.join(outDir, "index.js"), indexJs, "utf8");

  console.log(
    `✅ [Ville UI Starter Kit — ${targetMode}] Emitted single bundled CSS (${path.relative(PROJECT_ROOT, cssOutPath)})`
  );
  console.log(
    `✅ [Ville UI Starter Kit — ${targetMode}] Emitted boot bundle (index.js: ${bootClasses.length} boot classes + @villeui/core)`
  );
  console.log(
    `✅ [Ville UI Starter Kit — ${targetMode}] Emitted ${emittedParts.length} lazy-loaded Parts from compile.json: ${emittedParts.map((p) => `${p.partName} (${p.classes.length})`).join(", ")}`
  );

  return {
    outDir,
    cssOutPath,
    bootClasses,
    emittedParts,
    loaderParts
  };
}

if (require.main === module) {
  const mode = process.argv.includes("--build") ? "build" : "source";
  buildVuiAppParts(mode);
}

module.exports = { buildVuiAppParts };
