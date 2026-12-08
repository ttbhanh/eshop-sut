# Thiết kế Agent Skill Tự động Hoàn toàn: Autonomous AI API Test Generator (`eshop-api-test-generator`)

- **Student ID:** `23120183`
- **Bloom-AI Level:** `G9.5 (Create)` — Mục 7 (`Agent Skill`), Mục 11 (`Anti-AI-Cheat Constraints`) & Mục 14 (`Submission Regulations`)
- **Chế độ vận hành thiết kế (Quyết định kiến trúc của sinh viên):** **Autonomous End-to-End (Chạy tự động một mạch, không dừng chờ con người can thiệp giữa chừng)** — chỉ cần cấp đầu vào là tên endpoint mục tiêu + tài liệu đặc tả (và đăng nhập sẵn `gh auth login` trên máy nếu bật tự động đẩy GitHub Issues).
- **Artifacts đi kèm trong `hw06/agent-skill/`:**
  1. [`design-and-pseudocode.md`](./design-and-pseudocode.md) — Kiến trúc tự động khép kín 6 khối + cơ chế Critic Self-Audit & Pre-flight Auth.
  2. [`generator_pseudocode.py`](./generator_pseudocode.py) — Mã giả Python 3 cho toàn bộ pipeline không cần con người (đã kiểm tra cú pháp hợp lệ bằng `ast.parse`).
  3. [`SKILL.md`](./SKILL.md) — Định nghĩa Agent Skill tái sử dụng được ở chế độ tự hành.
  4. `agent-skill-diagram.png` *(do sinh viên **tự thiết kế và tự vẽ**, không sinh bằng AI theo Mục 7 & 11)*.

---

## 1. Giải quyết Các Nút Thắt Khi Tự Động Hóa 100% (Không Dừng Chờ Con Người)

Chuyển từ quy trình có điểm dừng con người sang **pipeline tự hành hoàn toàn** đòi hỏi xử lý triệt để 4 nút thắt kỹ thuật sau:

| Nút thắt truyền thống | Giải pháp Tự động hóa trong Skill |
| :--- | :--- |
| **1. AI tự sinh & tự tin tưởng test mình viết (Confirmational Bias)** | Tách thành **2 vai trò độc lập (`Generator` vs `Critic/Self-Auditor`)**: khối Critic chỉ nhận `README.md` + danh sách test thô (bị ẩn tư duy của Generator), tự động chấm `VALID / INVALID / INCOMPLETE`, cắt bỏ ràng buộc bịa ngoài `README.md`, tách input gộp, chèn bước `GET` hậu kiểm, lặp sửa tối đa `MAX_ITERS = 2` tới khi `INVALID == 0` & `INCOMPLETE == 0`. |
| **2. Thiếu góc nhìn nâng cao ở bước Extend** | Thêm khối **`AdversarialExtender`** chạy sau Critic với các heuristic chuyên biệt: *Concurrency Race (`Promise.all`)*, *Cross-Endpoint Coupling (`FR-17 → FR-09`)*, *Off-by-one (`>` vs `>=`, `<` vs `<=`)*, *Header/Route Alias Security (`FR-12`, `X-Student-Id`)* → tự sinh ≥ 5 ca nâng cao + giải thích nguyên nhân Stage 2 bỏ sót. |
| **3. Chụp ảnh bằng chứng lỗi từ báo cáo HTML** | Sau khi Newman xuất `newman-apiX-report.html`, khối **`HeadlessScreenshotter`** tự dùng trình duyệt headless (`Playwright` / `msedge --headless --screenshot`) mở báo cáo HTML tại các request lỗi (`BUG-*`) và chụp tự động thành `BUG-XXX.png` không cần chụp tay. |
| **4. Cấp GitHub Token tạo Issues tự động** | **Pre-flight Check 1 lần trước khi chạy Skill:** Dùng sẵn `gh auth login` (lưu bảo mật trong Windows Credential Manager, Skill tự gọi `gh auth token`) hoặc biến môi trường phiên `$env:GITHUB_TOKEN` (nếu thiếu token → tự động chuyển sang chế độ `--dry-run` xuất file Markdown lỗi cục bộ mà không bị kẹt/crash). |

*(Lưu ý tuân thủ quy định Mục 2 & 6 cho 3 API chính thức của HW06: kết quả nộp của 3 API trong bài tập đã được sinh viên thực hiện đầy đủ các bước Human Review, tự bổ sung test cases và tự chụp/duyệt bằng chứng; bản Skill tự hành này phục vụ yêu cầu thiết kế Create level G9.5 ở Mục 7 cho khả năng tái sử dụng tự động trên các API khác).*

---

## 2. Kiến trúc 6 Khối Tự hành Khép kín (Autonomous Pipeline)

| Khối | Thành phần | Cơ chế thực thi tự động (Zero-Intervention) | Đầu ra |
| :---: | :--- | :--- | :--- |
| **0** | **`PreflightEnvCheck`** | Kiểm tra tồn tại `README.md`, `api_specification.md`, `newman`; kiểm tra `gh auth status` / `GITHUB_TOKEN` để xác định mode `online-publish` hay `local-dry-run`. | `RuntimeContext` |
| **1** | **`SpecParser & ConstraintGuard`** | Trích xuất endpoint, method, tham số, ràng buộc **chỉ từ `README.md`** và cấu trúc bảng từ `database.js`. **Chặn truy cập `backend/server.js`** để giữ kiểm thử hộp đen thuần túy. | `ApiSpecModel` |
| **2** | **`StepByStepGenerator`** | Gọi 4 bộ sinh tuần tự: Domain/BVA (Single-Fault), State Transitions (FSM), Security (`SEC-01`–`07`, `FR-12`), Schema Validation (`>= 35` TCs). | `RawSuite` (`01`–`06`) |
| **3** | **`AutonomousCritic & AdversarialExtender`** | **(3A) Critic Loop:** Rà soát từng TC đối chiếu `ApiSpecModel`, gán `VALID/INVALID/INCOMPLETE`, tự sửa lỗi tự bịa giới hạn / gộp input / thiếu `GET` verify.<br>**(3B) Extender:** Sinh thêm `>= 5` TCs góc cạnh (Race, Cross-FR, Alias Route) + phân tích lý do bỏ sót. | `AuditedExtendedSuite` (`07`–`08`) |
| **4** | **`PostmanCompiler & HeadlessExecutor`** | Biên dịch Collection v2.1 (pre-request gắn `X-Student-Id`) + CSV Data-Driven → khởi động sạch `node backend/server.js` trên `localhost:3000` → chạy Newman + `Promise.all` race test + truy vấn SQLite → **headless browser tự chụp `BUG-*.png`** từ HTML report → dừng server & khôi phục `database.sqlite`. | `*.json`, `*.csv`, `newman-*.html`, `BUG-*.png` |
| **5** | **`RootCauseDiagnostician & Publisher`** | Lúc này mới đọc `backend/server.js` để đối chiếu stack/dòng code gây lỗi → gom nhóm thành `09-execution-and-bugs.md` + `bugs.json` → (nếu `online-publish`) tự `git commit`, `git push`, chạy `create-github-issues.js` và gắn link Issue ngược lại vào báo cáo → ghi tự động toàn bộ tiến trình vào `ai-audit-report.md`. | `09-execution-and-bugs.md`, `bugs.json`, GitHub Issues, `ai-audit-report.md` |

---

## 3. Gợi ý Cấu trúc để Sinh viên Tự vẽ Diagram (`agent-skill-diagram.png`)

Theo quy định Anti-AI-Cheat (Mục 7 & 11), sơ đồ vẫn **do bạn tự thiết kế và tự vẽ** thành file PNG `hw06/agent-skill/agent-skill-diagram.png`. Với lựa chọn **chạy tự động hoàn toàn không cần con người**, sơ đồ của bạn nên thể hiện rõ các khối khác biệt sau:
- **Điểm vào (Start):** `Target API + Spec Files (README.md, api_spec, db)` + `Pre-flight Check (gh auth / local mode)` *(không đọc `server.js`)*.
- **Vòng lặp tự kiểm duyệt (Self-Correction Loop — điểm nhấn chính thay cho bước dừng con người):**
  `Step-by-Step Generator` → `Autonomous Critic Agent (so với README)` → Khối điều kiện `INVALID == 0 && INCOMPLETE == 0?` *(nếu No → quay vòng Auto-Repair; nếu Yes → đi tiếp)* → `Adversarial Extender (≥ 5 Edge TCs)`.
- **Nhánh biên dịch & thực thi tự động:**
  `Postman/CSV Compiler (X-Student-Id)` → `Local SUT Server + Newman + Concurrency Runner` → `Headless Screenshotter (HTML → BUG-*.png)` + `SQLite Inspector`.
- **Nhánh chẩn đoán & xuất bản cuối:**
  *(Mở khóa đọc `backend/server.js`)* → `Root-Cause Clustering` → `bugs.json & 09-report.md` → `Git Push + GitHub Issue Publisher (gh auth)` → `End`.
- **Thanh ghi log chạy ngầm song song:** `AI Audit Auto-Logger` → `ai-audit-report.md`.
