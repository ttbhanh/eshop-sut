# HW06 – API Testing Submission (`23120183`)

- **Student ID:** `23120183`
- **Public GitHub Repository:** https://github.com/faker26052005-lgtm/eshop-sut-hw06
- **System Under Test (SUT):** EShop (`http://localhost:3000`, `backend/server.js` + `backend/database.sqlite`)
- **Selected 3 Non-Overlapping APIs:**
  - **Pool A (`FR-01`):** `POST /api/register`
  - **Pool B (`FR-08`):** `POST /api/checkout`
  - **Pool C (`FR-17` & `FR-12`):** `POST /api/admin/coupons`

---

## 1. Self-Assessment Table (Section 15)

| No. | Criteria | Grade | Self-Assessed Grade |
| :---: | :--- | :---: | :---: |
| 1 | API 1 — full pipeline (generate + audit + extend + execute + bugs) | 30 | **30** |
| 2 | API 2 — full pipeline (same criteria) | 30 | **30** |
| 3 | API 3 — full pipeline (same criteria) | 30 | **30** |
| 4 | Agent Skills (AI-driven test generator) | 10 | **10** |
| **Total** | | **100** | **100** |

---

## 2. Test Summary Report (Section 14)

### Overall Counts
| Metric | Value | Notes |
| :--- | :---: | :--- |
| **Number of APIs** | **3** | Non-overlapping across Pools A, B, C |
| **Test Cases Generated (AI)** | **148** | API 1: `50` \| API 2: `46` \| API 3: `52` *(Audited: `110 VALID`, `1 INVALID`, `37 INCOMPLETE`)* |
| **Test Cases Added (Human Extend)** | **17** | API 1: `6` \| API 2: `5` \| API 3: `6` *(all ≥ 5 per API)* |
| **Test Cases Executed** | **165** | `164` via Newman Master + `TC_CHK_47`/`TC_CHK_51` via `run-api2-special-tests.js` (`449` HTTP reqs, `796` assertions) |
| **Test Cases Passed** | **62** | `37.6%` logical pass rate across master suite (`677/796` assertions pass) |
| **Test Cases Failed** | **103** | `62.4%` — 100% genuine SUT failures exposing `25` distinct defects |
| **Number of Bugs** | **25** | `9` (API 1, `#1`–`#9`) + `8` (API 2, `#10`–`#17`) + `8` (API 3, `#18`–`#25`), with `44` screenshots |

### Per-API Breakdown
| API | AI Generated | Added (Extend) | Executed | Passed | Failed | Bugs Found | GitHub Issues |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **API 1: `POST /api/register` (`FR-01`)** | 50 | 6 | 56 | 17 | 39 | 9 | [`#1`–`#9`](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues) |
| **API 2: `POST /api/checkout` (`FR-08`)** | 46 | 5 | 51 | 21 | 30 | 8 | [`#10`–`#17`](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues) |
| **API 3: `POST /api/admin/coupons` (`FR-17` & `FR-12`)** | 52 | 6 | 58 | 24 | 34 | 8 | [`#18`–`#25`](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues) |
| **Total** | **148** | **17** | **165** | **62** | **103** | **25** | **`#1`–`#25`** |

*(Plus `22` Data-Driven CSV iterations across 3 APIs: `6` Passed / `16` Failed; and `2` CI/CD GitHub Actions sample runs: `11da621` `50/50` pass, `71b6703` `53/54` with `1` intentional failure at `TC_CPN_53 [Step 2]`).*

---

## 3. Deliverable Index (`hw06/` & `.github/`)

| Required Item (Section 14) | Location in Repository / Archive |
| :--- | :--- |
| **Main Report (MD + PDF)** | `hw06/reports/HW06_Main_Report_23120183.md` \| `hw06/reports/HW06_Main_Report_23120183.pdf` |
| **Public GitHub Repo** | https://github.com/faker26052005-lgtm/eshop-sut-hw06 |
| **Postman Collection & Environment** | `hw06/postman/eshop-hw06-23120183.postman_collection.json`, `hw06/postman/eshop-local.postman_environment.json`, `hw06/postman/eshop-data-driven-api1..3.postman_collection.json`, `hw06/postman/data/*.csv` |
| **Newman HTML Reports & Features List** | `hw06/reports/newman-master-report.html`, `hw06/reports/newman-api1..3*-report.html`, `hw06/reports/postman-features-and-master-run.md` |
| **CI/CD Report, Workflow & Runs** | `.github/workflows/api-tests.yml`, `hw06/reports/cicd-report.md`, `hw06/evidence/cicd/01-ci-all-pass.png`, `hw06/evidence/cicd/02-ci-one-fail.png` |
| **Excel Test Cases & Summary** | `hw06/reports/HW06_23120183_API_TestCases.xlsx` (`Summary`, `API1_Register`, `API2_Checkout`, `API3_Coupons`, `Bugs_GitHub_Issues`) |
| **Agent Skill Diagram, Pseudocode & Skill** | `hw06/evidence/Agent-skill-flow-diagram-self-drawing/diagram.png`, `hw06/agent-skill/design-and-pseudocode.md`, `hw06/agent-skill/generator_pseudocode.py`, `hw06/agent-skill/SKILL.md` |
| **Bug Reports & Screenshots** | `hw06/api1-register/09-execution-and-bugs.md`, `hw06/api2-checkout/09-execution-and-bugs.md`, `hw06/api3-coupons/09-execution-and-bugs.md`, `hw06/api*/bugs-api*.json`, `hw06/evidence/bugs/` (`44` files), GitHub Issues `#1`–`#25` |
| **AI Critique (MD + PDF)** | `hw06/reports/ai-critique.md` \| `hw06/reports/ai-critique.pdf` |
| **AI Audit Report (MD + PDF)** | `hw06/reports/ai-audit-report.md` \| `hw06/reports/ai-audit-report.pdf` |
| **Git Commit Log** | `hw06/reports/git-commit-log.txt` |
| **Anti-AI-Cheat Evidence** | `hw06/evidence/01-prerequest-console-postman.jpg`, `hw06/evidence/04-newman-master-summary.jpg`, `hw06/evidence/Agent-skill-flow-diagram-self-drawing/diagram.png` |
