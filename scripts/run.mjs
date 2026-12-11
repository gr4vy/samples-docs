#!/usr/bin/env node
/**
 * Runs each guide's scenario in each server SDK against a sandbox instance.
 *
 * Every SDK runs in its official Docker image, so you need Docker and Node 24, not six toolchains.
 *
 * Environment:
 *   GR4VY_ID                 sandbox instance ID; replaces the "example" placeholder in each sample
 *   GR4VY_PRIVATE_KEY        PEM private key of an API key pair on that instance, or
 *   GR4VY_PRIVATE_KEY_PATH   path to that key
 *
 * Usage:
 *   node scripts/run.mjs                          # every guide, every SDK
 *   node scripts/run.mjs --lang go --guide embed  # one SDK, one guide
 */

import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { parseArgs } from "node:util";

const ROOT = path.join(import.meta.dirname, "..");

export const LANGS = {
  csharp: {
    ext: "cs",
    image: "mcr.microsoft.com/dotnet/sdk:10.0",
    env: { DOTNET_CLI_HOME: "/w/.home", NUGET_PACKAGES: "/w/.nuget", DOTNET_CLI_TELEMETRY_OPTOUT: "1", DOTNET_NOLOGO: "1" },
    install: "dotnet restore",
    run: "dotnet run --no-restore --",
  },
  go: {
    ext: "go",
    image: "golang:1.26",
    env: { GOMODCACHE: "/w/.cache/mod", GOCACHE: "/w/.cache/build" },
    install: "go mod download",
    run: "go run sample.go",
  },
  java: {
    ext: "java",
    image: "maven:3-eclipse-temurin-21",
    install: "mvn -q -B -Dmaven.repo.local=.m2 dependency:build-classpath -Dmdep.outputFile=classpath.txt",
    run: 'java -cp "$(cat classpath.txt)" sample.java',
  },
  php: {
    ext: "php",
    image: "composer:2",
    install: "composer install --no-interaction --no-progress --quiet",
    run: "php sample.php",
  },
  python: {
    ext: "py",
    image: "python:3.13-slim",
    env: { PYTHONPATH: "/w/.deps" },
    install: "pip install --quiet --disable-pip-version-check --target .deps -r requirements.txt",
    run: "python sample.py",
  },
  typescript: {
    ext: "ts",
    image: "node:24",
    install: "npm install --no-audit --no-fund --silent",
    check: "npx tsc --noEmit",
    run: "node sample.ts",
  },
};

const { values: opts } = parseArgs({
  options: { lang: { type: "string" }, guide: { type: "string" } },
});

const id = process.env.GR4VY_ID;
const key = process.env.GR4VY_PRIVATE_KEY_PATH
  ? fs.readFileSync(process.env.GR4VY_PRIVATE_KEY_PATH, "utf8")
  : process.env.GR4VY_PRIVATE_KEY;
if (!id || !key) {
  console.error("Set GR4VY_ID and GR4VY_PRIVATE_KEY (or GR4VY_PRIVATE_KEY_PATH).");
  process.exit(2);
}

const langs = opts.lang ? [opts.lang] : Object.keys(LANGS);
const guides = opts.guide
  ? [opts.guide]
  : fs.readdirSync(ROOT).filter((d) => fs.existsSync(path.join(ROOT, d, "scenario.json")));
for (const lang of langs) if (!LANGS[lang]) throw new Error(`Unknown language: ${lang}`);

const uid = os.platform() === "linux" ? [`--user`, `${process.getuid()}:${process.getgid()}`] : [];

const docker = (lang, command, args = []) => {
  const cfg = LANGS[lang];
  const env = { HOME: "/w/.home", ...cfg.env };
  return spawnSync(
    "docker",
    [
      "run", "--rm", ...uid,
      "-v", `${path.join(ROOT, "runners", lang)}:/w`, "-w", "/w",
      ...Object.entries(env).flatMap(([k, v]) => ["-e", `${k}=${v}`]),
      cfg.image, "sh", "-c", `${command} "$@"`, "sh", ...args,
    ],
    { encoding: "utf8" },
  );
};

const show = (res) => `${res.stdout}${res.stderr}`.trim();
const fill = (text, vars) => text.replace(/\{(\w+)\}/g, (_, name) => vars[name]);

let failed = 0;
for (const lang of langs) {
  const cfg = LANGS[lang];
  const dir = path.join(ROOT, "runners", lang);
  const sample = path.join(dir, `sample.${cfg.ext}`);
  const keyFile = path.join(dir, "private_key.pem");
  fs.mkdirSync(path.join(dir, ".home"), { recursive: true });
  fs.writeFileSync(keyFile, key, { mode: 0o600 });
  try {
    const install = docker(lang, cfg.install);
    if (install.status !== 0) throw new Error(`install failed\n${show(install)}`);

    for (const guide of guides) {
      const steps = JSON.parse(fs.readFileSync(path.join(ROOT, guide, "scenario.json"), "utf8"));
      const vars = {};
      for (const step of steps) {
        const label = `${lang} ${guide}/${step.sample || step.script}`;
        const args = (step.args || []).map((a) => fill(a, vars));
        let res;
        if (step.sample) {
          const source = fs.readFileSync(path.join(ROOT, guide, step.sample, `sample.${cfg.ext}`), "utf8");
          fs.writeFileSync(sample, source.replace(/(["'])example\1/g, `$1${id}$1`));
          if (cfg.check) {
            const check = docker(lang, cfg.check);
            if (check.status !== 0) throw new Error(`${label}: type check failed\n${show(check)}`);
          }
          res = docker(lang, cfg.run, args);
        } else {
          res = spawnSync("node", [path.join(ROOT, "scripts", `${step.script}.mjs`), ...args], { encoding: "utf8" });
        }
        const out = show(res);
        const match = out.match(new RegExp(step.match));
        if (res.status !== 0 || !match) throw new Error(`${label}: expected /${step.match}/ (exit ${res.status})\n${out}`);
        if (step.capture) vars[step.capture] = match[0];
        console.log(`✓ ${label}: ${match[0].length > 60 ? `${match[0].slice(0, 57)}...` : match[0]}`);
      }
    }
  } catch (err) {
    failed++;
    console.error(`✗ ${lang}: ${err.message}`);
  } finally {
    fs.rmSync(keyFile, { force: true });
    fs.rmSync(sample, { force: true });
  }
}

if (failed) {
  console.error(`${failed} of ${langs.length} SDK(s) failed.`);
  process.exit(1);
}
console.log(`All samples passed in ${langs.length} SDK(s).`);
