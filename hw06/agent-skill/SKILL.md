---
name: eshop-api-test-generator
description: Disciplined step-by-step AI API test generator, human audit gatekeeper, Postman/Newman executor, and bug reporter for EShop (HW06-AI).
---

# EShop API Test Generator Skill (`HW06-AI`)

Use this skill to test any backend API endpoint of the EShop SUT (`README.md`, `api_specification.md`, `backend/database.js`) following the **5-Stage Human-in-the-Loop Pipeline**.

## Non-Negotiable Rules
1. **`README.md` is the Source of Truth:** Never invent field lengths (e.g., max 255 on `name`/`email`/`code`), extra fields (e.g., `stock`), or numeric caps (e.g., `percent <= 100`) unless explicitly stated in `README.md`.
2. **Black-Box First:** Do **NOT** read `backend/server.js` until after **Generate**, **Human Audit**, **Human Extend**, and the initial **Execute** run are completed.
3. **One Step at a Time:** Never collapse the pipeline into one generic prompt. Generate step by step:
   - Step 1: Spec Analysis (`01-spec-analysis.md`)
   - Step 2: Domain Partitions & BVA (`02-domain-partitions.md`) — strictly obey *Single-Fault Assumption* and keep `null`, empty `""`, wrong types, and boundary cases in separate rows.
   - Step 3: State Transitions (`03-state-transitions.md`) — include read-after-write `GET` verification and failure-atomicity checks.
   - Step 4: Security Testing (`04-security.md`) — map `SEC-01`–`SEC-07`, RBAC (`FR-12`), XSS (with unique `{{ts}}`), SQLi, IDOR, Mass Assignment, Object Injection.
   - Step 5: Schema Validation & Consolidated Suite (`05-schema-validation.md`, `06-generated-test-suite.md`, **target >= 35 test cases/API**).
4. **Always Log AI Usage:** After completing every prompt/step, append an entry (`Name of the AI tool`, `Date and time +07:00`, `Your prompt`, `The AI output`) to `hw06/reports/ai-audit-report.md`.
5. **Preserve Clean Git History:** Restore `backend/database.sqlite` (`git checkout -- backend/database.sqlite`) before creating any Git commit.

---

## Execution Workflow

### Phase A — Step-by-Step Generation (Steps 1–5)
1. Parse the target endpoint from `api_specification.md`, matching functional/security rules (`FR-*`, `SEC-*`) in `README.md`, and DB table columns from `backend/database.js`.
2. Record undocumented aspects (e.g., `200` vs `201`, case-sensitivity, date comparison `<` vs `<=`) in Section 6 (*Spec Gaps*) rather than guessing.
3. Wait for user confirmation (`OK`) between stages; after Step 5, commit as `[MSSV] apiX: generate <N> test cases step-by-step`.

### Phase B — Human Audit (`07-audit-review.md`)
1. Audit every AI-generated test case and assign one label: **`VALID`**, **`INVALID`**, or **`INCOMPLETE`**.
2. Flag any test case that:
   - Invents limits absent from `README.md` (`INVALID`),
   - Bundles multiple invalid values `"a" / null` (`INCOMPLETE` — split them),
   - Mutates state without a `GET` / DB verification step (`INCOMPLETE`),
   - Leaves conditional Oracles vague (`INCOMPLETE` — anchor to exact `README.md` wording).
3. Commit `[MSSV] apiX: audit ...`.

### Phase C — Human Extend (`08-extended-test-cases.md`)
1. Incorporate **>= 5 human-authored extended test cases** focusing on boundaries across endpoints, concurrency/race conditions (`Promise.all`), custom header security (`X-Student-Id`), and alternative routes (`FR-12`).
2. Audit the extended cases for `README.md` accuracy and document **why the AI missed each one** (`Model limitations`, `Prompt quality`, or `Characteristics of the API`).
3. Commit `[MSSV] apiX: extend ...`.

### Phase D — Postman Compilation & Newman Execution
1. Build Collection v2.1 item builder with:
   - Global `prerequest` attaching `X-Student-Id: <StudentID>` and unique `run_ts`,
   - Dynamic date/ID chaining via `pm.collectionVariables`,
   - Data-Driven CSV collection + `hw06/postman/data/*.csv`.
2. Start a fresh `node backend/server.js` on `http://localhost:3000`, run Newman (`-r "cli,htmlextra,json"`) and special parallel scripts, and inspect SQLite tables directly.

### Phase E — Root-Cause Diagnosis & Bug Reporting
1. Now inspect the relevant lines of `backend/server.js` to document exact root causes for all failed assertions.
2. Produce `09-execution-and-bugs.md` and `bugs-apiX.json` (`Severity`, `Steps to Reproduce`, `Expected`, `Actual`, `Root Cause`, `Screenshots`).
3. Save screenshot evidence under `hw06/evidence/bugs/`, commit & push, run `create-github-issues.js`, and link created Issue URLs back into `09-execution-and-bugs.md`.
