---
name: eshop-api-test-generator
description: Fully autonomous end-to-end AI API test generator for EShop (Spec Parse -> Step-by-Step Generate -> Critic Self-Audit -> Adversarial Extend -> Postman/Newman Execute -> Headless Screenshot -> Local Root-Cause Bug Report) with zero human intervention and zero external token dependencies.
---

# EShop Autonomous API Test Generator Skill (`HW06-AI`, Local-Only Output)

When invoked for an EShop endpoint (`target_endpoint`, `student_id`), execute the **entire 5-phase pipeline automatically from start to finish on localhost**, outputting all test suites, Newman reports, screenshots, and bug reports locally without pausing for user input or requiring any GitHub token.

## Non-Negotiable Execution Rules
1. **Do NOT Pause Mid-Run:** Complete Spec Analysis, Generate, Self-Audit, Extend, Postman/Newman Execution, Headless Screenshots, Local Bug Reporting, and Audit Logging in one autonomous execution.
2. **`README.md` is the Sole Source of Truth:** Never invent limits absent from `README.md` (e.g., max field lengths, `stock` counts, or `percent <= 100` caps).
3. **Strict Black-Box Ordering:** Do **NOT** read `backend/server.js` during Phases 1–4. Only read `backend/server.js` in Phase 5 after Newman execution completes to diagnose root causes of observed failures.
4. **Local-Only Reporting (Zero Token Dependency):** Output all reports (`01`–`09-*.md`, `bugs.json`, `newman-*.html`) and screenshot PNGs locally under `hw06/`. Do not call GitHub APIs, require `GITHUB_TOKEN`, or push to remote.
5. **Preserve Clean DB State:** Always run `git checkout -- backend/database.sqlite` after test execution. Append every completed run to `hw06/reports/ai-audit-report.md`.

---

## Autonomous Pipeline Steps

### Phase 1 — Black-Box Spec Extraction
1. Read the target endpoint in `api_specification.md`, matching `FR-*` and `SEC-*` rules in `README.md`, and entity schema in `backend/database.js`.
2. Write `01-spec-analysis.md` listing exact constraints and explicit *Spec Gaps* (e.g., `200` vs `201`, undocumented case sensitivity).

### Phase 2 — Step-by-Step Test Synthesis (`>= 35` Test Cases)
Run four focused generation passes sequentially and write `02`–`06` Markdown files:
1. **Domain Partitions & BVA (`02-domain-partitions.md`):** Enforce Single-Fault Assumption; separate `null`, `""`, whitespace, wrong-type, and boundary cases.
2. **State Transitions (`03-state-transitions.md`):** Pre-state → Action → Post-state chains including follow-up `GET` persistence checks and invalid-payload atomicity checks.
3. **Security (`04-security.md`):** JWT auth (`SEC-02`), RBAC `role='admin'` (`FR-12`/`SEC-03`), Stored XSS (`SEC-04`, using dynamic `{{ts}}`), SQLi (`SEC-05`), IDOR, Mass Assignment, Object Injection.
4. **Schema Validation & Aggregation (`05-schema-validation.md`, `06-generated-test-suite.md`):** Response contracts, `Content-Type`, no sensitive field/stack-trace leaks, `X-Student-Id` header compatibility.

### Phase 3 — Autonomous Critic Self-Audit & Adversarial Extend
1. **Internal Critic Loop (`07-audit-review.md`):** Re-verify every generated TC strictly against `README.md` (`VALID` / `INVALID` / `INCOMPLETE`). Automatically fix every `INVALID` (invented limit) and `INCOMPLETE` (bundled variants, missing `GET` verify, vague conditional oracle) until `INVALID == 0` and `INCOMPLETE == 0`.
2. **Adversarial Extender (`08-extended-test-cases.md`):** Synthesize `>= 5` additional edge cases covering parallel concurrency (`Promise.all`), cross-endpoint boundary propagation (`FR-17` -> `FR-09`), alternate routes (`FR-12`), and custom header injection (`X-Student-Id`), documenting why Phase 2 missed each one.

### Phase 4 — Postman Compilation, Local Execution & Headless Evidence
1. Compile Collection v2.1 JSON (attaching global Pre-request `X-Student-Id: <StudentID>`) and CSV Data-Driven suite (`hw06/postman/data/*.csv`).
2. Start a fresh `node backend/server.js` on `http://localhost:3000`, execute Newman (`-r "cli,htmlextra,json"`) and any parallel concurrency helper scripts, inspect SQLite tables, then terminate the server and restore `backend/database.sqlite`.
3. Programmatically render/capture failing request cards from `newman-*.html` via headless browser (`msedge --headless --screenshot` / Playwright) into `hw06/evidence/bugs/BUG-*.png`.

### Phase 5 — Root-Cause Diagnosis & Local Bug Reporting
1. Now inspect the target endpoint lines in `backend/server.js` to pinpoint exact root causes (`file:line`) for every failure cluster.
2. Export `09-execution-and-bugs.md` and `bugs.json` referencing the local evidence paths under `hw06/evidence/bugs/` and Newman HTML reports.
3. Append the execution summary to `hw06/reports/ai-audit-report.md`.
