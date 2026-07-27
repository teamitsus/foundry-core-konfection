import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const mode = process.argv[2] ?? "all";
const validModes = new Set(["all", "structure", "boundaries"]);

if (!validModes.has(mode)) {
  console.error(`Unknown validation mode: ${mode}`);
  process.exit(2);
}

const errors = [];
const notes = [];
const ignoredDirectories = new Set([".git", "node_modules", "dist", "build", ".next", "coverage"]);

function toPosix(value) {
  return value.split(path.sep).join("/");
}

function walk(directory, relative = "") {
  const entries = fs.readdirSync(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    if (entry.isDirectory() && ignoredDirectories.has(entry.name)) {
      continue;
    }

    const absolute = path.join(directory, entry.name);
    const childRelative = toPosix(path.join(relative, entry.name));

    if (entry.isDirectory()) {
      files.push(...walk(absolute, childRelative));
    } else if (entry.isFile()) {
      files.push(childRelative);
    }
  }

  return files;
}

const files = walk(root).sort();
const fileSet = new Set(files);

function absolute(relativePath) {
  return path.join(root, ...relativePath.split("/"));
}

function readText(relativePath) {
  const bytes = fs.readFileSync(absolute(relativePath));

  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    errors.push(`${relativePath}: file is not valid UTF-8`);
    return "";
  }
}

function addError(message) {
  errors.push(message);
}

function requireFiles(requiredFiles) {
  for (const requiredFile of requiredFiles) {
    if (!fileSet.has(requiredFile)) {
      addError(`Missing required file: ${requiredFile}`);
    }
  }
}

function parseCsv(input, relativePath) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;

  for (let index = 0; index < input.length; index += 1) {
    const character = input[index];

    if (quoted) {
      if (character === '"' && input[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        field += character;
      }
      continue;
    }

    if (character === '"') {
      quoted = true;
    } else if (character === ",") {
      row.push(field);
      field = "";
    } else if (character === "\n") {
      row.push(field.replace(/\r$/, ""));
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += character;
    }
  }

  if (quoted) {
    addError(`${relativePath}: unterminated quoted CSV field`);
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.replace(/\r$/, ""));
    rows.push(row);
  }

  return rows.filter((candidate) => candidate.some((value) => value.length > 0));
}

function validateTaskRegister(relativePath) {
  const rows = parseCsv(readText(relativePath), relativePath);

  if (rows.length < 2) {
    addError(`${relativePath}: task register has no task rows`);
    return;
  }

  const headers = rows[0].map((header) => header.replace(/^\uFEFF/, ""));
  const requiredHeaders = [
    "id",
    "workstream",
    "task",
    "status",
    "priority",
    "owner",
    "dependency",
    "deadline",
    "completion_criteria",
  ];

  if (headers.join(",") !== requiredHeaders.join(",")) {
    addError(
      `${relativePath}: expected headers ${requiredHeaders.join(",")}; received ${headers.join(",")}`,
    );
    return;
  }

  const allowedStatuses = new Set(["open", "in_progress", "blocked", "review", "done"]);
  const allowedPriorities = new Set(["low", "medium", "high", "critical"]);
  const objects = rows.slice(1).map((values, rowIndex) => {
    if (values.length !== headers.length) {
      addError(
        `${relativePath}:${rowIndex + 2}: expected ${headers.length} columns; received ${values.length}`,
      );
    }
    return Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""]));
  });

  const ids = new Set();

  for (const task of objects) {
    if (!task.id || ids.has(task.id)) {
      addError(`${relativePath}: missing or duplicate task id "${task.id}"`);
    }
    ids.add(task.id);

    for (const fieldName of [
      "workstream",
      "task",
      "status",
      "priority",
      "owner",
      "deadline",
      "completion_criteria",
    ]) {
      if (!task[fieldName]?.trim()) {
        addError(`${relativePath}:${task.id || "unknown"}: ${fieldName} is required`);
      }
    }

    if (!allowedStatuses.has(task.status)) {
      addError(`${relativePath}:${task.id}: unsupported status "${task.status}"`);
    }

    if (!allowedPriorities.has(task.priority)) {
      addError(`${relativePath}:${task.id}: unsupported priority "${task.priority}"`);
    }
  }

  for (const task of objects) {
    const dependencies = task.dependency
      .split("|")
      .map((dependency) => dependency.trim())
      .filter(Boolean);

    for (const dependency of dependencies) {
      if (!ids.has(dependency)) {
        addError(`${relativePath}:${task.id}: unknown dependency "${dependency}"`);
      }
    }
  }
}

function validateJsonFiles() {
  for (const relativePath of files.filter((candidate) => candidate.endsWith(".json"))) {
    try {
      JSON.parse(readText(relativePath));
    } catch (error) {
      addError(`${relativePath}: invalid JSON (${error.message})`);
    }
  }
}

function validateMarkdownLinks() {
  const linkPattern = /\[[^\]]+\]\(([^)]+)\)/g;

  for (const relativePath of files.filter((candidate) => candidate.endsWith(".md"))) {
    const content = readText(relativePath);
    let match;

    while ((match = linkPattern.exec(content)) !== null) {
      let target = match[1].trim();

      if (/^(https?:|mailto:|#)/i.test(target)) {
        continue;
      }

      target = target.replace(/^<|>$/g, "").split("#")[0].split("?")[0];
      if (!target) {
        continue;
      }

      try {
        target = decodeURIComponent(target);
      } catch {
        addError(`${relativePath}: link target is not valid URL encoding (${target})`);
        continue;
      }

      const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(relativePath), target));
      if (!fileSet.has(resolved)) {
        addError(`${relativePath}: missing local link target "${target}"`);
      }
    }
  }
}

function validateLocaleParity() {
  const localeFiles = (locale) =>
    new Set(
      files
        .filter((candidate) => candidate.startsWith(`content/${locale}/`) && candidate.endsWith(".md"))
        .map((candidate) => candidate.slice(`content/${locale}/`.length)),
    );

  const turkish = localeFiles("tr");
  const english = localeFiles("en");

  for (const relativePath of turkish) {
    if (!english.has(relativePath)) {
      addError(`Missing English locale peer for content/tr/${relativePath}`);
    }
  }

  for (const relativePath of english) {
    if (!turkish.has(relativePath)) {
      addError(`Missing Turkish locale peer for content/en/${relativePath}`);
    }
  }

  for (const relativePath of files.filter((candidate) => candidate.startsWith("content/"))) {
    if (/\bcore konfection\b/i.test(readText(relativePath))) {
      addError(`${relativePath}: consumer content must use "core", not "core konfection"`);
    }
  }
}

function validateDigitalExample() {
  const relativePath = "data/digital-edition.example.json";
  if (!fileSet.has(relativePath)) {
    return;
  }

  const fixture = JSON.parse(readText(relativePath));

  if (fixture.environment === "production") {
    addError(`${relativePath}: production fixtures are not allowed`);
  }
  if (fixture.entitlement?.transferability !== "disabled") {
    addError(`${relativePath}: transferability must remain disabled`);
  }
  if (fixture.collectible?.on_chain !== null) {
    addError(`${relativePath}: the reference fixture must remain off-chain`);
  }
  if (fixture.privacy?.contains_personal_data !== false) {
    addError(`${relativePath}: fixture must explicitly contain no personal data`);
  }
}

function validateStructure() {
  requireFiles([
    "AGENTS.md",
    "CODEX_HANDOFF.md",
    "DECISIONS.md",
    "README.md",
    "ROADMAP.md",
    "data/digital-workstream-tasks.csv",
    "data/task-register.csv",
    "data/digital-edition.example.json",
    "data/schemas/digital-edition.schema.json",
    "docs/funding/campaign-readiness-checklist.md",
    "docs/legal/redeemable-digital-edition-questions.md",
    "docs/web3/api-boundaries.md",
    "docs/web3/off-chain-reference-architecture.md",
    "docs/web3/redemption-state-machine.md",
  ]);

  for (const relativePath of files) {
    if (/\.(md|json|csv|ya?ml|mjs|example)$/.test(relativePath) || relativePath === ".gitignore") {
      readText(relativePath);
    }
  }

  validateJsonFiles();
  validateMarkdownLinks();
  validateLocaleParity();
  validateTaskRegister("data/task-register.csv");
  validateTaskRegister("data/digital-workstream-tasks.csv");
  validateDigitalExample();
  notes.push(`Structure checked across ${files.length} repository files`);
}

function validateWorkflowSafety(relativePath, content) {
  const disallowedWorkflowPatterns = [
    [/\bpull_request_target\s*:/, "pull_request_target is not allowed"],
    [/\bid-token\s*:\s*write\b/, "OIDC write permission is not allowed"],
    [/\bcontents\s*:\s*write\b/, "contents write permission is not allowed"],
    [/\bpackages\s*:\s*write\b/, "packages write permission is not allowed"],
    [/\bsecrets\.[A-Za-z0-9_]+\b/, "workflows must not consume repository secrets"],
    [/\benvironment\s*:\s*production\b/i, "production environments are not allowed"],
    [/\b(?:hardhat|forge|truffle)\b[^\n]*(?:deploy|broadcast)/i, "contract deployment is not allowed"],
    [/\b(?:npm|pnpm|yarn)\s+(?:run\s+)?deploy\b/i, "deployment commands are not allowed"],
  ];

  for (const [pattern, message] of disallowedWorkflowPatterns) {
    if (pattern.test(content)) {
      addError(`${relativePath}: ${message}`);
    }
  }

  if (!/\bpermissions\s*:\s*\r?\n\s+contents\s*:\s*read\b/.test(content)) {
    addError(`${relativePath}: workflow must declare read-only contents permission`);
  }
}

function validateBoundaries() {
  const forbiddenExactFiles = [
    ".env",
    ".github/FUNDING.yml",
    "foundry.toml",
    "hardhat.config.js",
    "hardhat.config.ts",
    "truffle-config.js",
    "anchor.toml",
  ];

  for (const relativePath of forbiddenExactFiles) {
    if (fileSet.has(relativePath)) {
      addError(`Blocked production-capable file is present: ${relativePath}`);
    }
  }

  for (const relativePath of files) {
    if (
      relativePath.startsWith("deployments/production/") ||
      relativePath.startsWith("infrastructure/production/")
    ) {
      addError(`Production infrastructure is not allowed: ${relativePath}`);
    }
  }

  const workflows = files.filter(
    (candidate) =>
      candidate.startsWith(".github/workflows/") &&
      (candidate.endsWith(".yml") || candidate.endsWith(".yaml")),
  );

  for (const workflow of workflows) {
    validateWorkflowSafety(workflow, readText(workflow));
  }

  const credentialPatterns = [
    /\bgh[pousr]_[A-Za-z0-9]{20,}\b/,
    /\bsk-(?:live|proj)-[A-Za-z0-9_-]{12,}\b/,
    /\bAKIA[A-Z0-9]{16}\b/,
    /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  ];

  for (const relativePath of files) {
    const content = readText(relativePath);
    for (const pattern of credentialPatterns) {
      if (pattern.test(content)) {
        addError(`${relativePath}: possible committed credential`);
      }
    }
  }

  const prohibitedClaims = [
    /\bguaranteed (?:return|profit|appreciation)\b/i,
    /\binvestment opportunity\b/i,
    /\bprofit share\b/i,
    /\brevenue share\b/i,
    /\bresale value will\b/i,
  ];

  for (const relativePath of files.filter((candidate) => candidate.startsWith("content/"))) {
    const content = readText(relativePath);
    for (const pattern of prohibitedClaims) {
      if (pattern.test(content)) {
        addError(`${relativePath}: prohibited financial claim in customer content`);
      }
    }
  }

  if (!fileSet.has(".github/FUNDING.yml.example")) {
    addError("Missing inactive funding example: .github/FUNDING.yml.example");
  }

  notes.push(`Digital boundaries checked across ${workflows.length} workflow files`);
}

if (mode === "all" || mode === "structure") {
  validateStructure();
}

if (mode === "all" || mode === "boundaries") {
  validateBoundaries();
}

if (errors.length > 0) {
  console.error(`Repository validation failed with ${errors.length} error(s):`);
  for (const error of errors) {
    console.error(`- ${error}`);
  }
  process.exit(1);
}

for (const note of notes) {
  console.log(note);
}
console.log(`Repository validation passed (${mode})`);
