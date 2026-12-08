# Thiết kế Agent Skill: AI-Driven API Test Generator (`eshop-api-test-generator`)

- **Student ID:** `23120183`
- **Bloom-AI Level:** `G9.5 (Create)` — Mục 7 (`Agent Skill`), Mục 11 (`Anti-AI-Cheat Constraints`) & Mục 14 (`Submission Regulations`)
- **Mục tiêu thiết kế:** Tự động hóa có kỷ luật quy trình sinh, tự rà soát, phối hợp Human Review, biên dịch Postman/Newman, thực thi và lập báo cáo lỗi cho bất kỳ API nào của SUT EShop dựa trên đặc tả (`README.md` + `api_specification.md` + `database.js`).
- **Artifacts đi kèm trong `hw06/agent-skill/`:**
  1. [`design-and-pseudocode.md`](./design-and-pseudocode.md) — Tài liệu kiến trúc thiết kế & mô tả luồng dữ liệu.
  2. [`generator_pseudocode.py`](./generator_pseudocode.py) — Mã giả thuật toán bằng Python 3 (đã kiểm tra cú pháp hợp lệ).
  3. [`SKILL.md`](./SKILL.md) — Định nghĩa Agent Skill tái sử dụng được theo chuẩn Antigravity Skill (YAML frontmatter + quy trình 5 pha bắt buộc).
  4. `agent-skill-diagram.png` *(do sinh viên **tự thiết kế quyết định kiến trúc và tự vẽ bằng tay**, không sinh bằng AI theo quy định Mục 7 & 11)*.

---

## 1. Động lực & Bài học Thiết kế (Từ thực nghiệm 3 API)

Khi dùng AI theo kiểu prompt đơn lẻ (*"hãy sinh toàn bộ test case cho API X"*), AI thường mắc 5 nhóm sai lầm lặp lại đã ghi nhận trong bài làm:
1. **Tự bịa ràng buộc (`Invented Constraints`):** Suy diễn sai giới hạn `255` ký tự từ `FR-15` sang `FR-01` (`TC_REG_10`), hoặc tự đặt thuộc tính `stock` không có trong hệ thống (`TC_CHK_49`), hoặc tự áp trần `<= 100%` không có trong `FR-17` (`TC_CPN_17`).
2. **Vi phạm *Single-Fault Assumption* & gộp biến thể:** Nhồi hai tham số lỗi vào cùng 1 request khiến validation đầu chặn mất payload sau (`TC_CPN_46`), hoặc viết `"null / 123"` làm mơ hồ assertion khi tự động hóa (`TC_CPN_09`, `16`, `26`).
3. **Bỏ sót hậu kiểm dữ liệu (`Missing Read-After-Write Verification`):** Chỉ assert HTTP `200`/`201` mà không gọi `GET` để phát hiện việc server lưu sai (`total_amount = 1`), làm mất ký tự UTF-8/chuỗi dài, hoặc dùng falsy `|| 1` biến `0` thành `1`.
4. **Bỏ sót trạng thái liên kết chéo & concurrency:** Bỏ qua race condition song song (`TC_CHK_47`), tương tác chéo giữa các endpoint (`FR-17` tạo mã → `FR-09` áp dụng biên `>=` & `max_uses_per_user`, route alias `/api/coupons` ở `FR-12`).
5. **Đọc mã nguồn quá sớm (`Spec-Leak Bias`):** Nếu đọc `backend/server.js` trước khi chốt Test Oracle, AI sẽ chiều theo lỗi của code hiện tại thay vì bám sát đặc tả `README.md`.

Vì vậy, kiến trúc Agent Skill được thiết kế theo **Pipeline 6 Khối có Cổng Kiểm soát Con người (Human-in-the-Loop Gate)** và nguyên tắc **Black-Box First / `README.md` as Source of Truth**.

---

## 2. Kiến trúc 6 Khối Chức năng & Luồng Dữ liệu

| Thứ tự | Thành phần (Module) | Đầu vào (Inputs) | Cơ chế xử lý & Luật bảo vệ (Guardrails) | Đầu ra (Outputs) |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **`SpecParser & ConstraintExtractor`** | `README.md` (`FR-*`, `SEC-*`), `api_specification.md`, `database.js` (chỉ đọc schema bảng) | Trích xuất endpoint, method, header bắt buộc (`X-Student-Id`, `Authorization`), danh sách tham số và **duy nhất** các ràng buộc có ghi trong `README.md`. Đánh dấu rõ *Spec Gaps* (vd. `code` unlimited length, `status 200 vs 201`) để không bịa oracle. **Cấm đọc `backend/server.js` ở bước này.** | `ApiSpecModel` (JSON/dataclass chuẩn hóa) |
| **2** | **`MultiTechniqueSynthesizer`** *(Step-by-step)* | `ApiSpecModel` | Sinh test tuần tự qua 4 bộ sinh độc lập (tối thiểu ≥ 35 TCs/API):<br>• **2A Domain/BVA:** áp dụng *Single-Fault Assumption*, tách riêng `null`, sai kiểu, biên dưới/trên.<br>• **2B State Transitions:** mô hình Pre-state → Event → Post-state + bước `GET` verify DB/API.<br>• **2C Security (`SEC-01`–`07`):** Auth/JWT, RBAC (`FR-12`), XSS, SQLi, IDOR, Mass Assignment, Object Injection.<br>• **2D Schema Contract:** kiểm tra JSON structure, `Content-Type`, cấm lộ field nhạy cảm / stack trace. | `RawGeneratedSuite` (`≥ 35 TCs`) + các file `01..06-*.md` |
| **3** | **`OracleConsistencyChecker`** *(Pre-Audit)* | `RawGeneratedSuite`, `ApiSpecModel` | Tự rà trước khi đưa cho người dùng: phát hiện các câu kỳ vọng mơ hồ (`"hoặc"`, `"tùy chọn"`), phát hiện ràng buộc không có trong `README.md`, và đảm bảo các ca ghi DB đều có bước `GET` đối chiếu. Gắn cờ cần hỏi con người. | `PreAuditedSuite` + `SpecAmbiguityQuestions` |
| **4** | **`HumanAuditAndExtendGate`** *(Blocking Gate)* | `PreAuditedSuite` + phản hồi sinh viên | **Dừng chờ con người duyệt:** Gán nhãn `VALID / INVALID / INCOMPLETE`, chốt các Oracle vùng xám theo đúng chữ nghĩa `README.md`, tiếp nhận tối thiểu **≥ 5 Human Extended Test Cases** (tập trung concurrency, cross-endpoint, boundary nghiệp vụ) kèm phân loại lý do AI bỏ sót (`Model limitations`, `Prompt quality`, `Characteristics of the API`). | `FinalTestSuite` (`07-audit-review.md`, `08-extended-test-cases.md`) |
| **5** | **`PostmanCompiler & NewmanExecutor`** | `FinalTestSuite`, `eshop-local.postman_environment.json` | Sinh Collection v2.1 chuẩn + file CSV Data-Driven, tự gắn Collection `prerequest` thêm **`X-Student-Id: <StudentID>`**, chạy Newman thực tế trên `http://localhost:3000` (tách DB sạch cho mỗi lượt chạy), kết hợp script song song (`Promise.all`) và truy vấn kiểm tra SQLite. | `*.postman_collection.json`, `*.csv`, `newman-*.html`, `*-summary.json` |
| **6** | **`BugClassifier & AuditLogger`** | Newman failures, `backend/server.js` *(chỉ đọc sau khi Execute)*, `ai-audit-report.md` | Gom nhóm assertion lỗi theo nguyên nhân gốc rễ (sau khi đọc `server.js` xác định dòng code lỗi), sinh `09-execution-and-bugs.md` & `bugs.json` + tạo GitHub Issues (có ảnh bằng chứng). Tự động nối bản ghi tương tác (`Name`, `Date/Time +07:00`, `Prompt`, `Output`) vào `ai-audit-report.md` sau mỗi pha. | `09-execution-and-bugs.md`, `bugs.json`, GitHub Issues, `ai-audit-report.md` |

---

## 3. Hướng dẫn Cấu trúc để Sinh viên Tự vẽ Diagram (`agent-skill-diagram.png`)

Theo quy định Anti-AI-Cheat (Mục 7 & 11), sơ đồ kiến trúc trong báo cáo **phải do bạn tự quyết định bố cục và tự vẽ** (Draw.io / Excalidraw / PowerPoint / Figma), lưu thành file PNG `hw06/agent-skill/agent-skill-diagram.png`.

Gợi ý danh sách các thành phần dữ liệu từ kiến trúc trên để bạn sắp xếp trên sơ đồ:
- **Khối đầu vào (bên trái):** `README.md (SRS)`, `api_specification.md`, `database.js` (không nối `server.js` vào nhánh Generate!).
- **Luồng xử lý trung tâm (từ trên xuống hoặc trái sang phải):**
  1. `1. Spec Parser & Constraint Guard`
  2. `2. Step-by-Step Test Generator` (4 nhánh con: `Domain/BVA` | `State FSM` | `Security SEC-01..07` | `Schema`)
  3. `3. Oracle Self-Checker` → **Cổng quyết định kim cương:** `Human Audit & Extend Gate` *(nhãn `VALID/INVALID/INCOMPLETE` + `≥ 5 Human TCs`)*
  4. `4. Postman/CSV Compiler` *(gắn Pre-request `X-Student-Id`)* → `5. Newman & Parallel Runner (localhost:3000)` + `SQLite Check`
  5. `6. Bug Analyzer & Reporter` *(lúc này mới tham chiếu `backend/server.js` để tìm Root Cause)* → `bugs.json / GitHub Issues`
- **Khối xuyên suốt (đặt ở cạnh dưới hoặc bên phải nối với mọi bước AI):** `AI Audit Auto-Logger` ghi liên tục vào `ai-audit-report.md`.
