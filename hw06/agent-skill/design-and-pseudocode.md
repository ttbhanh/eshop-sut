# Thiết kế Agent Skill Tự động Hoàn toàn (Local-Only Reporting): `eshop-api-test-generator`

- **Student ID:** `23120183`
- **Bloom-AI Level:** `G9.5 (Create)` — Mục 7 (`Agent Skill`), Mục 11 (`Anti-AI-Cheat Constraints`) & Mục 14 (`Submission Regulations`)
- **Chế độ vận hành thiết kế (Quyết định kiến trúc của sinh viên):** **Autonomous Local End-to-End** — chạy hoàn toàn tự động từ đầu đến cuối trên môi trường cục bộ, không cần con người can thiệp giữa chừng và **không phụ thuộc GitHub Token hay gọi GitHub API**, xuất trực tiếp toàn bộ báo cáo & ảnh bằng chứng cục bộ.
- **Artifacts đi kèm trong `hw06/agent-skill/` & `hw06/evidence/`:**
  1. [`design-and-pseudocode.md`](./design-and-pseudocode.md) — Kiến trúc tự hành khép kín 6 khối (local-only).
  2. [`generator_pseudocode.py`](./generator_pseudocode.py) — Mã giả Python 3 đầy đủ (đã kiểm tra cú pháp bằng `ast.parse`).
  3. [`SKILL.md`](./SKILL.md) — Định nghĩa Agent Skill tái sử dụng được ở chế độ tự hành thuần cục bộ.
  4. [`diagram.png`](../evidence/Agent-skill-flow-diagram-self-drawing/diagram.png) *(sơ đồ luồng do sinh viên **tự thiết kế và tự vẽ**, đáp ứng Mục 7 & 11)*.

---

## 1. Giải quyết Các Nút Thắt Khi Tự Động Hóa 100% Cục Bộ

| Nút thắt truyền thống | Giải pháp Tự động hóa trong Skill |
| :--- | :--- |
| **1. AI tự sinh & tự tin tưởng test mình viết (Confirmational Bias)** | Tách thành **2 vai trò độc lập (`Generator` vs `Critic/Self-Auditor`)**: khối Critic chỉ nhận `README.md` + danh sách test thô (không nhìn `server.js` hay suy luận của Generator), tự động chấm `VALID / INVALID / INCOMPLETE`, cắt bỏ ràng buộc bịa ngoài `README.md`, tách input gộp, chèn bước `GET` hậu kiểm, lặp sửa tối đa `MAX_ITERS = 2` tới khi `INVALID == 0` & `INCOMPLETE == 0`. |
| **2. Thiếu góc nhìn nâng cao ở bước Extend** | Thêm khối **`AdversarialExtender`** chạy sau Critic với các heuristic chuyên biệt: *Concurrency Race (`Promise.all`)*, *Cross-Endpoint Coupling (`FR-17 → FR-09`)*, *Off-by-one (`>` vs `>=`, `<` vs `<=`)*, *Header/Route Alias Security (`FR-12`, `X-Student-Id`)* → tự sinh ≥ 5 ca nâng cao + giải thích nguyên nhân Stage 2 bỏ sót. |
| **3. Chụp ảnh bằng chứng lỗi từ báo cáo HTML** | Sau khi Newman xuất `newman-apiX-report.html`, khối **`HeadlessScreenshotter`** tự dùng trình duyệt headless (`Playwright` / `msedge --headless --screenshot`) mở báo cáo HTML tại các request fail (`BUG-*`) và chụp tự động thành `hw06/evidence/bugs/BUG-XXX.png` không cần chụp tay. |
| **4. Loại bỏ hoàn toàn phụ thuộc token/mạng ngoài** | Bỏ bước push GitHub & tạo Issue qua API; thay vào đó xuất trọn bộ tài liệu báo cáo cục bộ (`09-execution-and-bugs.md`, `bugs.json`, `newman-*.html`, ảnh `BUG-*.png`, `ai-audit-report.md`), giúp Skill chạy ổn định offline 100% và không chứa rủi ro lộ secret. |

*(Lưu ý: Với 3 API chính của bài tập HW06, toàn bộ quy trình Human Audit/Extend và 25 GitHub Issues `#1`–`#25` đã được hoàn tất riêng; thiết kế Agent Skill tự hành thuần cục bộ này đáp ứng yêu cầu thiết kế Create level G9.5 ở Mục 7).*

---

## 2. Kiến trúc 6 Khối Tự hành Khép kín (Autonomous Local Pipeline)

| Khối | Thành phần | Cơ chế thực thi tự động (Zero-Intervention, Local-Only) | Đầu ra |
| :---: | :--- | :--- | :--- |
| **0** | **`PreflightEnvCheck`** | Kiểm tra tồn tại `README.md`, `api_specification.md`, `backend/database.js`, `backend/server.js`, CLI `node`, `newman`, và trình duyệt headless (`msedge`/Playwright). | `RuntimeConfig` |
| **1** | **`SpecParser & ConstraintGuard`** | Trích xuất endpoint, method, tham số, ràng buộc **chỉ từ `README.md`** và cấu trúc bảng từ `database.js`. **Chặn truy cập `backend/server.js`** để giữ kiểm thử hộp đen thuần túy. | `ApiSpecModel` |
| **2** | **`StepByStepGenerator`** | Gọi 4 bộ sinh tuần tự: Domain/BVA (Single-Fault), State Transitions (FSM), Security (`SEC-01`–`07`, `FR-12`), Schema Validation (`>= 35` TCs). | `RawSuite` (`01`–`06`) |
| **3** | **`AutonomousCritic & AdversarialExtender`** | **(3A) Critic Loop:** Rà soát từng TC đối chiếu `ApiSpecModel`, gán `VALID/INVALID/INCOMPLETE`, tự sửa lỗi tự bịa giới hạn / gộp input / thiếu `GET` verify.<br>**(3B) Extender:** Sinh thêm `>= 5` TCs góc cạnh (Race, Cross-FR, Alias Route) + phân tích lý do bỏ sót. | `AuditedExtendedSuite` (`07`–`08`) |
| **4** | **`PostmanCompiler & HeadlessExecutor`** | Biên dịch Collection v2.1 (pre-request gắn `X-Student-Id`) + CSV Data-Driven → khởi động sạch `node backend/server.js` trên `localhost:3000` → chạy Newman + `Promise.all` race test + truy vấn SQLite → **headless browser tự chụp `BUG-*.png`** từ HTML report → dừng server & khôi phục `database.sqlite`. | `*.json`, `*.csv`, `newman-*.html`, `BUG-*.png` |
| **5** | **`LocalBugReporter & AuditLogger`** | Lúc này mới đọc `backend/server.js` để đối chiếu dòng code gây lỗi → gom nhóm thành báo cáo cục bộ `09-execution-and-bugs.md` + `bugs.json` (liên kết tới ảnh cục bộ `BUG-*.png`) → ghi tự động toàn bộ tiến trình vào `ai-audit-report.md`. | `09-execution-and-bugs.md`, `bugs.json`, `ai-audit-report.md` |

---

## 3. Sơ đồ Luồng Tự vẽ (`diagram.png`) & Đối chiếu Thành phần

Sơ đồ luồng tự thiết kế và tự vẽ của sinh viên đã được lưu tại [`hw06/evidence/Agent-skill-flow-diagram-self-drawing/diagram.png`](../evidence/Agent-skill-flow-diagram-self-drawing/diagram.png), khớp với luồng xử lý tự hành trên:
- **Điểm vào (Start):** `Target API + Spec Files (README.md, api_spec, db)` → `Pre-flight Check (Local tools only, không đọc server.js)`.
- **Vòng lặp tự kiểm duyệt (Self-Correction Loop):**
  `Step-by-Step Generator` → `Autonomous Critic Agent (so với README)` → Khối điều kiện `INVALID == 0 && INCOMPLETE == 0?` *(No → Auto-Repair; Yes → đi tiếp)* → `Adversarial Extender (≥ 5 Edge TCs)`.
- **Nhánh biên dịch & thực thi tự động:**
  `Postman/CSV Compiler (X-Student-Id)` → `Local SUT Server + Newman + Concurrency Runner` → `Headless Screenshotter (HTML → BUG-*.png)` + `SQLite Inspector`.
- **Nhánh chẩn đoán & xuất báo cáo cục bộ:**
  *(Mở khóa đọc `backend/server.js`)* → `Root-Cause Clustering` → `Xuất Báo cáo Cục bộ (09-execution-and-bugs.md, bugs.json, newman-*.html)` → `End`.
- **Thanh ghi log chạy ngầm song song:** `AI Audit Auto-Logger` → `ai-audit-report.md`.
