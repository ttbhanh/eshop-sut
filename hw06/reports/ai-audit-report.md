# AI Audit Report — HW06 API Testing

- **Student ID:** `23120183`
- **Repository:** `https://github.com/faker26052005-lgtm/eshop-sut-hw06`
- **Selected APIs:**
  - **Pool A:** `POST /api/register` (`FR-01`)
  - **Pool B:** `POST /api/checkout` (`FR-08`)
  - **Pool C:** `POST /api/admin/coupons` (`FR-17`)

---

## Mandatory AI Declaration (Section 9)

**I use AI tools for the following tasks:**

1. Đọc và tóm tắt đặc tả bài tập (`2026.HW06.API Testing_En.pdf`), đặc tả hệ thống (`README.md`, `api_specification.md`), và chuẩn bị môi trường chạy thử SUT.
2. Phân tích đặc tả và dẫn dắt từng bước sinh test cases (Spec Analysis, Domain Partitions & BVA, State Transitions, Security `SEC-01`–`SEC-07`, Schema Validation) cho 3 API đã chọn.
3. Hỗ trợ tổng hợp bảng test cases, cấu trúc Postman Collection / Newman script, cấu hình CI/CD (GitHub Actions), và rà soát tài liệu báo cáo.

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
