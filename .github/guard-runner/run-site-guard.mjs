#!/usr/bin/env node
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import YAML from "yaml";
import { startPreviewServer } from "./preview-server.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const ROOT_CONFIG = path.join(REPO_ROOT, "icestone-guard.yaml");

function parseCliArgs(argv) {
  const opts = {
    outDir: path.join(os.tmpdir(), "icestone-guard-out"),
    diffFile: undefined,
    targetUrl: process.env.ICESTONE_TARGET_URL || undefined,
    guardCli: process.env.ICESTONE_GUARD_CLI || undefined
  };
  for (let i = 2; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--out-dir" && argv[i + 1]) {
      opts.outDir = path.resolve(argv[++i]);
    } else if (arg === "--diff-file" && argv[i + 1]) {
      opts.diffFile = path.resolve(argv[++i]);
    } else if (arg === "--target-url" && argv[i + 1]) {
      opts.targetUrl = argv[++i];
    } else if (arg === "--guard-cli" && argv[i + 1]) {
      opts.guardCli = path.resolve(argv[++i]);
    }
  }
  return opts;
}

function runNodeCli(guardCli, args) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [guardCli, ...args], {
      cwd: REPO_ROOT,
      stdio: ["ignore", "pipe", "pipe"]
    });
    child.stdout.on("data", (chunk) => process.stdout.write(chunk));
    child.stderr.on("data", (chunk) => process.stderr.write(chunk));
    child.on("close", (code) => resolve(code ?? 1));
    child.on("error", () => resolve(1));
  });
}

function readGuardReport(outDir) {
  const reportPath = path.join(outDir, "guard-report.json");
  if (!fs.existsSync(reportPath)) {
    return null;
  }
  return JSON.parse(fs.readFileSync(reportPath, "utf8"));
}

function formatPassSummary(name, targetUrl, exitCode, report) {
  const findings = Array.isArray(report?.findings) ? report.findings : [];
  const p0 = findings.filter((f) => f.severity === "P0").length;
  const p1 = findings.filter((f) => f.severity === "P1").length;
  const info = findings.filter((f) => f.severity === "INFO").length;
  const duration = report?.duration_ms ?? 0;
  const egress = report?.egress_bytes_external ?? 0;
  return {
    name,
    targetUrl,
    exitCode,
    p0,
    p1,
    info,
    duration,
    egress,
    label: report?.status_code_label || "UNKNOWN"
  };
}

async function main() {
  const opts = parseCliArgs(process.argv);
  const guardCli = opts.guardCli ? path.resolve(opts.guardCli) : "";
  if (!guardCli || !fs.existsSync(guardCli)) {
    console.error(
      "ERROR: Icestone Guard CLI entrypoint not found. Pass --guard-cli <path> or set ICESTONE_GUARD_CLI."
    );
    process.exit(3);
  }

  console.log("==> Step 1: Validating root icestone-guard.yaml...");
  const validateStatus = await runNodeCli(guardCli, ["validate-config", "--config", ROOT_CONFIG]);
  if (validateStatus !== 0) {
    console.error(`Config validation failed with exit code ${validateStatus}.`);
    process.exit(validateStatus);
  }

  const rootConfig = YAML.parse(fs.readFileSync(ROOT_CONFIG, "utf8"));
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "icestone-site-guard-"));
  const apexConfigPath = path.join(tempDir, "apex.yaml");
  const kamipulseConfigPath = path.join(tempDir, "kamipulse.yaml");
  const apexOutDir = path.join(opts.outDir, "apex");
  const kamipulseOutDir = path.join(opts.outDir, "kamipulse");
  fs.mkdirSync(apexOutDir, { recursive: true });
  fs.mkdirSync(kamipulseOutDir, { recursive: true });

  const baseConfigFields = {
    version: rootConfig.version,
    project: rootConfig.project,
    base_url_env: rootConfig.base_url_env,
    auto_discover_routes: false,
    viewports: rootConfig.viewports,
    sticky_header_offset_px: rootConfig.sticky_header_offset_px
  };

  fs.writeFileSync(
    apexConfigPath,
    YAML.stringify({
      ...baseConfigFields,
      locales: ["en"],
      routes: { public: ["/", "/pilot/"] }
    }),
    "utf8"
  );

  fs.writeFileSync(
    kamipulseConfigPath,
    YAML.stringify({
      ...baseConfigFields,
      locales: rootConfig.locales || ["en", "ja", "ko", "zh-Hans", "zh-Hant"],
      routes: { public: ["/kamipulse/", "/kamipulse/support/", "/kamipulse/privacy/"] }
    }),
    "utf8"
  );

  const hasDiffFile = Boolean(opts.diffFile && fs.existsSync(opts.diffFile));
  const diffArgs = hasDiffFile ? ["--diff-file", opts.diffFile] : [];

  let previewHandle = null;
  let targetOrigin = opts.targetUrl ? opts.targetUrl.replace(/\/+$/, "") : "";

  try {
    if (!targetOrigin) {
      previewHandle = await startPreviewServer({
        repoDir: REPO_ROOT,
        host: "127.0.0.1",
        port: 4173
      });
      targetOrigin = previewHandle.baseUrl;
      console.log(`==> Preview server started on ${targetOrigin}`);
    }

    console.log("==> Pass 1: Apex English B2B Funnel (/, /pilot/)...");
    const apexExit = await runNodeCli(guardCli, [
      "run",
      "--config",
      apexConfigPath,
      "--target-url",
      targetOrigin,
      "--repo-dir",
      REPO_ROOT,
      "--out-dir",
      apexOutDir,
      "--format",
      "github-pr-markdown",
      ...diffArgs
    ]);

    console.log("==> Pass 2: 5-Locale KamiPulse Sub-Portal (/kamipulse/*)...");
    const kamipulseExit = await runNodeCli(guardCli, [
      "run",
      "--config",
      kamipulseConfigPath,
      "--target-url",
      `${targetOrigin}/kamipulse`,
      "--repo-dir",
      REPO_ROOT,
      "--out-dir",
      kamipulseOutDir,
      "--format",
      "github-pr-markdown",
      ...diffArgs
    ]);

    const apexReport = readGuardReport(apexOutDir);
    const kamipulseReport = readGuardReport(kamipulseOutDir);

    const summaries = [
      formatPassSummary("Apex English B2B Funnel", targetOrigin, apexExit, apexReport),
      formatPassSummary(
        "KamiPulse 5-Locale Sub-Portal",
        `${targetOrigin}/kamipulse`,
        kamipulseExit,
        kamipulseReport
      )
    ];

    const summaryLines = [
      "### Icestone Standing QA Guard Summary",
      "",
      "| Pass | Target | Status | Exit | P0 | P1 | INFO | Duration | Egress |",
      "| --- | --- | --- | --- | --- | --- | --- | --- | --- |"
    ];

    for (const s of summaries) {
      summaryLines.push(
        `| ${s.name} | \`${s.targetUrl}\` | ${s.label} | ${s.exitCode} | ${s.p0} | ${s.p1} | ${s.info} | ${s.duration}ms | ${s.egress}B |`
      );
    }

    summaryLines.push(
      "",
      "> **Static-Server vs GitHub Pages OWASP Header Nuance:** GitHub Pages CDN does not support custom HTTP response `_headers` files (only HTML `<meta>` tags and edge TLS/HSTS). The CI preview server injects standard OWASP response headers (CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) to validate browser security invariants against `EDGE_TLS_OWASP_SYMMETRY`.",
      ""
    );

    const summaryText = summaryLines.join("\n");
    console.log(`\n${summaryText}`);

    if (process.env.GITHUB_STEP_SUMMARY) {
      fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${summaryText}\n`, "utf8");
    }

    const blockingFindings = summaries.reduce((acc, s) => acc + s.p0 + s.p1, 0);
    if (apexExit !== 0 || kamipulseExit !== 0 || blockingFindings > 0) {
      console.error(
        `Standing QA Guard failed (apexExit=${apexExit}, kamipulseExit=${kamipulseExit}, blockingFindings=${blockingFindings}).`
      );
      process.exit(2);
    }
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
    if (previewHandle) {
      await previewHandle.close();
    }
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.stack ?? err.message : String(err));
  process.exit(2);
});
