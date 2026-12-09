# AI Audit Report — HW06 API Testing

- **Student ID:** `23120183`
- **Repository:** `https://github.com/faker26052005-lgtm/eshop-sut-hw06`
- **Selected APIs:**
  - **Pool A:** `POST /api/register` (`FR-01`)
  - **Pool B:** `POST /api/checkout` (`FR-08`)
  - **Pool C:** `POST /api/admin/coupons` (`FR-17` & `FR-12`)
- **Tooling & Environment Declared (Section 8):**
  - **AI Assistant:** `Antigravity (Gemini 4 Hydrogen)`
  - **API Testing & Automation:** `Postman Collection v2.1`, `Newman 6.2.3`, `newman-reporter-htmlextra`, `Node.js v24.16.0`, `GitHub Actions`
  - **Supporting Utilities:** `SQLite` inspection, `Python 3.13` (`openpyxl`), `Microsoft Edge` (PDF rendering)
  - **Demonstrated Bloom-AI Level (Section 8):** `G9.2 (Apply)`, `G9.3 (Analyse)`, `G9.4 (Collaborate)`, `G9.5 (Create)`

---

## Mandatory AI Declaration (Section 9)

**I use AI tools for the following tasks,**

1. Đọc và tóm tắt đặc tả bài tập (`2026.HW06.API Testing_En.pdf`), đặc tả hệ thống (`README.md`, `api_specification.md`), và chuẩn bị môi trường chạy thử SUT.
2. Phân tích đặc tả và dẫn dắt từng bước sinh test cases (Spec Analysis, Domain Partitions & BVA, State Transitions, Security `SEC-01`–`SEC-07`, Schema Validation) cho 3 API đã chọn.
3. Hỗ trợ tổng hợp bảng test cases, cấu trúc Postman Collection / Newman script, cấu hình CI/CD (GitHub Actions), thiết kế Agent Skill tự hành, và xuất tài liệu/báo cáo bài nộp.

*(Mọi kết quả do AI tạo ra đều được sinh viên kiểm tra lại, gán nhãn audit `VALID` / `INVALID` / `INCOMPLETE`, chỉnh sửa sai sót và tự mở rộng thêm tối thiểu 5 test cases/API).*

---

## Interaction Log

### Interaction #01 — Đọc và tóm tắt đặc tả bài tập
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-03 21:03 +07:00`
- **Your prompt:**
  > `Đọc đặc tả bài tập và tóm tắt những thứ cần thực hiện, các công cụ cần cài đặt, các bước thực hiện, các artifacts đầu ra thỏa yêu cầu`
- **The AI output:**
  - Đọc toàn bộ 8 trang của `2026.HW06.API Testing_En.pdf`.
  - Tóm tắt 4 nội dung: yêu cầu chọn 3 API (Pool A/B/C), quy trình 5 bước/API (≥ 35 test cases AI sinh + audit + ≥ 5 test cases tự mở rộng + chạy Postman/Newman kèm header `X-Student-Id` + báo cáo bug + CI/CD + thiết kế Agent Skill), công cụ cần cài đặt, lộ trình thực hiện và danh mục đầy đủ các artifacts nộp Moodle.

---

### Interaction #02 — Làm rõ phạm vi CI/CD và tổ chức repository
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-03 21:15 +07:00`
- **Your prompt:**
  > `Về việc tích hợp trên CI CD thì cả 3 API đều phải có hay chỉ cần 1 loại API và nếu repo chung cho cả 3 thành viên thì có thể tạo riêng biệt với nhau trên cùng repo không`
- **The AI output:**
  - Xác nhận CI/CD áp dụng cho toàn bộ test suite (cả 3 API) với 2 sample commits (1 commit all-passing, 1 commit 1 failing).
  - Phân tích kỹ thuật tách thư mục/workflow theo MSSV nếu dùng chung repo, đồng thời khuyến nghị fork repo cá nhân riêng do tính chất Individual Assignment và quy định chống sao chép tại Mục 17.

---

### Interaction #03 — Kiểm tra công cụ cài sẵn & hướng dẫn fork repo
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-05 08:18 +07:00`
- **Your prompt:**
  > `Tôi sẽ quyết định chọn việc fork repo riêng`
- **The AI output:**
  - Kiểm tra công cụ trên máy: `git 2.51.0`, `node v24.16.0`, `newman 6.2.3`, `newman-reporter-htmlextra`, `python`, `docker` đã sẵn sàng.
  - Hướng dẫn fork `ttbhanh/eshop-sut` ở chế độ Public, bật GitHub Actions và clone về workspace.

---

### Interaction #04 — Lập bảng ánh xạ Endpoint theo Pool A/B/C từ repo đã clone
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-05 08:23 +07:00`
- **Your prompt:**
  > `Tôi đã clone xong`
- **The AI output:**
  - Đọc `api_specification.md`, `README.md`, `setup_guide.md`, `backend/package.json` trong `eshop-sut-hw06`.
  - Liệt kê bảng ánh xạ `FR-01`–`FR-19` sang các Backend API endpoints thuộc Pool A, Pool B, Pool C.

---

### Interaction #05 — Chọn bộ 3 API không trùng lặp với thành viên khác
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-05 08:30 +07:00`
- **Your prompt:**
  > `Pool A: POST /api/login (FR-02)`
  > `Pool B: POST /api/apply-coupon (FR-09)`
  > `Pool C: PUT /api/admin/orders/:id/status (FR-18 & FR-10)`
  > `Đây là các API đã được các thành viên khác chọn`
  > `MSSV của tôi: 23120183`
  > `Hãy chọn bộ 3 API khác`
- **The AI output:**
  - Đề xuất bộ 3 API tránh trùng hoàn toàn: `POST /api/register` (`FR-01` - Pool A), `POST /api/checkout` (`FR-08` - Pool B), `POST /api/admin/coupons` (`FR-17` - Pool C) kèm các phương án dự phòng theo từng Pool.

---

### Interaction #06 — Cài dependencies và chạy thử Backend SUT
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-05 08:36 +07:00`
- **Your prompt:**
  > `Bắt đầu cài dependencies và chạy thử trước`
- **The AI output:**
  - Cài đặt dependencies bằng `npm install --prefix eshop-sut-hw06/backend` (`added 135 packages`).
  - Khởi tạo database với `backend/database.js`, chạy thử `backend/server.js` trên `http://localhost:3000` và kiểm tra `GET /api/products` trả về `HTTP 200`.
  - Ghi nhận lưu ý cần thêm `.gitignore` cho `backend/node_modules/` và quản lý `backend/database.sqlite` khi commit.

---

### Interaction #07 — Định nghĩa quy trình dẫn dắt AI từng bước
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-05 08:41 +07:00`
- **Your prompt:**
  > `Vậy làm sao để đi theo hướng "hướng dẫn AI từng bước viết test case"`
- **The AI output:**
  - Xây dựng quy trình 5 bước dẫn dắt AI cho mỗi API: (1) Spec Analysis → (2) Domain Partitions & BVA → (3) State Transitions → (4) Security (`SEC-01`–`SEC-07`) → (5) Schema Validation & Aggregate thành ≥ 35 test cases/API.

---

### Interaction #08 — Xác nhận cấu trúc sinh test độc lập và tổng hợp
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-05 08:46 +07:00`
- **Your prompt:**
  > `Có nghĩa là mỗi bước (2-4) đều sẽ sinh ra bộ test độc lập và bước 5 là tổng hợp?`
- **The AI output:**
  - Xác nhận Bước 2, 3, 4 sinh từng nhóm test case độc lập theo kỹ thuật; Bước 5 sinh nhóm Schema Validation rồi gom và lọc trùng thành bộ ≥ 35 test cases thống nhất cho từng API.

---

### Interaction #09 — API 1 (`POST /api/register`) — Bước 1: Phân tích đặc tả (Spec Analysis)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-05 08:50 +07:00`
- **Your prompt:**
  > `Bắt đầu bước 1`
- **The AI output:**
  - Tạo `.gitignore` cho repository.
  - Tạo tài liệu `hw06/api1-register/01-spec-analysis.md`: trích xuất contract (`POST /api/register`, header `X-Student-Id: 23120183`), ràng buộc tham số `name`/`email`/`password`, mô hình trạng thái, yêu cầu bảo mật (`SEC-01`, `SEC-04`, `SEC-05`, mass assignment) và 4 khoảng trống đặc tả để phục vụ bước Audit.

---

### Interaction #10 — Xác nhận phạm vi bao phủ 4 kỹ thuật trên mỗi endpoint
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-05 08:53 +07:00`
- **Your prompt:**
  > `Có một điều cần xác nhận lại, đó là mỗi endpoint chỉ đang cover một kỹ thuật như domain?`
- **The AI output:**
  - Xác nhận mỗi API trong cả 3 API đều phải phủ đủ cả 4 kỹ thuật (*Domain Partitions, State Transitions, Security, Schema Validation*) với ≥ 35 test cases/API, kèm bảng ánh xạ 4 kỹ thuật cho từng API trong bộ 3 API đã chọn.

---

### Interaction #11 — API 1 (`POST /api/register`) — Bước 2: Domain Partitions & BVA
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-05 09:05 +07:00`
- **Your prompt:**
  > `lập bảng phân vùng tương đương & giá trị biên cho từng tham số name, email, password rồi sinh nhóm test case Domain Partitions cho POST /api/register`
- **The AI output:**
  - Tạo tài liệu `hw06/api1-register/02-domain-partitions.md` gồm bảng EP/BVA cho `name`, `email`, `password` và cấu trúc payload tổng thể.
  - Sinh **28 test cases** độc lập (`TC_REG_DP_01` → `TC_REG_DP_28`: 5 valid + 23 invalid single-fault cases).

---

### Interaction #12 — Thiết lập ghi nhận tự động vào AI Audit Report
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-05 09:15 +07:00`
- **Your prompt:**
  > `Đối với mỗi bước hoàn thành hãy tự động ghi vào AI Audit report`
- **The AI output:**
  - Tạo file `hw06/reports/ai-audit-report.md` tuân thủ đầy đủ Mục 9 của `2026.HW06.API Testing_En.pdf` (tuyên bố bắt buộc + log chi tiết tool, thời gian, prompt, output cho toàn bộ 12 lượt tương tác từ đầu phiên đến hiện tại).
  - Thiết lập quy ước tự động nối thêm (`Interaction #13+`) vào file này ngay sau mỗi bước hoàn thành tiếp theo.

---

### Interaction #13 — API 1 (`POST /api/register`) — Bước 3: State Transitions
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-05 09:16 +07:00`
- **Your prompt:**
  > `Sinh nhóm test case State Transitions (kiểm tra chuyển đổi trạng thái email chưa đăng ký / đã đăng ký, đăng ký trùng seed data, phân biệt hoa-thường email, và hậu điều kiện đăng nhập được ngay qua /api/login`
- **The AI output:**
  - Tạo tài liệu `hw06/api1-register/03-state-transitions.md` gồm bảng mô hình chuyển đổi trạng thái (`Unregistered`, `Registered`, `Authenticated`, `Rejected`) và **8 test cases** độc lập (`TC_REG_ST_01` → `TC_REG_ST_08`):
    - Đăng ký email mới và hậu điều kiện đăng nhập ngay qua `POST /api/login`.
    - Đăng ký trùng seed data (`test@eshop.com`, `admin@eshop.com`) và kiểm tra không ghi đè mật khẩu gốc.
    - Đăng ký lặp lại liên tiếp, trùng khác chữ hoa–thường, trùng có khoảng trắng bao quanh, và kiểm tra tính nguyên vẹn trạng thái khi request trước đó bị lỗi validation.

---

### Interaction #14 — API 1 (`POST /api/register`) — Bước 4: Security Testing (`SEC-01`–`SEC-07`)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-05 09:23 +07:00`
- **Your prompt:**
  > `Sinh nhóm test case Security`
- **The AI output:**
  - Tạo tài liệu `hw06/api1-register/04-security.md` ánh xạ các yêu cầu `SEC-01`–`SEC-07` lên `POST /api/register` và sinh **10 test cases** bảo mật (`TC_REG_SEC_01` → `TC_REG_SEC_10`):
    - Bảo mật mật khẩu `SEC-01` (không lộ trong response & kiểm chứng plaintext storage).
    - Leo thang đặc quyền / Mass assignment (`"role": "admin"`, `"id": 1`).
    - SQL Injection `SEC-05` trên cả 3 trường `email`, `name`, `password`.
    - Stored XSS `SEC-04` trong `name`.
    - Type confusion / Object injection (`{"$ne": ""}`) và sai `Content-Type`.

---

### Interaction #15 — API 1 (`POST /api/register`) — Bước 5: Schema Validation & Tổng hợp Test Suite
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-05 09:44 +07:00`
- **Your prompt:**
  > `Sinh nhóm test case Schema Validation và tổng hợp thành bộ test suite đầy đủ cho API 1 (POST /api/register)`
- **The AI output:**
  - Tạo `hw06/api1-register/05-schema-validation.md`: định nghĩa JSON Schema cho response `200 OK` và response lỗi `4xx`, cùng **4 test cases** Schema Validation (`TC_REG_SC_01` → `TC_REG_SC_04`).
  - Tạo `hw06/api1-register/06-generated-test-suite.md`: tổng hợp đầy đủ **50 test cases** cho `POST /api/register` (`TC_REG_01` → `TC_REG_50`, đạt yêu cầu ≥ 35 test cases/API), sẵn sàng cho giai đoạn Audit (`VALID` / `INVALID` / `INCOMPLETE`).

---

### Interaction #16 — Git Commit bước Generate cho API 1 (`POST /api/register`)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-05 09:58 +07:00`
- **Your prompt:**
  > `commit`
- **The AI output:**
  - Khôi phục `backend/database.sqlite` về trạng thái gốc của repository.
  - Stage `.gitignore` và toàn bộ thư mục `hw06/` (`hw06/api1-register/01..06` + `hw06/reports/ai-audit-report.md`).
  - Tạo Git commit theo quy định Mục 12: `[23120183] api1: generate 50 test cases step-by-step (POST /api/register)`.

---

### Interaction #17 — Đánh giá file Human Review do sinh viên bổ sung cho API 1
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-05 10:15 +07:00`
- **Your prompt:**
  > `Tôi vừa bổ sung human review cho api1`
- **The AI output:**
  - Đọc và đánh giá `hw06/api1-register/human-review.md` (5 khoảng trống và 5 test cases bổ sung `TC_REG_51` → `TC_REG_55` của sinh viên).
  - Xác nhận chất lượng các test case bổ sung (`password` 10.000 ký tự / rủi ro cắt 72 byte bcrypt, biên RFC 5321 của `email`, kiểm chứng `confirmPassword` lệch giữa `README.md` và `api_specification.md`, mass assignment `locked_until` + `role="ADMIN"`, payload JSON không phải object).
  - Chỉ ra các điểm cần hoàn thiện để khớp Mục 6.2 & 6.3 của đề bài: hoàn tất gán nhãn `VALID` / `INVALID` / `INCOMPLETE` kèm chỉnh sửa cho 50 test cases (`TC_REG_01`–`TC_REG_50`), bổ sung giải thích *nguyên nhân AI bỏ sót* cho các test cases Extend và cân nhắc thêm case State Transition mở rộng.

---

### Interaction #18 — Làm rõ cơ sở đối chiếu khi gán nhãn Audit (`VALID` / `INVALID` / `INCOMPLETE`)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-05 10:21 +07:00`
- **Your prompt:**
  > `Việc rà soát Audit status là đối chiếu với đặc tả hay kiểm thử trực tiếp`
- **The AI output:**
  - Giải thích bản chất bước Audit (Mục 6.2) là **rà soát tĩnh đối chiếu với Đặc tả (`api_specification.md` & `README.md`) và chuẩn thiết kế test case**, thực hiện **trước** bước Execute.
  - Phân biệt rõ tiêu chí gán 3 nhãn `VALID` / `INVALID` / `INCOMPLETE` và nhấn mạnh nguyên tắc không sửa kỳ vọng (Test Oracle) chạy theo bug của SUT; khi chạy trực tiếp ở bước Execute mà case `VALID` bị fail thì kết quả đó được ghi nhận là **Bug** của SUT.

---

### Interaction #19 — Liệt kê các điểm chưa rõ trong đặc tả để sinh viên quyết định cho bước Audit (API 1)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-05 10:26 +07:00`
- **Your prompt:**
  > `Hãy liệt kê các điểm cần làm rõ không nhắc tới trong đặc tả để tôi đưa ra quyết định`
- **The AI output:**
  - Tổng hợp 10 điểm chưa được quy định rõ hoặc có sai lệch trong `api_specification.md` và `README.md` (`FR-01`, `SEC-01`–`SEC-07`) liên quan trực tiếp đến `TC_REG_01`–`TC_REG_55`: (1) `confirmPassword`, (2) mã HTTP & JSON error schema, (3) giới hạn độ dài tối đa của `name`/`email`/`password`, (4) biên dưới & khoảng trắng của `name`, (5) case-sensitivity & trim `email`, (6) tập ký tự đặc biệt của `password`, (7) xử lý field thừa/mass assignment, (8) tiêu chí kiểm chứng `SEC-04` XSS ở tầng API, (9) phạm vi kiểm chứng `SEC-01` lưu plaintext trong DB, (10) chốt `200` vs `201` và `additionalProperties` trong JSON Schema.

---

### Interaction #20 — API 1 (`POST /api/register`) — Thực hiện Audit (Human Review) toàn bộ 50 Test Cases theo chuẩn `README.md`
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-05 10:33 +07:00`
- **Your prompt:**
  > `Tôi muốn đi theo hướng: đặc tả trong readme.md là nguồn chân lý, bất kì các giả định đều phải tuân theo. ví dụ trong đặc tả không nhắc tới độ dài tối đa của họ tên thì assumption là không giới hạn ký tự`
- **The AI output:**
  - Tạo tài liệu `hw06/api1-register/07-audit-review.md` đánh giá đầy đủ 50 test cases AI sinh (`TC_REG_01` → `TC_REG_50`) dựa trên nguồn chân lý `README.md` và `api_specification.md`:
    - **`VALID`:** 39 cases.
    - **`INVALID`:** 1 case (`TC_REG_10` — tự áp đặt giới hạn `name` 255 ký tự từ `FR-15`, trái với `FR-01` không giới hạn độ dài → sửa lại thành kỳ vọng `200 OK`).
    - **`INCOMPLETE`:** 10 cases (`TC_REG_01`–`05` chưa chốt `200 OK`; `TC_REG_26` viết kỳ vọng có điều kiện cho ký tự `#`; `TC_REG_38` thiếu bước verify SQLite cho `SEC-01`; `TC_REG_40` thiếu bước verify `POST /api/login`; `TC_REG_44` thiếu tiêu chí tầng API cho `SEC-04`; `TC_REG_47` tự thêm `additionalProperties: false`) kèm bản sửa chi tiết.
  - Ghi chú đồng bộ nguyên tắc không giới hạn độ dài cho `TC_REG_51` và `TC_REG_52` ở bước Extend.

---

### Interaction #21 — Git Commit bước Audit cho API 1 (`POST /api/register`)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-05 10:37 +07:00`
- **Your prompt:**
  > `Commit`
- **The AI output:**
  - Stage và tạo Git commit cho bước Audit của API 1 (`hw06/api1-register/07-audit-review.md` và `hw06/reports/ai-audit-report.md`): `[23120183] api1: audit 50 AI test cases against README spec` (giữ `human-review.md` cho bước commit `api1: extend` tiếp theo).

---

### Interaction #22 — API 1 (`POST /api/register`) — Chuẩn hóa bước Extend (`08-extended-test-cases.md`)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-05 10:41 +07:00`
- **Your prompt:**
  > `OK` *(xác nhận hoàn thiện bước Extend cho API 1 dựa trên `human-review.md`)*
- **The AI output:**
  - Tạo tài liệu `hw06/api1-register/08-extended-test-cases.md` tổng hợp **6 test cases mở rộng** (`TC_REG_51` → `TC_REG_56`):
    - Đồng bộ `TC_REG_51`–`TC_REG_55` từ `human-review.md` theo nguyên tắc nguồn chân lý `README.md` (không giới hạn ký tự cho `password` 10.000 và `email` dài > 254).
    - Bổ sung `TC_REG_56` (State Transition & Security tương tác chéo `FR-01` ↔ `FR-02`: đăng ký trùng email đang bị khóa 30s không được reset `login_attempts`/`locked_until`).
    - Phân tích đầy đủ nguyên nhân AI bỏ sót cho cả 6 test cases theo 3 nhóm của Mục 6.3 (*Prompt quality, Model limitations, Characteristics of the API*).
  - Tổng số test cases của API 1 sẵn sàng thực thi: **56 test cases**.

---

### Interaction #23 — Git Commit bước Extend cho API 1 (`POST /api/register`)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-05 10:53 +07:00`
- **Your prompt:**
  > `Hãy tạo commit trước`
- **The AI output:**
  - Stage và tạo Git commit cho bước Extend của API 1 (`hw06/api1-register/human-review.md`, `hw06/api1-register/08-extended-test-cases.md`, và `hw06/reports/ai-audit-report.md`): `[23120183] api1: extend test suite with 6 human test cases`.

---

### Interaction #24 — API 1 (`POST /api/register`) — Thực thi Postman/Newman & Báo cáo Lỗi
- **Name of the AI tool:** Antigravity (Gemini 4 Neon)
- **Date and time:** `2026-12-06 16:04 +07:00`
- **Your prompt:**
  > `Bắt đầu thực thi api 1`
- **The AI output:**
  - Tạo Postman Environment (`hw06/postman/eshop-local.postman_environment.json`), script sinh Collection (`hw06/postman/generate-collection.js`), Master Collection đủ 56 test cases (`hw06/postman/eshop-hw06-23120183.postman_collection.json`) với Collection-level Pre-request Script gắn `X-Student-Id: 23120183` & `console.log`, và Data-Driven Collection + CSV (`hw06/postman/eshop-data-driven-api1.postman_collection.json`, `hw06/postman/data/api1-register-data.csv`).
  - Khởi chạy backend tại `http://localhost:3000` và chạy Newman xuất HTML reports (`hw06/reports/newman-api1-report.html`, `hw06/reports/newman-api1-datadriven-report.html`) và JSON summary (`hw06/reports/newman-api1-summary.json`):
    - Master Suite: 56 logical TCs (**17 Passed**, **39 Failed**); 84 HTTP requests (0 lỗi mạng); 222 assertions (182 passed, 40 failed).
    - Data-Driven Suite: 8 iterations (**2 Passed**, **6 Failed**); 16 assertions (10 passed, 6 failed).
  - Truy vấn trực tiếp `backend/database.sqlite` xác minh lỗi `SEC-01` (mật khẩu lưu plaintext) và đối chiếu `backend/server.js`.
  - Lập báo cáo thực thi & 9 Bug Reports chi tiết (`BUG-REG-01` → `BUG-REG-09`, bao gồm các bug phát hiện nhờ Human Extend `TC_REG_53A`, `TC_REG_54`, `TC_REG_55A`, `TC_REG_56`) tại `hw06/api1-register/09-execution-and-bugs.md`.

---

### Interaction #25 — Hướng dẫn thu thập bằng chứng & giải đáp về Postman CLI
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 16:32 +07:00`
- **Your prompt:**
  > `Hướng dẫn lấy bằng chứng, có postman cli thay vì ui không`
- **The AI output:**
  - Kiểm tra trên máy: hiện đã cài `newman` (`AppData\Roaming\npm\newman.ps1`), chưa cài `postman` CLI.
  - Giải thích có Postman CLI (`postman`), nhưng bài tập yêu cầu dùng **Newman** (`newman run ...`) để xuất HTML report, và bản thân Newman đã là CLI chạy được không cần UI; tuy nhiên để đáp ứng an toàn tuyệt đối tiêu chí *"console screenshot from your pre-request script"* ở Mục 11, hướng dẫn cả cách lấy bằng chứng thuần CLI (`newman --verbose` / `curl`) lẫn cách chụp nhanh Postman Console trên Desktop UI.
  - Liệt kê hướng dẫn chi tiết cách chụp/lưu đầy đủ các loại bằng chứng cho HW06 (Header `X-Student-Id`, Newman localhost output, ảnh lỗi trên GitHub Issues, CI/CD 2 runs, sơ đồ tự vẽ).

---

### Interaction #26 — Đánh giá tính hợp lệ của Newman CLI screenshot và kiểm kê bằng chứng hiện có
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 16:37 +07:00`
- **Your prompt:**
  > `Đối với yêu cầu của bài tập thì chụp màn hình newman cli pre-request có đáp ứng đủ không, hiện tại thì có thể lấy được tới bằng chứng ào`
- **The AI output:**
  - Phân tích Mục 11 (*Anti-AI-Cheat Constraints*): Newman CLI in `console.log` của pre-request script + request headers chứng minh được về mặt kỹ thuật, nhưng vì Mục 11 tách riêng dòng *"console screenshot from your pre-request script"* và *"The Newman run output..."*, nên an toàn nhất là chụp thêm Postman Console trên Postman App (hoặc dùng cả Newman `--verbose` và Postman Console).
  - Kiểm kê chính xác các bằng chứng đã có/lấy được ngay sau khi xong API 1 (HTML reports, Newman CLI localhost, console pre-request, ảnh chụp 9 bugs API 1 & tạo GitHub Issues) so với các bằng chứng phải đợi sau khi xong API 2, API 3, CI/CD và Agent Skill.

---

### Interaction #27 — Hướng dẫn từng bước thực hiện lấy bằng chứng cho API 1
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 16:40 +07:00`
- **Your prompt:**
  > `Bắt đầu hướng dẫn thực hiện lấy các bằng chứng`
- **The AI output:**
  - Cung cấp quy trình 4 bước chi tiết để thu thập bằng chứng cho API 1 và lưu vào `hw06/evidence/`: (1) khởi chạy `backend/server.js` tại `localhost:3000`; (2) chụp Postman Console / Newman CLI hiển thị `X-Student-Id: 23120183` từ Pre-request Script; (3) chụp output Newman khớp `localhost:3000` và trang Summary của `newman-api1-report.html`; (4) chụp bằng chứng từng lỗi `BUG-REG-01` → `BUG-REG-09` (từ tab Failed Tests của Newman HTML report + câu truy vấn SQLite cho `BUG-REG-05`), mở Issues trên GitHub kèm ảnh đính kèm và chụp lại trang GitHub Issues.

---

### Interaction #28 — Hướng dẫn cài đặt Postman Desktop trên Windows
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 16:43 +07:00`
- **Your prompt:**
  > `Cài postman desktop như thế nào`
- **The AI output:**
  - Kiểm tra hệ thống xác nhận chưa cài Postman Desktop và đã có sẵn `winget.exe`.
  - Hướng dẫn 2 cách cài đặt trên Windows (`winget install -e --id Postman.Postman` hoặc tải trực tiếp từ `https://www.postman.com/downloads/`) kèm lưu ý đăng nhập để sử dụng đầy đủ tính năng Workspace/Runner/Monitor/Mock Server và gọi trực tiếp `localhost:3000`.

---

### Interaction #29 — Cài đặt Postman Desktop qua winget
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 16:45 +07:00`
- **Your prompt:**
  > `Bắt đầu cài postman`
- **The AI output:**
  - Thực thi `winget install -e --id Postman.Postman --accept-source-agreements --accept-package-agreements`, tải và cài đặt thành công **Postman Desktop v12.39.6**.

---

### Interaction #30 — Kiểm tra và lưu bằng chứng Postman Console (`X-Student-Id: 23120183`)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 16:54 +07:00`
- **Your prompt:**
  > `[Đính kèm ảnh chụp Postman Desktop & Postman Console cho TC_REG_01]`
- **The AI output:**
  - Xác nhận ảnh chụp đạt chuẩn Mục 11 (*Anti-AI-Cheat Constraints*): hiển thị rõ Environment `EShop Local Environment (23120183)`, request `POST http://localhost:3000/api/register`, log `[Pre-request] X-Student-Id: "23120183"`, Request Header `X-Student-Id: "23120183"`, và kết quả `Test Results 3/3`.
  - Lưu ảnh bằng chứng vào `hw06/evidence/01-prerequest-console-postman.jpg`.

---

### Interaction #31 — Xác nhận tiếp tục lấy bằng chứng Newman CLI & GitHub Issues cho API 1
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 16:55 +07:00`
- **Your prompt:**
  > `1`
- **The AI output:**
  - Cung cấp checklist lệnh chạy Newman CLI hiển thị `http://localhost:3000` và hướng dẫn trích xuất ảnh minh họa từ tab **Failed Tests** của `newman-api1-report.html` + câu truy vấn SQLite để mở 9 GitHub Issues (`BUG-REG-01` → `BUG-REG-09`) kèm ảnh chụp đính kèm.

---

### Interaction #32 — Kiểm tra và lưu ảnh chạy Backend + Newman CLI trên máy sinh viên
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 16:59 +07:00`
- **Your prompt:**
  > `[Đính kèm ảnh chụp 2 Terminal: Backend localhost:3000 & Newman CLI output]`
- **The AI output:**
  - Xác nhận ảnh chụp cho thấy server `node server.js` chạy tại `http://localhost:3000` (kèm stack trace `TypeError` của `BUG-REG-06`) và Newman CLI báo cáo tới failure thứ 40 (`TC_REG_55A`, `TC_REG_56`).
  - Lưu ảnh vào `hw06/evidence/02-server-and-newman-failures.jpg` và gợi ý chụp thêm 1 tấm gọn hơn hiển thị trọn bảng Summary + hostname `http://localhost:3000` trong cùng khung hình.

---

### Interaction #33 — Lưu ảnh bằng chứng Newman CLI Summary khớp `http://localhost:3000` (API 1)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 17:01 +07:00`
- **Your prompt:**
  > `[Đính kèm ảnh chụp Newman CLI --reporter-cli-no-failures]`
- **The AI output:**
  - Xác nhận ảnh chụp hiển thị trọn vẹn trong 1 khung hình: lệnh `newman run`, pre-request log `X-Student-Id: 23120183`, URL `http://localhost:3000/...`, assertion `[Global] X-Student-Id header attached (23120183)`, và toàn bộ bảng summary (`84 requests`, `222 assertions`, `40 failed`).
  - Lưu ảnh vào `hw06/evidence/03-newman-api1-summary-localhost.jpg`.

---

### Interaction #34 — Tạo script tự động mở GitHub Issues bằng Access Token cục bộ
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 17:02 +07:00`
- **Your prompt:**
  > `Hãy tạo giúp tôi gh issues bằng access token của gh`
- **The AI output:**
  - Kiểm tra biến môi trường xác nhận chưa có `GITHUB_TOKEN` / `GH_TOKEN` và lưu ý không dán token bí mật trực tiếp vào khung chat.
  - Tạo file dữ liệu `hw06/api1-register/bugs-api1.json` (9 bugs `BUG-REG-01` → `BUG-REG-09`) và script `hw06/scripts/create-github-issues.js` (hỗ trợ `--dry-run`, chống tạo trùng lặp theo Bug ID, tự động nhúng ảnh từ `hw06/evidence/bugs/` khi đã push lên nhánh `main`).

---

### Interaction #35 — Hướng dẫn cách lấy nhanh 9 ảnh chụp lỗi (`BUG-REG-01` → `BUG-REG-09`)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 17:06 +07:00`
- **Your prompt:**
  > `Cách lấy 9 ảnh issue`
- **The AI output:**
  - Tạo sẵn thư mục `hw06/evidence/bugs/`.
  - Hướng dẫn lấy nhanh 9 ảnh trực tiếp từ tab **Failed Tests** trong `hw06/reports/newman-api1-report.html` (mở từng case đại diện `TC_REG_27`/`14`/`21`/`32`/`38[3]`/`46`/`53A`/`44[3]`/`39[3]` kèm lệnh SQLite cho `BUG-REG-05`) và lưu đúng tên `BUG-REG-01.png` → `BUG-REG-09.png`.

---

### Interaction #36 — Kiểm tra và lưu ảnh bằng chứng `BUG-REG-01.png`
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 17:13 +07:00`
- **Your prompt:**
  > `[Đính kèm ảnh chụp TC_REG_27 - Empty JSON body {}]`
- **The AI output:**
  - Xác nhận ảnh chụp `TC_REG_27` hiển thị rõ `POST http://localhost:3000/api/register`, `X-Student-Id: 23120183`, Request Body `{}` và Response Code `200 - OK`.
  - Lưu ảnh vào `hw06/evidence/bugs/BUG-REG-01.png` và lưu ý với các lỗi lộ dữ liệu (`BUG-REG-05`, `06`, `08`, `09`) cần chụp thấy thêm phần `RESPONSE BODY`.

---

### Interaction #37 — Lưu 4 ảnh bằng chứng `BUG-REG-02`, `BUG-REG-03`, `BUG-REG-04`, `BUG-REG-07`
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 17:17 +07:00`
- **Your prompt:**
  > `[Đính kèm 4 ảnh chụp TC_REG_14, TC_REG_21, TC_REG_32, TC_REG_53A]`
- **The AI output:**
  - Phân loại và lưu 4 ảnh chuẩn xác vào `hw06/evidence/bugs/`: `BUG-REG-02.png` (`TC_REG_14`), `BUG-REG-03.png` (`TC_REG_21`), `BUG-REG-04.png` (`TC_REG_32`), và `BUG-REG-07.png` (`TC_REG_53A`).

---

### Interaction #38 — Lưu ảnh bằng chứng `BUG-REG-05.png` (`SEC-01` lộ plaintext password)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 17:18 +07:00`
- **Your prompt:**
  > `[Đính kèm ảnh chụp TC_REG_38 [Step 3] - GET /api/users/me]`
- **The AI output:**
  - Xác nhận ảnh chụp hiển thị rõ `GET http://localhost:3000/api/users/me`, `X-Student-Id: 23120183` và `RESPONSE BODY` lộ nguyên `"password": "Password123!"`.
  - Lưu ảnh vào `hw06/evidence/bugs/BUG-REG-05.png`.

---

### Interaction #39 — Lưu ảnh bằng chứng `BUG-REG-06.png` (`HTTP 500` & `TypeError` stack trace)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 17:21 +07:00`
- **Your prompt:**
  > `Tôi đã tách evidence thành 2 ảnh khác nhau do quá dài` *(kèm ảnh `RESPONSE BODY` của `TC_REG_46`)*
- **The AI output:**
  - Xác nhận ảnh chụp hiển thị rõ `REQUEST BODY`, `Content-Type: text/html`, và `RESPONSE BODY` chứa `TypeError: Cannot destructure property 'name' of 'req.body' as it is undefined`.
  - Lưu ảnh vào `hw06/evidence/bugs/BUG-REG-06.png`.

---

### Interaction #40 — Lưu phần đầu ảnh `BUG-REG-06-header.png` và hỗ trợ nhúng nhiều ảnh vào Issue
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 17:22 +07:00`
- **Your prompt:**
  > `[Đính kèm ảnh phần trên của TC_REG_46: 500 Internal Server Error + Content-Type: text/plain]`
- **The AI output:**
  - Lưu ảnh phần đầu vào `hw06/evidence/bugs/BUG-REG-06-header.png`.
  - Cập nhật `hw06/scripts/create-github-issues.js` và `hw06/api1-register/bugs-api1.json` để hỗ trợ nhúng nhiều ảnh theo thứ tự (`screenshots` array) trong cùng một GitHub Issue.

---

### Interaction #41 — Lưu 2 phần ảnh bằng chứng `BUG-REG-08` (Stored XSS `TC_REG_44 [Step 3]`)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 17:23 +07:00`
- **Your prompt:**
  > `[Đính kèm 2 ảnh phần đầu & phần RESPONSE BODY của TC_REG_44 [Step 3]]`
- **The AI output:**
  - Lưu 2 ảnh vào `hw06/evidence/bugs/BUG-REG-08-header.png` và `hw06/evidence/bugs/BUG-REG-08.png`.
  - Cập nhật `hw06/api1-register/bugs-api1.json` để Issue `BUG-REG-08` hiển thị đủ cả 2 ảnh.

---

### Interaction #42 — Lưu 2 phần ảnh bằng chứng `BUG-REG-09` (`SEC-03` Broken Access Control)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 17:24 +07:00`
- **Your prompt:**
  > `[Đính kèm 2 ảnh phần đầu & phần RESPONSE BODY của TC_REG_39 [Step 3]]`
- **The AI output:**
  - Lưu 2 ảnh vào `hw06/evidence/bugs/BUG-REG-09-header.png` và `hw06/evidence/bugs/BUG-REG-09.png`, hoàn tất trọn bộ ảnh bằng chứng cho cả 9 bugs của API 1.
  - Cập nhật `hw06/api1-register/bugs-api1.json` để Issue `BUG-REG-09` nhúng đủ cả 2 ảnh.

---

### Interaction #43 — Git Commit bước Execute & Bug Evidence cho API 1 (`POST /api/register`)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 17:26 +07:00`
- **Your prompt:**
  > `commit`
- **The AI output:**
  - Cập nhật `.gitignore` bỏ qua `hw06/reports/*-summary.json`, khôi phục `backend/database.sqlite` về trạng thái gốc.
  - Stage toàn bộ Postman Collection/Environment/CSV, Newman HTML Reports, `09-execution-and-bugs.md`, `bugs-api1.json`, `create-github-issues.js`, 15 ảnh bằng chứng trong `hw06/evidence/` và `ai-audit-report.md`.
  - Tạo Git commit `[23120183] api1: execute Postman/Newman suites, collect evidence & bug reports`.

---

### Interaction #44 — Xử lý lỗi `HTTP 403 Resource not accessible by personal access token` khi tạo GitHub Issues
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 17:35 +07:00`
- **Your prompt:**
  > `[Output lỗi HTTP 403 Resource not accessible by personal access token khi chạy create-github-issues.js]`
- **The AI output:**
  - Chẩn đoán nguyên nhân đặc trưng của GitHub Fine-grained PAT: `GET /issues` thành công trên repo public nhưng `POST /issues` bị 403 do token đang chọn phạm vi *"Public Repositories (read-only)"* hoặc thiếu quyền `Issues: Read and write` trên repo `faker26052005-lgtm/eshop-sut-hw06`.
  - Hướng dẫn sửa lại quyền trên PAT (hoặc dùng Classic PAT tick `public_repo`) và chạy lại lệnh.

---

### Interaction #45 — Hướng dẫn bật tính năng GitHub Issues trên repository fork
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 17:40 +07:00`
- **Your prompt:**
  > `Cách enable github issues`
- **The AI output:**
  - Giải thích repo fork trên GitHub mặc định bị tắt tab Issues; hướng dẫn vào `Settings → General → Features` và tick chọn **Issues** trên `faker26052005-lgtm/eshop-sut-hw06`, sau đó chạy lại `create-github-issues.js`.

---

### Interaction #46 — Xác nhận tạo thành công 9 GitHub Issues (`#1`–`#9`) cho API 1
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 17:42 +07:00`
- **Your prompt:**
  > `Ok đã tạo thành công các issues`
- **The AI output:**
  - Xác nhận file `hw06/api1-register/created-issues.json` ghi nhận đủ 9 GitHub Issues `#1` → `#9` (`https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/1` → `9`).
  - Cập nhật bảng liên kết GitHub Issues vào `hw06/api1-register/09-execution-and-bugs.md`.

---

### Interaction #47 — Commit link Issues API 1 & Bắt đầu API 2 (`POST /api/checkout`) — Bước 1: Spec Analysis
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 17:44 +07:00`
- **Your prompt:**
  > `OK` *(commit cập nhật GitHub Issues của API 1 và bắt đầu API 2 — Bước 1 Spec Analysis)*
- **The AI output:**
  - Tạo Git commit `2e5bb69` (`[23120183] api1: link created GitHub Issues #1-#9 to bug report`).
  - Tạo tài liệu `hw06/api2-checkout/01-spec-analysis.md`: phân tích đặc tả `POST /api/checkout` (`FR-08`) từ `api_specification.md` và `README.md`, bao gồm contract, ràng buộc `total_amount` & `shipping_address`, mô hình 4 trạng thái giỏ hàng/đơn hàng, bảo mật (`SEC-02`, `SEC-04`, `SEC-05`, Price Tampering, Mass Assignment `user_id`/`status`) và 4 khoảng trống đặc tả cho bước Audit.

---

### Interaction #48 — API 2 (`POST /api/checkout`) — Bước 2: Domain Partitions & BVA
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 17:55 +07:00`
- **Your prompt:**
  > `Sang bước 2`
- **The AI output:**
  - Tạo tài liệu `hw06/api2-checkout/02-domain-partitions.md` gồm bảng phân vùng tương đương (EP) & giá trị biên (BVA) cho `total_amount`, `shipping_address` (áp dụng nguyên tắc không giới hạn độ dài của `README.md`), và cấu trúc payload (`{}`, malformed JSON, array `[]`, primitive).
  - Sinh **21 test cases** độc lập (`TC_CHK_DP_01` → `TC_CHK_DP_21`: 4 valid + 17 invalid/tampering/robustness).

---

### Interaction #49 — API 2 (`POST /api/checkout`) — Bước 3: State Transitions
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 17:57 +07:00`
- **Your prompt:**
  > `Tiếp tục`
- **The AI output:**
  - Tạo tài liệu `hw06/api2-checkout/03-state-transitions.md` mô hình hóa 6 trạng thái chuyển đổi liên quan tới giỏ hàng và vòng đời đơn hàng (`FR-07`, `FR-08`, `FR-10`).
  - Sinh **9 test cases** độc lập (`TC_CHK_ST_01` → `TC_CHK_ST_09`): giỏ trống bị chặn, checkout tạo đơn `pending` & xóa giỏ hàng, chặn double checkout, gộp số lượng sản phẩm trùng (`FR-07`), chuyển tiếp/hủy đơn theo máy trạng thái `FR-10` (`pending`/`confirmed`/`shipping`/`canceled`), checkout lỗi giữ nguyên giỏ, cô lập giỏ hàng giữa 2 user, và checkout mới độc lập sau khi hủy đơn.

---

### Interaction #50 — API 2 (`POST /api/checkout`) — Bước 4: Security Testing (`SEC-01`–`SEC-07` & `FR-08`)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 18:00 +07:00`
- **Your prompt:**
  > `Tiếp tục bước 4`
- **The AI output:**
  - Tạo tài liệu `hw06/api2-checkout/04-security.md` ánh xạ `SEC-01`–`SEC-07` và quy tắc nghiệp vụ `FR-08`/`FR-10`/`FR-18` lên `POST /api/checkout`.
  - Sinh **12 test cases** bảo mật (`TC_CHK_SEC_01` → `TC_CHK_SEC_12`): JWT auth (`missing`, `malformed`, `tampered`, `alg: none`), sửa `total_amount` & giá sản phẩm trong giỏ (`Price Tampering`), Mass Assignment (`user_id`, `status="delivered"`), IDOR đọc/hủy đơn người khác, Stored XSS trong `shipping_address`, SQL Injection và Object Injection.

---

### Interaction #51 — API 2 (`POST /api/checkout`) — Bước 5: Schema Validation & Tổng hợp Test Suite
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 18:01 +07:00`
- **Your prompt:**
  > `tiếp luôn`
- **The AI output:**
  - Tạo `hw06/api2-checkout/05-schema-validation.md`: định nghĩa JSON Schema cho response `POST /api/checkout`, đối tượng đơn hàng ở `GET /api/orders/my-orders`, response lỗi `4xx`, và **4 test cases** (`TC_CHK_SC_01` → `TC_CHK_SC_04`).
  - Tạo `hw06/api2-checkout/06-generated-test-suite.md`: tổng hợp đầy đủ **46 test cases** (`TC_CHK_01` → `TC_CHK_46`, vượt mức ≥ 35 test cases/API) sẵn sàng cho bước Audit & Git commit `api2: generate`.

---

### Interaction #52 — Git Commit bước Generate cho API 2 (`POST /api/checkout`)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 18:03 +07:00`
- **Your prompt:**
  > `Tạo git commit`
- **The AI output:**
  - Stage và tạo Git commit cho bước Generate của API 2 (`hw06/api2-checkout/01..06` và `hw06/reports/ai-audit-report.md`): `[23120183] api2: generate 46 test cases step-by-step (POST /api/checkout)`.

---

### Interaction #53 — API 2 (`POST /api/checkout`) — Audit toàn bộ 46 TC AI & 5 TC Mở rộng theo chuẩn `README.md`
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 18:12 +07:00`
- **Your prompt:**
  > `Tôi đã bổ sung các test case thêm, Thực hiện review toàn bộ các test case theo chuẩn của readme.md như api 1`
- **The AI output:**
  - Đọc `hw06/api2-checkout/extended-testcase.md` (`TC_CHK_47` → `TC_CHK_51`) và thực hiện Audit toàn bộ 46 test cases AI sinh (`TC_CHK_01` → `TC_CHK_46`) + 5 test cases bổ sung theo nguồn chân lý `README.md` tại `hw06/api2-checkout/07-audit-review.md`:
    - 46 test cases AI sinh: **`34 VALID`**, **`0 INVALID`**, **`12 INCOMPLETE`** (chủ yếu do thiếu bước `GET /api/orders/my-orders` kiểm chứng giá trị `total_amount` / `shipping_address` đã lưu, kỳ vọng điều kiện ở `TC_CHK_05` & `08`, tiêu chí `SEC-04` ở `TC_CHK_40`, và mâu thuẫn nội tại schema ở `TC_CHK_43`).
    - Đối với `extended-testcase.md`: phát hiện và loại bỏ giả định `stock=0` ở `TC_CHK_49` vì `README.md` (`FR-15`) không có thuộc tính tồn kho; ghi rõ `TC_CHK_48` là kỳ vọng suy luận nhất quán dữ liệu vì `README.md` không quy định khóa giá.
  - Tạo `hw06/api2-checkout/08-extended-test-cases.md` chuẩn hóa 5 test cases Extend kèm phân tích nguyên nhân AI bỏ sót theo Mục 6.3 (*Model limitations, Prompt quality, Characteristics of the API*), nâng tổng bộ test API 2 lên **51 test cases**.

---

### Interaction #54 — API 2 (`POST /api/checkout`) — Commit Audit/Extend & Thực thi Newman + Báo cáo Lỗi
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 18:16 +07:00`
- **Your prompt:**
  > `OK` *(commit `api2: audit` & `api2: extend` và thực thi kiểm thử API 2 trên Postman/Newman)*
- **The AI output:**
  - Tạo 2 Git commits tách biệt cho API 2: `d06ce27` (`api2: audit`) và `f3d5bc1` (`api2: extend`).
  - Tạo `hw06/postman/api2-checkout-builder.js`, cập nhật `hw06/postman/generate-collection.js` để gộp đủ **API 1 + API 2** vào `eshop-hw06-23120183.postman_collection.json`, tạo bộ Data-Driven `eshop-data-driven-api2.postman_collection.json` + `api2-checkout-data.csv`, và script `hw06/scripts/run-api2-special-tests.js` kiểm tra `TC_CHK_47` (race condition song song `Promise.all`) & `TC_CHK_51` (header `X-Student-Id`).
  - Thực thi trên `http://localhost:3000`:
    - Newman Master API 2: 50 logical TCs (`21 Passed`, `29 Failed`; `250` requests; `346` assertions: `313 Passed`, `33 Failed`; `0` lỗi script).
    - Data-Driven API 2: 6 iterations (`2 Passed`, `4 Failed`).
    - Special script: `TC_CHK_47` FAILED (song song tạo 2 đơn & giỏ còn nguyên), `TC_CHK_51A/B/C` PASSED → Tổng API 2: **51 TCs (21 Passed, 30 Failed)**.
  - Kiểm chứng SQLite bảng `orders` và tổng hợp **8 Bug Reports chi tiết** (`BUG-CHK-01` → `BUG-CHK-08`) tại `hw06/api2-checkout/09-execution-and-bugs.md` + `hw06/api2-checkout/bugs-api2.json`.

---

### Interaction #55 — Lập bảng Mapping Bug ↔ Test Case để chụp bằng chứng API 2
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 18:30 +07:00`
- **Your prompt:**
  > `Mapping bug và test case để chụp màn hình`
- **The AI output:**
  - Tạo bảng ánh xạ 8 bug của API 2 (`BUG-CHK-01` → `BUG-CHK-08`) sang tên test card chính xác trong `hw06/reports/newman-api2-report.html` (tab **Failed Tests**) và nội dung cần hiển thị trong mỗi ảnh chụp.

---

### Interaction #56 — Lưu 2 phần ảnh bằng chứng `BUG-CHK-01` (`FR-08` Price Tampering)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 18:33 +07:00`
- **Your prompt:**
  > `[Đính kèm 2 ảnh TC_CHK_35 [Verify] phần đầu & phần RESPONSE BODY]`
- **The AI output:**
  - Lưu 2 ảnh vào `hw06/evidence/bugs/BUG-CHK-01-header.jpg` và `hw06/evidence/bugs/BUG-CHK-01.png` (hiển thị `"total_amount": 1000`), cập nhật `bugs-api2.json` để nhúng đủ cả 2 ảnh.

---

### Interaction #57 — Lưu 2 phần ảnh bằng chứng `BUG-CHK-02` (Validation `{}`)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 18:35 +07:00`
- **Your prompt:**
  > `[Đính kèm 2 ảnh TC_CHK_18 - Empty JSON body {}]`
- **The AI output:**
  - Lưu 2 ảnh vào `hw06/evidence/bugs/BUG-CHK-02-header.jpg` và `hw06/evidence/bugs/BUG-CHK-02.png`, cập nhật `bugs-api2.json` để nhúng đủ cả 2 ảnh.

---

### Interaction #58 — Lưu 2 phần ảnh bằng chứng `BUG-CHK-03` (Empty Cart Checkout)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 18:36 +07:00`
- **Your prompt:**
  > `[Đính kèm 2 ảnh TC_CHK_22 - Checkout with empty cart]`
- **The AI output:**
  - Lưu 2 ảnh vào `hw06/evidence/bugs/BUG-CHK-03-header.jpg` và `hw06/evidence/bugs/BUG-CHK-03.png`, cập nhật `bugs-api2.json` để nhúng đủ cả 2 ảnh.

---

### Interaction #59 — Lưu 2 phần ảnh bằng chứng `BUG-CHK-04` (Cart Not Cleared After Checkout)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 18:37 +07:00`
- **Your prompt:**
  > `[Đính kèm 2 ảnh TC_CHK_23 [Verify 1] - GET /api/cart sau checkout]`
- **The AI output:**
  - Lưu 2 ảnh vào `hw06/evidence/bugs/BUG-CHK-04-header.jpg` và `hw06/evidence/bugs/BUG-CHK-04.png`, cập nhật `bugs-api2.json` để nhúng đủ cả 2 ảnh.

---

### Interaction #60 — Lưu 2 phần ảnh bằng chứng `BUG-CHK-05` (Cart Duplicate Item Not Merged)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 18:39 +07:00`
- **Your prompt:**
  > `[Đính kèm 2 ảnh TC_CHK_25 [Pre-check] - GET /api/cart trả về dòng trùng id=5]`
- **The AI output:**
  - Lưu 2 ảnh vào `hw06/evidence/bugs/BUG-CHK-05-header.jpg` và `hw06/evidence/bugs/BUG-CHK-05.png`, cập nhật `bugs-api2.json` để nhúng đủ cả 2 ảnh.

---

### Interaction #61 — Lưu 2 phần ảnh bằng chứng `BUG-CHK-06` (`FR-10` Cancel Order in `shipping`)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 18:40 +07:00`
- **Your prompt:**
  > `[Đính kèm 2 ảnh TC_CHK_27 [Order B - Step 5] - Hủy đơn ở trạng thái shipping]`
- **The AI output:**
  - Lưu 2 ảnh vào `hw06/evidence/bugs/BUG-CHK-06-header.jpg` và `hw06/evidence/bugs/BUG-CHK-06.png`, cập nhật `bugs-api2.json` để nhúng đủ cả 2 ảnh.

---

### Interaction #62 — Lưu 2 phần ảnh bằng chứng `BUG-CHK-07` (IDOR `GET /api/orders/:id`)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 18:41 +07:00`
- **Your prompt:**
  > `[Đính kèm 2 ảnh TC_CHK_39 [Step 3] - IDOR GET /api/orders/:id]`
- **The AI output:**
  - Lưu 2 ảnh vào `hw06/evidence/bugs/BUG-CHK-07-header.jpg` và `hw06/evidence/bugs/BUG-CHK-07.png`, cập nhật `bugs-api2.json` để nhúng đủ cả 2 ảnh.

---

### Interaction #63 — Lưu 2 phần ảnh bằng chứng `BUG-CHK-08` (Stored XSS `SEC-04`) & Kiểm tra tổng bộ ảnh API 2
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 18:41 +07:00`
- **Your prompt:**
  > `[Đính kèm 2 ảnh TC_CHK_40 [Step 2] - Stored XSS shipping_address]`
- **The AI output:**
  - Lưu 2 ảnh vào `hw06/evidence/bugs/BUG-CHK-08-header.jpg` và `hw06/evidence/bugs/BUG-CHK-08.png`, cập nhật `bugs-api2.json` để nhúng đủ 16 ảnh cho 8 bugs của API 2.

---

### Interaction #64 — Git Commit bước Execute & Bug Evidence cho API 2 (`POST /api/checkout`)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 18:43 +07:00`
- **Your prompt:**
  > `OK`
- **The AI output:**
  - Khôi phục `backend/database.sqlite` về trạng thái gốc.
  - Stage toàn bộ Postman collection/CSV cập nhật, Newman HTML reports API 2, `run-api2-special-tests.js`, `api2-special-tests-result.json`, `09-execution-and-bugs.md`, `bugs-api2.json`, 16 ảnh `hw06/evidence/bugs/BUG-CHK-*`, và `ai-audit-report.md`.
  - Tạo Git commit `[23120183] api2: execute Postman/Newman & race suites, collect 16 bug screenshots`.

---

### Interaction #65 — Commit link Issues API 2 & Bắt đầu API 3 (`POST /api/admin/coupons`) — Bước 1: Spec Analysis
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 20:08 +07:00`
- **Your prompt:**
  > `Chuyển sang API 3`
- **The AI output:**
  - Xác nhận API 2 đã tạo thành công 8 GitHub Issues `#10`–`#17` (`hw06/api2-checkout/created-issues.json`), cập nhật link vào `hw06/api2-checkout/09-execution-and-bugs.md` và tạo commit `f94eae9` (`api2: link created GitHub Issues #10-#17`).
  - Tạo tài liệu `hw06/api3-coupons/01-spec-analysis.md`: phân tích đặc tả `POST /api/admin/coupons` (`FR-17`, `FR-12`, `FR-09`, `SEC-02`–`SEC-05`) cho cả 6 trường đầu vào (`code`, `type`, `discount_value`, `min_order_amount`, `expired_at`, `max_uses_per_user`), mô hình 5 trạng thái CRUD/apply, bảo mật phân quyền Admin và 4 khoảng trống đặc tả cho bước Audit.

---

### Interaction #66 — API 3 (`POST /api/admin/coupons`) — Bước 2: Domain Partitions & BVA
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 20:12 +07:00`
- **Your prompt:**
  > `OK`
- **The AI output:**
  - Tạo tài liệu `hw06/api3-coupons/02-domain-partitions.md` lập bảng EP/BVA cho đủ 6 tham số bắt buộc (`code`, `type`, `discount_value`, `min_order_amount`, `expired_at`, `max_uses_per_user`) và cấu trúc payload (`{}`, malformed JSON, `[]`).
  - Sinh **29 test cases** độc lập (`TC_CPN_DP_01` → `TC_CPN_DP_29`: 5 valid + 24 invalid/boundary cases).

---

### Interaction #67 — API 3 (`POST /api/admin/coupons`) — Bước 3: State Transitions
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 20:15 +07:00`
- **Your prompt:**
  > `OK`
- **The AI output:**
  - Tạo tài liệu `hw06/api3-coupons/03-state-transitions.md` mô hình hóa các chuyển đổi trạng thái CRUD của coupon (`Unused`, `Active`, `Deleted`, `Rejected`) và sinh **8 test cases** (`TC_CPN_ST_01` → `TC_CPN_ST_08`) bao gồm hậu điều kiện áp dụng ở `POST /api/apply-coupon` (`FR-09`), chặn trùng `SAVE10` & tạo lặp, vòng đời xóa/tái tạo (`DELETE`), lỗi không giữ rác, và mã có `expired_at` quá khứ.

---

### Interaction #68 — API 3 (`POST /api/admin/coupons`) — Bước 4: Security Testing (`SEC-02`–`SEC-05` & `FR-12`)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 20:16 +07:00`
- **Your prompt:**
  > `OK`
- **The AI output:**
  - Tạo tài liệu `hw06/api3-coupons/04-security.md` ánh xạ `SEC-02`–`SEC-05` & `FR-12` lên `POST /api/admin/coupons` và sinh **11 test cases** bảo mật (`TC_CPN_SEC_01` → `TC_CPN_SEC_11`): JWT auth, **kiểm tra leo thang đặc quyền `role = 'user'` (`SEC-03` / `FR-12`)** cho cả seed user và user mới đăng ký, Stored XSS trong `code`, SQLi trong `code`/`type`/`expired_at`, Mass Assignment (`id=1`, `is_active=0`) và Object Injection.

---

### Interaction #69 — API 3 (`POST /api/admin/coupons`) — Bước 5: Schema Validation & Tổng hợp Test Suite
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 20:19 +07:00`
- **Your prompt:**
  > `OK`
- **The AI output:**
  - Tạo `hw06/api3-coupons/05-schema-validation.md`: định nghĩa JSON Schema cho response tạo coupon, thực thể coupon ở `GET /api/coupons`, và error responses (`400`/`401`/`403`), cùng **4 test cases** (`TC_CPN_SC_01` → `TC_CPN_SC_04`).
  - Tạo `hw06/api3-coupons/06-generated-test-suite.md`: tổng hợp đầy đủ **52 test cases** (`TC_CPN_01` → `TC_CPN_52`, vượt mức ≥ 35 test cases/API) sẵn sàng cho bước Audit & Git commit `api3: generate`.

---

### Interaction #70 — API 3 (`POST /api/admin/coupons`) — Commit `api3: generate` & Giai đoạn Audit (52 Test Cases)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 20:26 +07:00`
- **Your prompt:**
  > `OK`
- **The AI output:**
  - Tạo Git commit `b7e0979` (`[23120183] api3: generate 52 test cases step-by-step (POST /api/admin/coupons)`) cho 6 tài liệu Bước 1–5 và `ai-audit-report.md`.
  - Tạo tài liệu Audit `hw06/api3-coupons/07-audit-review.md` đánh giá 52 test cases AI sinh theo `README.md` (`FR-17`, `FR-12`, `FR-09`, `SEC-02`–`SEC-05`) & `api_specification.md`: **37 `VALID` (71.2%)**, **0 `INVALID` (0.0%)**, **15 `INCOMPLETE` (28.8%)** (`TC_CPN_02`, `04`, `09`, `12`, `16`–`17`, `20`, `22`, `26`, `31`, `34`, `37`, `44`, `46`–`47`), đồng thời chốt Test Oracle chuẩn và gợi ý các góc nhìn còn thiếu cho giai đoạn **Extend (≥ 5 Human Test Cases)**.

---

### Interaction #71 — API 3 (`POST /api/admin/coupons`) — Rà soát các Test Oracle cần chốt đối chiếu `README.md`
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 20:38 +07:00`
- **Your prompt:**
  > `Tôi vừa bổ sung các test case mở rộng, hãy liệt kê các oracle cần chốt để tránh hiểu nhầm readme`
- **The AI output:**
  - Đối chiếu trực tiếp `hw06/api3-coupons/human-review.md` (5 ca mở rộng `TC_CPN_53`–`57` và lưu ý ở Mục 3), `07-audit-review.md`, `README.md` (`FR-09`, `FR-12`, `FR-17`, `SEC-04`) và `api_specification.md` (Mục 5.1, 5.2, 6.4).
  - Liệt kê các nhóm Oracle cần chốt rõ để không hiểu nhầm hoặc áp đặt ngoài đặc tả `README.md`: (1) route alias `POST /api/coupons` vs `POST /api/admin/coupons` (`TC_CPN_56`); (2) biên ngày *"trước `expired_at`"* và lệch múi giờ UTC/`+07:00` (`TC_CPN_54`, `37`); (3) thời điểm ghi nhận `coupon_usage` (`apply-coupon` vs `checkout`) & cách truyền JWT/`user_id` (`TC_CPN_55`, `53`, `57`); (4) các ca AI kỳ vọng vượt quá chữ nghĩa `README.md` cần hạ về quan sát/đa nhánh (`TC_CPN_17` `percent=150`, `TC_CPN_34` hoa/thường, `TC_CPN_26` số thập phân `1.5`, `TC_CPN_12` hoa/thường `type`, `TC_CPN_44` `SEC-04` API vs UI); (5) hành vi `fixed > total_amount` (`FR-09`).

---

### Interaction #72 — API 3 (`POST /api/admin/coupons`) — Chốt Audit (`5c825eb`) & Hoàn thiện Giai đoạn Extend (58 Test Cases)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 20:50 +07:00`
- **Your prompt:**
  > `OK`
- **The AI output:**
  - Cập nhật `hw06/api3-coupons/07-audit-review.md` theo đúng biên bản chốt `README.md` (`TC_CPN_12`, `17`, `26`, `34`, `44`) cùng Mục 4 review 5 ca trong `human-review.md` và gợi ý ca thứ 6 (`TC_CPN_58`); tạo Git commit `5c825eb` (`[23120183] api3: audit 52 AI test cases and review human extended cases`).
  - Tạo `hw06/api3-coupons/08-extended-test-cases.md` chuẩn hóa **6 test cases mở rộng** (`TC_CPN_53` → `TC_CPN_58`) kèm phân tích chi tiết *"Vì sao AI bỏ sót"* (Mục 6.3), nâng tổng bộ test suite API 3 lên **58 test cases** (`TC_CPN_01` → `TC_CPN_58`) sẵn sàng giai đoạn Execute (`api3: extend` commit).

---

### Interaction #73 — API 3 (`POST /api/admin/coupons`) — Thực thi Newman, Kiểm chứng SQLite & Tổng hợp 8 Bugs (`BUG-CPN-01` → `08`)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 22:10 +07:00`
- **Your prompt:**
  > `bắt đầu`
- **The AI output:**
  - Tạo `hw06/postman/api3-coupons-builder.js`, tích hợp API 3 (`TC_CPN_01` → `TC_CPN_58`) vào `hw06/postman/generate-collection.js`, sinh `eshop-hw06-23120183.postman_collection.json`, `eshop-data-driven-api3.postman_collection.json`, và `hw06/postman/data/api3-coupons-data.csv`.
  - Thực thi thành công qua Newman trên `http://localhost:3000`: Master API 3 (**115** requests, **228** assertions / **46** failed → **24 PASS / 34 FAIL** trên 58 logical TCs; `0` lỗi script) và Data-Driven CSV (**8** iterations: **2 PASS / 6 FAIL**).
  - Kiểm chứng SQLite (`coupons`: 63 dòng gồm `null`/rỗng/âm/`1.5`/`"abc"`/`<script>`/`[object Object]`; `coupon_usage`: 0 dòng) và đối chiếu `backend/server.js` (dòng `356–488`), lập `hw06/api3-coupons/09-execution-and-bugs.md` và `hw06/api3-coupons/bugs-api3.json` cho **8 bugs** (`BUG-CPN-01` → `BUG-CPN-08`).

---

### Interaction #74 — API 3 (`POST /api/admin/coupons`) — Lưu 16 Ảnh Bằng chứng & Commit Giai đoạn Execute
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 22:33 +07:00`
- **Your prompt:**
  > *(Người dùng upload đủ 8 cặp ảnh bằng chứng `BUG-CPN-01` → `BUG-CPN-08` từ báo cáo Newman HTML)*
- **The AI output:**
  - Lưu chuẩn hóa đủ **16 ảnh bằng chứng** (`hw06/evidence/bugs/BUG-CPN-01-header.jpg` → `BUG-CPN-08.png`), đồng bộ đuôi `.jpg` cho `BUG-CPN-04.jpg` trong `hw06/api3-coupons/bugs-api3.json`.
  - Chạy kiểm tra `create-github-issues.js hw06/api3-coupons/bugs-api3.json --dry-run` xác nhận cả 8/8 bugs đều gắn đủ 16 link `raw.githubusercontent.com` hợp lệ, sẵn sàng tạo Git commit `api3: execute`, push lên GitHub và tạo Issues.

---

### Interaction #75 — API 3 (`POST /api/admin/coupons`) — Liên kết GitHub Issues `#18`–`#25` & Chuẩn bị Các Hạng mục Tổng kết
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-06 22:41 +07:00`
- **Your prompt:**
  > `OK`
- **The AI output:**
  - Đối chiếu `hw06/api3-coupons/created-issues.json`, cập nhật đầy đủ liên kết GitHub Issues **`#18`–`#25`** vào `hw06/api3-coupons/09-execution-and-bugs.md`, tạo Git commit liên kết Issues cho API 3.
  - Tổng hợp lộ trình hoàn tất các hạng mục còn lại của HW06 (`CI/CD GitHub Actions` 2 mẫu Pass/Fail trên toàn bộ suite 3 API, thiết kế `Agent Skill` + pseudocode, `AI Critique` 200–300 từ, file Excel Test Cases, Báo cáo chính MD/PDF, `git log` và đóng gói `.zip`).

---

### Interaction #76 — Rà soát Toàn bộ Workspace đối chiếu Yêu cầu Nộp bài `2026.HW06.API Testing_En.pdf`
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-08 21:13 +07:00`
- **Your prompt:**
  > `Rà soát lại nội dung các phần còn thiếu`
- **The AI output:**
  - Kiểm tra toàn bộ cây thư mục `eshop-sut-hw06/hw06/`, `git status`, `git log` (17 commits sạch sẽ từ `2f9bf2b` → `6b4d821`) và đối chiếu từng mục trong `2026.HW06.API Testing_En.pdf` (Mục 6–15).
  - Xác nhận phần cốt lõi 3 API (`148` AI TCs + `17` Extend TCs = `165` TCs; `25` GitHub Issues `#1`–`#25` với 44 ảnh lỗi) đã hoàn tất; liệt kê đầy đủ 9 hạng mục còn thiếu / cần hoàn chỉnh trước khi đóng gói `.zip` nộp Moodle.

---

### Interaction #77 — Lập Kế hoạch Thực hiện Toàn bộ Các Phần Còn Thiếu (5 Giai đoạn)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-08 21:19 +07:00`
- **Your prompt:**
  > `Lập kế hoạch thực hiện toàn bộ các phần còn thiếu`
- **The AI output:**
  - Kiểm tra công cụ sẵn có trên máy (`Python 3.10.11`, `Microsoft Edge` headless PDF) và lập kế hoạch **5 Giai đoạn** hoàn thiện toàn bộ các hạng mục còn thiếu của HW06 (`Master Newman Run & Postman Features`, `CI/CD GitHub Actions` 2 commits Pass/1-Fail, `Agent Skill Design & Pseudocode` + hướng dẫn tự vẽ PNG, `AI Critique` 200–300 từ & `Excel Workbook`, `Main Report MD/PDF` + `AI Audit MD/PDF` + `README.md` + `git-commit-log.txt` + đóng gói `.zip`).

---

### Interaction #78 — Giai đoạn 1: Chạy Master Newman Toàn Suite 3 API & Chốt Postman Features
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-08 21:33 +07:00`
- **Your prompt:**
  > `Bắt đầu phần 1`
- **The AI output:**
  - Kiểm tra cách ly dữ liệu giữa API 1, API 2 và API 3, rồi chạy gộp toàn bộ `eshop-hw06-23120183.postman_collection.json` qua Newman trên `http://localhost:3000` (`449` requests, `796` assertions / `119` failed, `0` lỗi script), xuất `hw06/reports/newman-master-report.html`.
  - Tạo `hw06/reports/postman-features-and-master-run.md` tổng hợp số liệu Master Newman, Data-Driven (`3` CSV) và liệt kê đầy đủ 8 tính năng Postman/Newman đã áp dụng; khôi phục `backend/database.sqlite` chuẩn bị commit Giai đoạn 1.

---

### Interaction #79 — Giải đáp Yêu cầu Ảnh Bằng chứng cho Bước Master Newman Run
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-08 21:38 +07:00`
- **Your prompt:**
  > `Có cần thiết phải có ảnh minh chứng cho bước chạy vừa rồi không?`
- **The AI output:**
  - Đối chiếu Mục 11 (`Anti-AI-Cheat Constraints`) và Mục 14 (`Submission Regulations`) trong `2026.HW06.API Testing_En.pdf`: phân tích ảnh đã đủ về mặt bắt buộc (`01-prerequest-console-postman.jpg`, `03-newman-api1-summary-localhost.jpg`, file `newman-master-report.html`) và đề xuất 1 ảnh tóm tắt Dashboard `newman-master-report.html` (tùy chọn) để báo cáo PDF trực quan hơn trước khi chuyển sang ảnh bắt buộc của CI/CD và Agent Skill.

---

### Interaction #80 — Lưu Ảnh Bằng chứng Master Newman Dashboard (`04-newman-master-summary.jpg`)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-08 21:41 +07:00`
- **Your prompt:**
  > *(Người dùng upload ảnh chụp Newman Run Dashboard của toàn bộ 3 API)*
- **The AI output:**
  - Lưu ảnh chụp vào `hw06/evidence/04-newman-master-summary.jpg` (`449` requests, `796` assertions / `119` failed, `0` lỗi script), cập nhật tham chiếu trong `hw06/reports/postman-features-and-master-run.md` và commit vào Git.

---

### Interaction #81 — Lập Kế hoạch Từng bước Thiết lập CI/CD Pipeline & 2 Sample Commits
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-08 21:44 +07:00`
- **Your prompt:**
  > `Trước tiên hãy lập cho tôi kế hoạch từng bước để có được pipeline và sample commit`
- **The AI output:**
  - Thiết kế kế hoạch 5 bước chi tiết cho Giai đoạn 2 (`CI/CD GitHub Actions`): chiến lược giữ nguyên SUT & bộ master `165` TCs kết hợp `eshop-ci-suite.postman_collection.json` làm cổng CI, kiểm thử cục bộ trước mỗi lần push, trình tự tách 2 lần push độc lập cho **Sample Commit 1 (All-Passing)** và **Sample Commit 2 (1-Failing `TC_CPN_53`)**, thu thập link + ảnh chụp Actions và hoàn thiện `hw06/reports/cicd-report.md`.

---

### Interaction #82 — Tạo GitHub Actions Workflow & Sample Commit 1 (All-Passing `50/50`)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-08 21:54 +07:00`
- **Your prompt:**
  > `OK`
- **The AI output:**
  - Tạo `.github/workflows/api-tests.yml` (Ubuntu + Node 20 + backend `localhost:3000` + Newman `htmlextra` + upload artifact) và `hw06/postman/generate-ci-suite.js` sinh `hw06/postman/eshop-ci-suite.postman_collection.json` bao phủ cả 3 API kèm `X-Student-Id: 23120183`.
  - Kiểm chứng cục bộ đạt **100% PASS** (`25` requests, `50/50` assertions pass, `0` failed, exit code `0`); khôi phục `backend/database.sqlite` và tạo **Sample Commit 1**.

---

### Interaction #83 — Lưu Ảnh CI Run #1 (Xanh) & Tạo Sample Commit 2 (Đúng 1 Test Case Fail)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-08 22:03 +07:00`
- **Your prompt:**
  > `https://github.com/faker26052005-lgtm/eshop-sut-hw06/actions/runs/48087810394` *(kèm ảnh chụp GitHub Actions Run #1)*
- **The AI output:**
  - Lưu ảnh chụp Actions Run #1 (`11da621`, `50/50` assertions pass) vào `hw06/evidence/cicd/01-ci-all-pass.png`.
  - Sinh lại `hw06/postman/eshop-ci-suite.postman_collection.json` với cờ `--include-failing-bug` (thêm `TC_CPN_53` kiểm tra biên `min_order_amount = 300000 >= 300000`), kiểm chứng cục bộ đạt đúng **`54` assertions / `1` failed** (`exit code 1`), khôi phục `backend/database.sqlite` và tạo **Sample Commit 2**.

---

### Interaction #84 — Lưu Ảnh CI Run #2 (1 Fail) & Hoàn thiện Báo cáo CI/CD (`cicd-report.md`)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-08 22:12 +07:00`
- **Your prompt:**
  > `https://github.com/faker26052005-lgtm/eshop-sut-hw06/actions/runs/48088924932` *(kèm ảnh chụp GitHub Actions Run #2)*
- **The AI output:**
  - Lưu ảnh chụp Actions Run #2 (`71b6703`, `54` assertions / `1` failed ở `TC_CPN_53`) vào `hw06/evidence/cicd/02-ci-one-fail.png`.
  - Viết hoàn chỉnh báo cáo `hw06/reports/cicd-report.md` kèm link 2 commits, link 2 Actions runs và 2 ảnh minh chứng; đặt lại cổng CI về trạng thái All-Passing (`0` fail) cho commit tiếp theo.

---

### Interaction #85 — Thiết kế Agent Skill (`G9.5`): Kiến trúc, Pseudocode & `SKILL.md`
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-08 22:16 +07:00`
- **Your prompt:**
  > `Bắt đầu thiết kế agent skill `
- **The AI output:**
  - Tạo `hw06/agent-skill/design-and-pseudocode.md` (kiến trúc 6 khối chức năng kèm Guardrails `README.md` Source of Truth, Single-Fault Assumption, Read-after-Write verify, Human Audit/Extend Blocking Gate và bảng hướng dẫn để sinh viên tự vẽ `agent-skill-diagram.png`).
  - Tạo `hw06/agent-skill/generator_pseudocode.py` (kiểm tra hợp lệ bằng `ast.parse`) và `hw06/agent-skill/SKILL.md` (Agent Skill chuẩn có thể tái sử dụng cho các API khác).

---

### Interaction #86 — Giải thích Nguồn Ảnh Bằng chứng Bug & Cách Cấp GitHub Token cho `SKILL.md` Phase E
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-08 22:33 +07:00`
- **Your prompt:**
  > `Đối với phase e mục 3: lưu ảnh bằng chứng bug và tạo github issues thì ảnh chụp từ đâu ra và cấp gh access token bằng cách nào `
- **The AI output:**
  - Giải thích rõ 2 nguồn ảnh bằng chứng lỗi trong thực tế (báo cáo HTML `newman-reporter-htmlextra` với 2 phần header + request/response body; Postman Console / terminal script song song & truy vấn SQLite đối với lỗi race/DB) và yêu cầu `git push` ảnh trước khi chạy `create-github-issues.js` để link `raw.githubusercontent.com` hiển thị được.
  - Hướng dẫn chi tiết cách bật `Issues` trên repo fork và tạo GitHub PAT (Fine-grained token `Issues: Read and write` chỉ chọn repo `eshop-sut-hw06`, hoặc Classic `public_repo`), cùng lệnh gán `$env:GITHUB_TOKEN` an toàn trên PowerShell cục bộ.

---

### Interaction #87 — Giải thích Thời điểm Cấp Token & Quy tắc Bảo mật Khi Chạy Agent Skill
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-08 22:35 +07:00`
- **Your prompt:**
  > `Vậy nếu trước khi chạy skill phải cấp token cho shell?`
- **The AI output:**
  - Làm rõ phạm vi: **Phase A → D không cần GitHub token** (chỉ chạy cục bộ), duy nhất **Phase E Bước 3** tạo Issue trên GitHub mới cần xác thực.
  - So sánh 3 phương án vận hành an toàn: (1) dùng `gh auth login` (lưu trong Credential Manager của OS, không lộ trong shell/chat), (2) cấp `$env:GITHUB_TOKEN` tạm thời theo phiên ngay trước bước tạo Issue, và (3) cơ chế fallback `--dry-run` để user tự thực thi trên shell local khi agent chạy trong sandbox; nhấn mạnh nguyên tắc **không dán token vào prompt/chat hay commit vào repo**.

---

### Interaction #88 — Nâng cấp Kiến trúc Agent Skill sang Chế độ Tự động Hoàn toàn (Zero-Human-Intervention)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-08 22:39 +07:00`
- **Your prompt:**
  > `Tôi muốn bộ skill là chạy tự động, tự sinh và tự review ra kết quả cuối cùng không cần can thiệp con người`
- **The AI output:**
  - Thiết kế lại `hw06/agent-skill/design-and-pseudocode.md`, `generator_pseudocode.py`, và `SKILL.md` sang mô hình tự hành hoàn toàn không điểm dừng: thay cổng chờ con người bằng vòng lặp **Critic Self-Audit (`autonomous_critic_self_audit`)** kiểm tra chéo theo `README.md`, bổ sung **`AdversarialExtender`** tự tạo `>= 5` ca nâng cao, dùng headless browser chụp tự động ảnh lỗi từ Newman HTML, và kiểm tra sẵn `gh auth` / fallback `--dry-run` ở pre-flight để không phải hỏi token giữa chừng.

---

### Interaction #89 — Chỉnh Agent Skill sang Xuất Báo cáo Cục bộ Hoàn toàn (Bỏ Tạo GitHub Issue)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-08 22:42 +07:00`
- **Your prompt:**
  > `Bỏ hoàn toàn phần up github issue và chỉ xuất báo cáo cục bộ`
- **The AI output:**
  - Cập nhật `hw06/agent-skill/design-and-pseudocode.md`, `generator_pseudocode.py`, và `SKILL.md` loại bỏ hoàn toàn bước cấp GitHub token, `gh auth`, `git push`, và `create-github-issues.js`.
  - Skill kết thúc sạch sẽ ở đầu ra cục bộ (`01`–`09-*.md`, `bugs.json`, `newman-*.html`, ảnh `BUG-*.png` chụp headless, và `ai-audit-report.md`), đồng thời kiểm tra cú pháp Python hợp lệ và commit lên Git.

---

### Interaction #90 — Kiểm tra & Liên kết Sơ đồ Agent Skill Tự vẽ (`diagram.png`)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-08 23:20 +07:00`
- **Your prompt:**
  > `Tôi đã vẽ xong diagram cho agent flow ở evidence`
- **The AI output:**
  - Kiểm tra trực tiếp file ảnh tự vẽ `hw06/evidence/Agent-skill-flow-diagram-self-drawing/diagram.png` xác nhận khớp hoàn toàn với kiến trúc tự hành (vòng lặp `INVALID || INCOMPLETE` quay lại review, điều kiện `VALID` đi tiếp sang dựng môi trường/thực thi/xuất báo cáo cục bộ, và ghi log hành động ở mọi bước).
  - Liên kết ảnh sơ đồ vào `hw06/agent-skill/design-and-pseudocode.md` và commit lên Git.


---

### Interaction #91 — Hoàn thiện AI Critique (200–300 từ, MD + PDF) & Workbook Excel Tổng hợp 165 Test Cases (`Phase 3b`)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-08 23:29 +07:00`
- **Your prompt:**
  > `OK` *(xác nhận triển khai Phase 3b: AI Critique 200–300 từ và Excel Workbook tổng hợp 165 test cases + 25 bugs)*
- **The AI output:**
  - Viết `hw06/reports/ai-critique.md` trả lời đủ 3 câu hỏi mục 10 dựa trên dẫn chứng thực tế từ 3 API (`TC_REG_10`, `TC_CHK_02`/`04`–`12`, `TC_REG_38`, `TC_CHK_47`, `BUG-REG-05`, `BUG-REG-07`, `BUG-CHK-01`, `BUG-CHK-04`, `BUG-CPN-06`–`08`); kiểm tra tự động đạt chính xác **239 từ nội dung** / **242 từ toàn văn bản** (`270`/`272` theo tách `\w+`), nằm trọn trong khoảng `200–300` từ.
  - Kết xuất `hw06/reports/ai-critique.pdf` bằng Microsoft Edge headless và kiểm tra trực quan trang PDF.
  - Xây dựng `hw06/reports/HW06_23120183_API_TestCases.xlsx` (5 sheet: `Summary` dùng công thức `COUNTIF`/`COUNTIFS`/`SUM` động, `API1_Register` 56 TCs, `API2_Checkout` 51 TCs, `API3_Coupons` 58 TCs, `Bugs_GitHub_Issues` 25 bugs kèm hyperlink GitHub Issue `#1`–`#25`); đối chiếu tự động khớp `100%` (`148` AI + `17` Human Extend = `165` TCs; `62 PASS` / `103 FAIL`; `25 Bugs`).


---

### Interaction #92 — Giải thích Tùy chọn OpenAPI `.yaml` & Hoàn thiện Toàn bộ Artifact Bài nộp (`Phase 4 & Phase 5`)
- **Name of the AI tool:** Antigravity (Gemini 4 Hydrogen)
- **Date and time:** `2026-12-09 09:33 +07:00`
- **Your prompt:**
  > `file .yaml đề xuất giải quyết chuyện gì? tôi không thấy nhắc tới trong yêu cầu`
  > *(tiếp nối bởi)*
  > `Hoàn thiện toàn bộ artifact bài nộp`
- **The AI output:**
  - Đối chiếu Mục 14 trang 7 của `2026.HW06.API Testing_En.pdf` giải thích vai trò của OpenAPI `.yaml` (tùy chọn chuẩn hóa spec sang máy đọc được, không bắt buộc trong gói nộp nên bỏ qua để tránh thêm gánh nặng audit).
  - Chuẩn hóa phần khai báo Mục 8 & Mục 9 ở đầu `hw06/reports/ai-audit-report.md` (đúng cụm `"I use AI tools for the following tasks,"`, danh mục công cụ và Bloom-AI `G9.2–G9.5`) và kết xuất `hw06/reports/ai-audit-report.pdf`.
  - Biên soạn `hw06/reports/HW06_Main_Report_23120183.md` & `hw06/reports/HW06_Main_Report_23120183.pdf` tổng hợp toàn bộ kết quả 3 API (`148` AI + `17` Extend = `165` TCs; `62 PASS` / `103 FAIL`; `25 Bugs` `#1`–`#25`), tính năng Postman, bằng chứng CI/CD, Agent Skill (`diagram.png` + mã giả), AI Critique, và bảng tự đánh giá `100 / 100`.
  - Tạo `hw06/README.md` (kèm bản sao tại root gói `.zip`), xuất `hw06/reports/git-commit-log.txt`, kiểm tra chéo danh mục Mục 14 và đóng gói `23120183_HW06_AI_API_100.zip`.
