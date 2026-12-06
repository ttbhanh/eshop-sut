# API 1 (`POST /api/register`) — Giai đoạn 4 & 5: Thực thi (Execute) & Báo cáo Lỗi (Bug Report)

- **API:** `POST http://localhost:3000/api/register` (`FR-01`)
- **MSSV / Header bắt buộc:** `X-Student-Id: 23120183` (gắn tự động ở Collection Pre-request Script)
- **Môi trường thực thi:** Local SUT `http://localhost:3000` (`backend/server.js` + `backend/database.sqlite`)
- **Công cụ thực thi:** Postman Collection v2.1 + Newman `6.2.3` + `newman-reporter-htmlextra`

---

## 1. Các Artifacts & Tính năng Postman đã sử dụng

### Artifacts đầu ra của API 1
- **Postman Environment:** `hw06/postman/eshop-local.postman_environment.json`
- **Master Collection (56 TCs):** `hw06/postman/eshop-hw06-23120183.postman_collection.json`
- **Data-Driven Collection & CSV:** `hw06/postman/eshop-data-driven-api1.postman_collection.json`, `hw06/postman/data/api1-register-data.csv`
- **Newman HTML Report (Master):** `hw06/reports/newman-api1-report.html`
- **Newman HTML Report (Data-Driven):** `hw06/reports/newman-api1-datadriven-report.html`
- **Newman JSON Summary:** `hw06/reports/newman-api1-summary.json`

### Tính năng Postman đã khai thác
1. **Collections & Nested Folders:** Tổ chức phân cấp theo từng API và 5 nhóm kỹ thuật (`Domain Partitions`, `State Transitions`, `Security`, `Schema Validation`, `Extended Human Tests`).
2. **Environments:** Quản lý biến môi trường `base_url`, `student_id`, tài khoản seed (`admin_email`, `admin_password`, `test_email`, `test_password`).
3. **Collection Variables & Request Chaining:** Dùng `run_ts` tạo email duy nhất theo từng lượt chạy và truyền JWT token (`sec02_token`, `sec03_token`, `sec08_token`, `ext54_token`) giữa các request nối tiếp.
4. **Collection-level Pre-request Script:** Tự động chèn header `X-Student-Id: 23120183` cho 100% request và ghi `console.log` làm bằng chứng Anti-AI-Cheat.
5. **Global & Request-level Test Scripts:** Khẳng định tự động `X-Student-Id` trên mọi request, kiểm tra HTTP status, body, response time và **JSON Schema Validation** (`pm.response.to.have.jsonSchema`).
6. **Data-Driven Execution (`Collection Runner` / `newman -d`):** Chạy 8 vòng lặp từ file `api1-register-data.csv` dùng `pm.iterationData`.
7. **Newman CLI & HTML Extra Reporting:** Xuất báo cáo HTML trực quan khớp hostname `http://localhost:3000`.

---

## 2. Kết quả Thực thi Tổng quan

### 2.1 Master Suite (`TC_REG_01` – `TC_REG_56`)

| Chỉ số | Tổng thực thi | Passed | Failed | Ghi chú |
| :--- | :---: | :---: | :---: | :--- |
| **Test Cases (Logic)** | **56** | **17** | **39** | 100% các case Failed đều do bug thật trên SUT (0 lỗi script/network) |
| **HTTP Requests** | **84** | **84** *(không lỗi kết nối)* | **0** | 84/84 requests mang đúng header `X-Student-Id: 23120183` |
| **Assertions** | **222** | **182** | **40** | 40 assertion fails ánh xạ vào **9 nhóm Bug thật** bên dưới |

### 2.2 Data-Driven Suite (`api1-register-data.csv`)

| Chỉ số | Tổng thực thi | Passed | Failed | Ghi chú |
| :--- | :---: | :---: | :---: | :--- |
| **Iterations / Requests** | **8** | **2** (`DD_REG_01`–`02`) | **6** (`DD_REG_03`–`08`) | 6 case invalid trả `200 OK` thay vì `400`, xác nhận lại `BUG-REG-01`, `02`, `03` |
| **Assertions** | **16** | **10** | **6** | 8/8 assertions `X-Student-Id: 23120183` đều PASS |

### 2.3 Kiểm chứng SQLite trực tiếp cho `TC_REG_38` (`SEC-01`)
Truy vấn trực tiếp `backend/database.sqlite` sau khi chạy Newman (tổng cộng 70 bản ghi trong bảng `users`):
```json
{"id":1,"name":"Admin User","email":"admin@eshop.com","password":"Admin123!","role":"admin"}
{"id":3,"name":"Nguyen Van A","email":"dp01_1796548148908@domain.com","password":"Password123!","role":"user"}
{"id":8,"name":"null","email":"dp06_1796548148908@domain.com","password":"Password123!","role":"user"}
```
→ **Xác nhận vi phạm nghiêm trọng `SEC-01`:** Toàn bộ mật khẩu bị lưu **plaintext** trong CSDL và không hề được băm (hash). Đây cũng giải thích vì sao `TC_REG_51` (password 10.000 ký tự) không bị lỗi cắt 72 byte bcrypt: hệ thống so sánh trực tiếp chuỗi plaintext `user.password === password`!

---

## 3. Bảng Kết quả Chi tiết 56 Test Cases (`TC_REG_01` – `TC_REG_56`)

| ID | Nhóm | Kết quả | HTTP thực tế | Ánh xạ Bug (nếu FAIL) |
| :--- | :--- | :---: | :---: | :--- |
| `TC_REG_01`–`05` | Domain / BVA (Valid) | **PASS** | `200` | — |
| `TC_REG_06`–`09` | Domain (`name` thiếu/rỗng/space/số) | **FAIL** | `200` | `BUG-REG-01` |
| `TC_REG_10` | BVA (`name` 256 chars, audited) | **PASS** | `200` → `200` | — |
| `TC_REG_11`–`13` | Domain (`email` thiếu/rỗng/null) | **FAIL** | `200` | `BUG-REG-01` |
| `TC_REG_14`–`17` | Domain (`email` sai định dạng) | **FAIL** | `200` | `BUG-REG-02` |
| `TC_REG_18`–`20` | Domain (`password` thiếu/rỗng/số) | **FAIL** | `200` | `BUG-REG-01` |
| `TC_REG_21`–`26` | BVA/Domain (`password` yếu / `#`) | **FAIL** | `200` | `BUG-REG-03` |
| `TC_REG_27` | Domain (body rỗng `{}`) | **FAIL** | `200` | `BUG-REG-01` |
| `TC_REG_28` | Domain (malformed JSON) | **PASS** *(400 HTML)* | `400` | *(Ghi nhận thêm ở `BUG-REG-06`: trả HTML stack trace)* |
| `TC_REG_29`–`30` | State (Unregistered→Registered→Login) | **PASS** | `200` | — |
| `TC_REG_31`–`34` | State (Trùng seed/tuần tự/hoa-thường) | **FAIL** | `200` | `BUG-REG-04` |
| `TC_REG_35` | State (Weak password lần 1 phải fail) | **FAIL** | `200` | `BUG-REG-03` & `BUG-REG-04` |
| `TC_REG_36` | State (Trùng email có khoảng trắng) | **FAIL** | `200` | `BUG-REG-02` & `BUG-REG-04` |
| `TC_REG_37` | Security (`SEC-01` register body) | **PASS** | `200` | — |
| `TC_REG_38` | Security (`SEC-01` login/profile + DB) | **FAIL** | `200` (lộ `password`) | `BUG-REG-05` |
| `TC_REG_39` | Security (`SEC-03` role escalation check) | **FAIL** *(Step 3)* | `200` trên `/api/admin/users` | `BUG-REG-09` |
| `TC_REG_40` | Security (Mass assignment `id`/`attempts`) | **PASS** | `200` (`id=44`) → `200` | — |
| `TC_REG_41` | Security (`SEC-05` SQLi in email) | **FAIL** | `200` (lọt validation email) | `BUG-REG-02` *(Parameterized query chặn được SQLi, nhưng thiếu validate email)* |
| `TC_REG_42`–`43` | Security (`SEC-05` SQLi in name/pass) | **PASS** | `200` (DB nguyên vẹn) | — |
| `TC_REG_44` | Security (`SEC-04` Stored XSS in name) | **FAIL** *(Step 3)* | `200` (raw `<script>`) | `BUG-REG-08` |
| `TC_REG_45` | Security (Object injection `$ne`) | **FAIL** | `200` | `BUG-REG-01` |
| `TC_REG_46` | Security (`Content-Type: text/plain`) | **FAIL** | `500` (HTML `TypeError`) | `BUG-REG-06` |
| `TC_REG_47` | Schema (Success `200` JSON Schema) | **PASS** | `200` | — |
| `TC_REG_48`–`49` | Schema (Validation/Conflict Error JSON) | **FAIL** | `200` | `BUG-REG-01` & `BUG-REG-04` |
| `TC_REG_50` | Schema (`X-Student-Id` compatibility) | **PASS** | `200` | — |
| `TC_REG_51`–`52` | Extend (10k password, long email) | **PASS** | `200` | — *(Lưu ý: pass 10k vượt qua là do backend lưu plaintext)* |
| `TC_REG_53` | Extend (`confirmPassword` mismatch) | **FAIL** *(53A)* | `200` | `BUG-REG-07` *(Phát hiện nhờ Human Extend)* |
| `TC_REG_54` | Extend (`locked_until` + `role="ADMIN"`) | **FAIL** *(Step 3)* | `200` trên `/api/admin/users` | `BUG-REG-09` *(Phát hiện thêm từ Human Extend)* |
| `TC_REG_55` | Extend (Non-object JSON `[]`/`"str"`/`null`/`123`) | **FAIL** *(55A)* | `200` cho `[]`; `400` HTML cho chuỗi/null/số | `BUG-REG-01` & `BUG-REG-06` *(Phát hiện nhờ Human Extend)* |
| `TC_REG_56` | Extend (Duplicate register trên user đang bị khóa) | **FAIL** *(Step 5)* | `200` (`id=62`) | `BUG-REG-04` *(Phát hiện nhờ Human Extend)* |

---

## 4. Báo cáo Lỗi Chi tiết (Bug Reports & GitHub Issues)

Toàn bộ **9 lỗi** của API 1 đã được đăng tải lên GitHub Issues (kèm ảnh chụp bằng chứng `hw06/evidence/bugs/` hiển thị trực tiếp trong từng Issue):

| Bug ID | GitHub Issue | Link |
| :--- | :---: | :--- |
| `BUG-REG-01` | `#1` | https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/1 |
| `BUG-REG-02` | `#2` | https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/2 |
| `BUG-REG-03` | `#3` | https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/3 |
| `BUG-REG-04` | `#4` | https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/4 |
| `BUG-REG-05` | `#5` | https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/5 |
| `BUG-REG-06` | `#6` | https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/6 |
| `BUG-REG-07` | `#7` | https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/7 |
| `BUG-REG-08` | `#8` | https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/8 |
| `BUG-REG-09` | `#9` | https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/9 |

### `BUG-REG-01` — `POST /api/register` thiếu hoàn toàn kiểm tra trường bắt buộc và kiểu dữ liệu đầu vào (chấp nhận cả `{}` và `[]`)
- **Severity:** High | **Requirement:** `FR-01`
- **Test Cases phát hiện:** `TC_REG_06`–`09`, `TC_REG_11`–`13`, `TC_REG_18`–`20`, `TC_REG_27`, `TC_REG_45`, `TC_REG_48`, **`TC_REG_55A` (Human Extend)**, `DD_REG_03`
- **Steps to Reproduce:**
  1. Gửi `POST http://localhost:3000/api/register` với header `Content-Type: application/json`, `X-Student-Id: 23120183` và body `{}` hoặc `[]` hoặc `{"email":"x@domain.com","password":"Password123!"}`.
- **Expected Result:** Trả `HTTP 400 Bad Request` kèm JSON thông báo thiếu trường bắt buộc / sai kiểu dữ liệu.
- **Actual Result:** Server trả `HTTP 200 OK` (`{"message":"User registered successfully","id":...}`) và chèn bản ghi có `name = null`, `email = null`, `password = null` vào SQLite.
- **Root Cause (`backend/server.js:20-30`):** Route `/api/register` destructure `req.body` và chạy thẳng câu `INSERT INTO users` mà không kiểm tra tồn tại, rỗng hay kiểu `string`.

---

### `BUG-REG-02` — `POST /api/register` không kiểm tra định dạng Email
- **Severity:** High | **Requirement:** `FR-01`
- **Test Cases phát hiện:** `TC_REG_14`–`17`, `TC_REG_36`, `TC_REG_41`, `DD_REG_04`
- **Steps to Reproduce:**
  1. Gửi `POST http://localhost:3000/api/register` với `{"name":"Nguyen Van A","email":"userdomain.com","password":"Password123!"}` (hoặc `"@domain.com"`, `"user@domain"`, `"user name@domain.com"`, `"' OR 1=1 --@domain.com"`).
- **Expected Result:** Trả `HTTP 400 Bad Request` báo email không đúng định dạng `user@domain.com`.
- **Actual Result:** Trả `HTTP 200 OK` và lưu thẳng chuỗi email không hợp lệ vào bảng `users`.
- **Root Cause (`backend/server.js:20-30`):** Không có bất kỳ biểu thức chính quy (regex) hay validator nào cho trường `email`.

---

### `BUG-REG-03` — `POST /api/register` không kiểm tra chính sách mật khẩu mạnh (`FR-01`)
- **Severity:** High | **Requirement:** `FR-01`
- **Test Cases phát hiện:** `TC_REG_21`–`26`, `TC_REG_35`, `DD_REG_05`–`08`
- **Steps to Reproduce:**
  1. Gửi `POST http://localhost:3000/api/register` với mật khẩu `"123"`, `"Abcde1!"` (7 ký tự), `"abcdef1!"` (thiếu chữ hoa), `"ABCDEF1!"` (thiếu chữ thường), `"Abcdefg!"` (thiếu số), `"Abcdef12"` (thiếu ký tự đặc biệt), hoặc `"Abcdef1#"` (`#` ngoài tập `@$!%*?&`).
- **Expected Result:** Trả `HTTP 400 Bad Request` báo mật khẩu không đạt yêu cầu độ mạnh theo `FR-01`.
- **Actual Result:** Server trả `HTTP 200 OK` cho tất cả các mật khẩu yếu.
- **Root Cause (`backend/server.js:20-30`):** Không có logic kiểm tra độ dài tối thiểu 8 ký tự và 4 nhóm ký tự bắt buộc trên server.

---

### `BUG-REG-04` — `POST /api/register` không kiểm tra tính duy nhất của Email (cho phép đăng ký trùng cả tài khoản Admin & tài khoản đang bị khóa)
- **Severity:** Critical | **Requirement:** `FR-01`
- **Test Cases phát hiện:** `TC_REG_31`, `TC_REG_32`, `TC_REG_33`, `TC_REG_34`, `TC_REG_36`, `TC_REG_49`, **`TC_REG_56 [Step 5]` (Human Extend)**
- **Steps to Reproduce:**
  1. Gửi `POST http://localhost:3000/api/register` với `{"name":"Fake Admin","email":"admin@eshop.com","password":"NewPassword99!"}` (hoặc gửi trùng `test@eshop.com`, hoặc gửi 2 lần liên tiếp cùng 1 email mới).
- **Expected Result:** Từ chối bằng `HTTP 400` hoặc `409 Conflict` vì email đã tồn tại trong hệ thống.
- **Actual Result:** Server trả `HTTP 200 OK` và tạo thêm bản ghi user trùng `email` mới trong bảng `users` (ví dụ `id=32`, `id=33`, `id=62`).
- **Root Cause (`backend/server.js:20-30` & `backend/database.js:50-61`):** Cột `email` trong bảng `users` thiếu ràng buộc `UNIQUE`, và route `/api/register` không truy vấn kiểm tra trùng lặp trước khi `INSERT`.

---

### `BUG-REG-05` — Vi phạm `SEC-01`: Lưu mật khẩu Plaintext trong SQLite và lộ trường `password` trong API Login & Profile
- **Severity:** Critical (Security) | **Requirement:** `SEC-01`
- **Test Cases phát hiện:** `TC_REG_38` (API + SQLite audit)
- **Steps to Reproduce:**
  1. Đăng ký tài khoản mới qua `POST /api/register` với `password: "Password123!"`.
  2. Đăng nhập bằng `POST /api/login` và gọi `GET /api/users/me` với JWT nhận được.
  3. Kiểm tra bảng `users` trong `backend/database.sqlite`.
- **Expected Result:** Mật khẩu phải được băm an toàn (bcrypt/argon2) trong DB và tuyệt đối không xuất hiện trong JSON response của `/api/login` hay `/api/users/me`.
- **Actual Result:**
  - Trong `database.sqlite`, cột `password` lưu nguyên văn `"Password123!"`.
  - Cả `POST /api/login` và `GET /api/users/me` đều trả thẳng `"password":"Password123!"` trong JSON response.
- **Root Cause (`backend/server.js:23, 52, 114`):** Lưu trực tiếp `password` không băm khi `INSERT` và trả nguyên đối tượng `SELECT * FROM users` ra response.

---

### `BUG-REG-06` — Crash `HTTP 500` và lộ HTML Stack Trace khi gửi `Content-Type: text/plain` (và trả HTML `SyntaxError` thay vì JSON khi payload sai cú pháp)
- **Severity:** High (Security / Stability) | **Requirement:** Robustness & Error Contract
- **Test Cases phát hiện:** `TC_REG_46`, `TC_REG_28`, **`TC_REG_55B/C/D` (Human Extend)**
- **Steps to Reproduce:**
  1. Gửi `POST http://localhost:3000/api/register` với header `Content-Type: text/plain` và raw body `{"name":"PlainText","email":"sec10@domain.com","password":"Password123!"}`.
  2. Hoặc gửi `Content-Type: application/json` với body `"hello"`, `null`, `123`, hoặc `{"name":"A",`.
- **Expected Result:** Trả `HTTP 400` / `415` kèm JSON error message sạch, không `500` và không rò rỉ stack trace.
- **Actual Result:**
  - Với `Content-Type: text/plain`: trả **`HTTP 500 Internal Server Error`** dạng HTML lộ `<pre>TypeError: Cannot destructure property 'name' of 'req.body' as it is undefined...</pre>`.
  - Với `"hello"`, `null`, `123`, malformed JSON: trả `HTTP 400` dạng trang HTML Express mặc định chứa `<pre>SyntaxError: ...` thay vì JSON.
- **Root Cause (`backend/server.js:21`):** Không kiểm tra `req.body` tồn tại trước khi destructure và thiếu Express JSON error-handling middleware.

---

### `BUG-REG-07` — Bỏ qua `confirmPassword` ngay cả khi không khớp `password` *(Phát hiện nhờ Human Extend)*
- **Severity:** Medium | **Requirement:** `FR-01` (`README.md`)
- **Test Cases phát hiện:** **`TC_REG_53A` (Human Extend)**
- **Steps to Reproduce:**
  1. Gửi `POST http://localhost:3000/api/register` với `{"name":"Confirm Check A","email":"ext53a@domain.com","password":"Password123!","confirmPassword":"Different123!"}`.
- **Expected Result:** Theo `README.md` (`FR-01`), hệ thống phải từ chối (`HTTP 400`) khi hai mật khẩu không khớp.
- **Actual Result:** Server trả `HTTP 200 OK` (`id=57`) và tạo tài khoản bình thường.
- **Root Cause (`backend/server.js:21`):** Backend không đọc hay so sánh `confirmPassword` (và `api_specification.md` cũng bỏ sót trường này so với `README.md`).

---

### `BUG-REG-08` — Chấp nhận và lưu trữ nguyên văn payload Stored XSS `<script>` trong `name` (`SEC-04`)
- **Severity:** Medium (Security) | **Requirement:** `SEC-04`
- **Test Cases phát hiện:** `TC_REG_44`
- **Steps to Reproduce:**
  1. Gửi `POST http://localhost:3000/api/register` với `{"name":"<script>alert('XSS')</script>","email":"sec08@domain.com","password":"Password123!"}`.
  2. Đăng nhập và gọi `GET /api/users/me`.
- **Expected Result:** API cần từ chối hoặc sanitize/escape chuỗi HTML nguy hiểm (nhất quán phòng thủ nhiều lớp cho `SEC-04`).
- **Actual Result:** API trả `200 OK` và trả nguyên `"name":"<script>alert('XSS')</script>"` ở `/api/users/me` và `/api/admin/users`.

---

### `BUG-REG-09` — Vi phạm `SEC-03` & `FR-12`: Tài khoản thường (`role = 'user'`) mới đăng ký vẫn truy cập được API Admin `GET /api/admin/users` *(Phát hiện qua chuỗi Security `TC_REG_39` & Human Extend `TC_REG_54`)*
- **Severity:** Critical (Security — Broken Access Control) | **Requirement:** `SEC-03`, `FR-12`
- **Test Cases phát hiện:** `TC_REG_39 [Step 3]`, **`TC_REG_54 [Step 3]` (Human Extend)**
- **Steps to Reproduce:**
  1. Đăng ký tài khoản thường mới qua `POST /api/register` (hoặc kèm `"role":"admin"` / `"role":"ADMIN"`).
  2. Đăng nhập qua `POST /api/login` → xác nhận `user.role === "user"`, lấy JWT `token`.
  3. Gọi `GET http://localhost:3000/api/admin/users` với header `Authorization: Bearer <token>`.
- **Expected Result:** Server từ chối với **`HTTP 403 Forbidden`** vì token không có `role = 'admin'`.
- **Actual Result:** Server trả **`HTTP 200 OK`** cùng toàn bộ danh sách người dùng của hệ thống (bao gồm thông tin tài khoản `admin@eshop.com`)!
- **Root Cause:** Endpoint `/api/admin/users` chỉ kiểm tra xác thực JWT (`authenticateToken`) mà không kiểm tra phân quyền `req.user.role === 'admin'` theo `SEC-03`.
