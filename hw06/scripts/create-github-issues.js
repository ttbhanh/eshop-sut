#!/usr/bin/env node
/**
 * Create GitHub Issues from a bug JSON file using local GITHUB_TOKEN / GH_TOKEN.
 * Never hardcode tokens in this file.
 *
 * Usage:
 *   $env:GITHUB_TOKEN = "ghp_..."
 *   node hw06/scripts/create-github-issues.js hw06/api1-register/bugs-api1.json
 *   node hw06/scripts/create-github-issues.js hw06/api1-register/bugs-api1.json --dry-run
 */
const fs = require('fs');
const path = require('path');

const OWNER = 'faker26052005-lgtm';
const REPO = 'eshop-sut-hw06';
const BRANCH = 'main';

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const jsonArg = args.find((a) => !a.startsWith('--'));

if (!jsonArg) {
  console.error('Usage: node hw06/scripts/create-github-issues.js <bugs.json> [--dry-run]');
  process.exit(1);
}

const repoRoot = path.resolve(__dirname, '..', '..');
const bugsPath = path.resolve(process.cwd(), jsonArg);
const bugs = JSON.parse(fs.readFileSync(bugsPath, 'utf8'));

const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
if (!dryRun && !token) {
  console.error('Error: GITHUB_TOKEN or GH_TOKEN environment variable is not set.');
  console.error('Set it locally in PowerShell before running: $env:GITHUB_TOKEN = "your_token"');
  process.exit(1);
}

function buildBody(bug) {
  const stepsText = bug.steps.map((s, idx) => `${idx + 1}. ${s}`).join('\n');
  const shots = Array.isArray(bug.screenshots)
    ? bug.screenshots
    : bug.screenshot
      ? [bug.screenshot]
      : [];

  let screenshotSection = '';
  if (shots.length > 0) {
    const lines = shots.map((relPath, idx) => {
      const absImg = path.resolve(repoRoot, relPath);
      const rawUrl = `https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}/${relPath.replace(/\\/g, '/')}`;
      const label = shots.length > 1 ? `${bug.id} Evidence (${idx + 1}/${shots.length})` : `${bug.id} Evidence`;
      return fs.existsSync(absImg)
        ? `![${label}](${rawUrl})`
        : `*(Pending screenshot upload: \`${relPath}\` — push file to GitHub or drag-and-drop image here)*`;
    });
    screenshotSection = `\n### Screenshot Evidence\n${lines.join('\n\n')}\n`;
  }

  return [
    `**Bug ID:** \`${bug.id}\``,
    `**Severity:** \`${bug.severity.toUpperCase()}\``,
    `**Requirement:** \`${bug.requirement}\``,
    `**Detected By Test Cases:** \`${bug.testCases}\``,
    '',
    '### Steps to Reproduce',
    stepsText,
    '',
    '### Expected Result',
    bug.expected,
    '',
    '### Actual Result',
    bug.actual,
    '',
    '### Root Cause',
    bug.rootCause,
    screenshotSection
  ].join('\n');
}

async function ghRequest(endpoint, method = 'GET', body = null) {
  const res = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}${endpoint}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'eshop-hw06-issue-creator'
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch { data = text; }
  return { status: res.status, ok: res.ok, data };
}

async function main() {
  if (dryRun) {
    console.log(`[DRY-RUN] Loaded ${bugs.length} bugs from ${jsonArg} for ${OWNER}/${REPO}`);
    for (const b of bugs) {
      console.log('---');
      console.log('TITLE:', b.title);
      console.log('LABELS:', (b.labels || []).join(', '));
      console.log(buildBody(b));
    }
    return;
  }

  // Fetch existing issues to avoid duplicate creation by Bug ID prefix
  const existingRes = await ghRequest('/issues?state=all&per_page=100');
  if (!existingRes.ok) {
    console.error('Failed to list existing issues:', existingRes.status, existingRes.data);
    process.exit(1);
  }
  const existingTitles = existingRes.data.map((i) => i.title);

  const created = [];
  for (const bug of bugs) {
    const duplicate = existingTitles.find((t) => t.startsWith(`[${bug.id}]`));
    if (duplicate) {
      console.log(`[SKIP] Already exists: ${duplicate}`);
      continue;
    }

    const res = await ghRequest('/issues', 'POST', {
      title: bug.title,
      body: buildBody(bug),
      labels: bug.labels || ['bug']
    });

    if (res.ok) {
      console.log(`[CREATED] #${res.data.number} ${bug.id} -> ${res.data.html_url}`);
      created.push({ id: bug.id, number: res.data.number, url: res.data.html_url });
    } else {
      console.error(`[ERROR] ${bug.id}: HTTP ${res.status}`, res.data);
    }
  }

  if (created.length > 0) {
    const outPath = path.join(path.dirname(bugsPath), 'created-issues.json');
    fs.writeFileSync(outPath, JSON.stringify(created, null, 2), 'utf8');
    console.log(`Saved created issue URLs to ${outPath}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
