# HW06 – API Testing Main Report (`HW06-AI`)

| Thông tin Chung | Chi tiết |
| :--- | :--- |
| **MSSV (Student ID)** | `23120183` |
| **Bài tập** | `HW06 – API Testing` (`HW06-AI`) |
| **SUT (System Under Test)** | EShop (`http://localhost:3000`, `backend/server.js` + `backend/database.sqlite` nguyên bản) |
| **Public GitHub Repository** | https://github.com/faker26052005-lgtm/eshop-sut-hw06 |
| **Công cụ thực thi & AI** | Antigravity (`Gemini 4 Hydrogen`), Postman v2.1, Newman `6.2.3`, `newman-reporter-htmlextra`, GitHub Actions, SQLite, Python `openpyxl`, Microsoft Edge |
| **Bloom-AI Level (Section 8)** | `G9.2 (Apply)`, `G9.3 (Analyse)`, `G9.4 (Collaborate)`, `G9.5 (Create)` |
| **Điểm tự đánh giá** | **`100 / 100`** (`30 + 30 + 30 + 10`) |

---

## 1. Executive Summary & Bộ 3 API Không Trùng Lặp (Section 4 & 5)

Để đảm bảo không trùng lặp trong nhóm thực hiện bài tập cá nhân (`23120183`), tôi lựa chọn 3 Backend APIs độc lập trải đều qua 3 nhóm tính năng **Pool A**, **Pool B**, **Pool C** của hệ thống EShop:

| Pool | Feature ID | API Endpoint Được Chọn | AI Generated (`>= 35`) | Audit (`V / INV / INC`) | Human Extended (`>= 5`) | Tổng TCs | Executed | Passed | Failed | Bugs (`#Issue`) |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Pool A** | `FR-01` | `POST /api/register` | 50 | `39 / 1 / 10` | 6 | 56 | 56 | 17 | 39 | **9** (`#1`–`#9`) |
| **Pool B** | `FR-08` | `POST /api/checkout` | 46 | `34 / 0 / 12` | 5 | 51 | 51 | 21 | 30 | **8** (`#10`–`#17`) |
| **Pool C** | `FR-17`, `FR-12` | `POST /api/admin/coupons` | 52 | `37 / 0 / 15` | 6 | 58 | 58 | 24 | 34 | **8** (`#18`–`#25`) |
| **Tổng cộng** | **3 Pools** | **3 APIs** | **148** | **`110 / 1 / 37`** | **17** | **165** | **165** | **62** | **103** | **25 Bugs (`#1`–`#25`)** |

### Nguyên tắc Kỷ luật Xuyên suốt Quy trình 5 Bước (Section 2 & 6)
1. **Không dùng prompt đơn lẻ chung chung:** AI được dẫn dắt từng bước tách biệt cho mỗi API (`01-spec-analysis.md` → `02-domain-partitions.md` → `03-state-transitions.md` → `04-security.md` → `05-schema-validation.md` → `06-generated-test-suite.md`).
2. **Nguồn chân lý duy nhất (`README.md`) & Kiểm thử Hộp đen thuần túy:** Mọi ràng buộc và kỳ vọng Test Oracle chỉ đối chiếu `README.md` và `api_specification.md`; tuyệt đối **không đọc `backend/server.js`** trong lúc sinh/audit/mở rộng test case, chỉ đọc `server.js` sau khi Newman chạy xong để xác định nguyên nhân gốc (`Root Cause`).
3. **Audit & Extend có truy vết:** Toàn bộ 148 TCs AI sinh đều được sinh viên kiểm tra lại từng dòng (`VALID / INVALID / INCOMPLETE`), chỉnh sửa dứt khoát toàn bộ 38 ca `INVALID`/`INCOMPLETE`, và tự mở rộng thêm 17 TCs góc cạnh (`TC_REG_51–56`, `TC_CHK_47–51`, `TC_CPN_53–58`).

---

## 2. Postman Features, Master Newman Run & Anti-AI-Cheat Evidence (Section 6, 11 & 14)

### 2.1 Kết quả Chạy Hợp nhất Toàn Bộ 3 API (`Master Newman Suite`)
Bộ Master Collection ([`eshop-hw06-23120183.postman_collection.json`](../postman/eshop-hw06-23120183.postman_collection.json)) gom đầy đủ test cases của cả 3 API theo cấu trúc cô lập dữ liệu (mỗi nhóm dùng user mới theo `run_ts` động và chỉ xóa coupon dùng một lần như `DEL43`, bảo toàn dữ liệu seed `SAVE10`). Chạy trên `http://localhost:3000` với `backend/database.sqlite` khởi tạo sạch:

| Chỉ số Newman / Script | Thực thi | Thất bại | Chi tiết |
| :--- | :---: | :---: | :--- |
| **Iterations** | `1` | `0` | Chạy trọn 1 lượt liên hoàn cả 3 API |
| **HTTP Requests** | `449` | `0` | `84` (API 1) + `250` (API 2) + `115` (API 3), `0` lỗi mạng |
| **Pre-request Scripts** | `450` | `0` | Tự động chèn header `X-Student-Id: 23120183` & biến động |
| **Test Scripts** | `795` | `0` | `0` lỗi runtime JS trong quá trình kiểm tra assertion |
| **Assertions** | `796` | `119` | `677 PASS` (`85.1%`) \| `119 FAIL` (phản ánh lỗi thật của SUT) |
| **Data-Driven CSV (`3` files)** | `22` rows | — | API 1: `8` (`2P/6F`); API 2: `6` (`2P/4F`); API 3: `8` (`2P/6F`) |
| **Concurrency & Header Script** | `4` sub-checks | — | [`run-api2-special-tests.js`](../scripts/run-api2-special-tests.js): `TC_CHK_47` (`Promise.all`) **FAIL**, `TC_CHK_51A/B/C` **PASS** |

- **Master HTML Report:** [`hw06/reports/newman-master-report.html`](./newman-master-report.html) (`9.2 MB`)
- **Báo cáo tách từng API & Data-Driven:** [`newman-api1-report.html`](./newman-api1-report.html), [`newman-api1-datadriven-report.html`](./newman-api1-datadriven-report.html), [`newman-api2-report.html`](./newman-api2-report.html), [`newman-api2-datadriven-report.html`](./newman-api2-datadriven-report.html), [`newman-api3-report.html`](./newman-api3-report.html), [`newman-api3-datadriven-report.html`](./newman-api3-datadriven-report.html).

### 2.2 Danh sách Tính năng Postman / Newman Đã Áp dụng
*(Chi tiết xem thêm tại [`postman-features-and-master-run.md`](./postman-features-and-master-run.md)).*

1. **Collections (v2.1) & Nested Folders:** Chia phân cấp theo từng API và từng nhóm kỹ thuật (`00 Setup`, `01 Domain/BVA`, `02 State Transitions`, `03 Security`, `04 Schema`, `05 Human Extended`).
2. **Environments (`eshop-local.postman_environment.json`):** Tham số hóa `base_url`, `student_id`, tài khoản seed (`admin_email`, `admin_password`, `test_email`, `test_password`).
3. **Multi-scope Variables:** Kết hợp Environment Variables, Collection Variables (`run_ts`, `reg_token`, `chk_token`, `cpn_admin_token`, `cpn_today`, `cpn_tomorrow`, IDs) và Iteration Data Variables.
4. **Global Pre-request Scripts:** Script cấp Collection gắn `X-Student-Id: 23120183` cho 100% requests (`pm.request.headers.upsert`) và ghi `console.log` kiểm chứng.
5. **Test Scripts & Request Chaining:** Assertion chuỗi liên hoàn (`Register → Login → Cart → Checkout → Orders`, `Admin Create Coupon → GET → Apply → DELETE`) cùng kiểm chứng JSON Schema (`tv4` / cấu trúc).
6. **Data-Driven Testing (`Collection Runner` / `newman -d`):** Chạy vòng lặp `api1-register-data.csv`, `api2-checkout-data.csv`, `api3-coupons-data.csv` bằng `pm.iterationData`.
7. **Collection-as-Code Generators:** Xây dựng builder Node.js (`generate-collection.js`, `api2-checkout-builder.js`, `api3-coupons-builder.js`, `generate-ci-suite.js`) bảo đảm chuẩn hóa assertion và tái tạo tức thời.
8. **Multiple Newman Reporters (`cli`, `htmlextra`, `json`):** Chạy trên `http://localhost:3000`, xuất đồng thời CLI log, HTML report trực quan và JSON summary để đối chiếu tự động sang Excel.

### 2.3 Bằng chứng Anti-AI-Cheat (Section 11)

**1) Header `X-Student-Id: 23120183` trong Console từ Pre-request Script:**
![Postman Console Pre-request Header X-Student-Id](../evidence/01-prerequest-console-postman.jpg)

**2) Đầu ra Newman Master Run khớp Hostname `http://localhost:3000`:**
![Newman Master Summary on localhost](../evidence/04-newman-master-summary.jpg)

---

## 3. Chi tiết Quy trình Kiểm thử từng API (Generate → Audit → Extend → Execute)

### 3.1 API 1 — `POST /api/register` (`FR-01`, Pool A)
- **Tài liệu nguồn:** [`hw06/api1-register/`](../api1-register/09-execution-and-bugs.md) (`01`–`09`, `human-review.md`, `bugs-api1.json`, `created-issues.json`).
- **Kết quả Audit (50 AI TCs):** **`39 VALID` | `1 INVALID` | `10 INCOMPLETE`**.
  - **`INVALID` (`TC_REG_10`):** AI tự áp đặt giới hạn 255 ký tự từ tên sản phẩm (`FR-15`) sang họ tên người dùng (`FR-01`) để kỳ vọng `400`. Theo `README.md`, `name` không giới hạn độ dài → sửa lại oracle thành `200 OK` và verify đủ 256 ký tự qua `/api/users/me`.
  - **`INCOMPLETE` (`TC_REG_01–05`, `26`, `38`, `40`, `44`, `47`):** Sửa kỳ vọng mơ hồ `200 (hoặc 201)` → `200 OK` đúng `api_specification.md`; chốt dứt khoát `400` cho ký tự đặc biệt `#` ngoài tập `@$!%*?&` (`TC_REG_26`); bổ sung kiểm tra SQLite trực tiếp cho `SEC-01` (`TC_REG_38`); bổ sung bước login cho Mass Assignment (`TC_REG_40`); bỏ `additionalProperties: false` tự suy diễn trong Schema (`TC_REG_47`).
- **Human Extend (6 TCs — `TC_REG_51`–`56`):**
  - Bổ sung kiểm tra `password` dài 10.000 ký tự (bcrypt 72-byte check), `email` vượt 64/254 ký tự, `confirmPassword` không khớp (`TC_REG_53A` — phát hiện **`BUG-REG-07`** lệch `README.md`), Mass Assignment `locked_until` + `role="ADMIN"` (`TC_REG_54` — xác nhận **`BUG-REG-09`**), JSON non-object `[]`/`null`/`"str"`/`123` (`TC_REG_55` — phát hiện **`BUG-REG-01`** & **`BUG-REG-06`**), và đăng ký trùng trên tài khoản đang bị khóa 30s (`TC_REG_56`).
- **Kết quả Thực thi (`56 TCs`):** **`17 PASS` | `39 FAIL` | `9 Bugs` (`#1`–`#9`)**. Kiểm chứng SQLite trực tiếp xác nhận `database.sqlite` lưu mật khẩu dạng plaintext (như `"Password123!"` và `"Admin123!"`), đồng thời lộ trường `password` ở `/api/login` và `/api/users/me`.

### 3.2 API 2 — `POST /api/checkout` (`FR-08`, Pool B)
- **Tài liệu nguồn:** [`hw06/api2-checkout/`](../api2-checkout/09-execution-and-bugs.md) (`01`–`09`, `extended-testcase.md`, `bugs-api2.json`, `created-issues.json`).
- **Kết quả Audit (46 AI TCs):** **`34 VALID` | `0 INVALID` | `12 INCOMPLETE`**.
  - Nhờ rút kinh nghiệm từ API 1, AI không tự bịa max length (`INVALID = 0`). Tuy nhiên **`12` ca `INCOMPLETE`** (`TC_CHK_02`, `04`–`12`, `40`, `43`) đều thiếu bước hậu kiểm `GET /api/orders/my-orders` sau khi checkout, khiến kịch bản gửi `total_amount` giả (`0`, `-1`, `-500000`, `100.5`, `"abc"`, `1`) không phát hiện được việc server trả `200 OK` và lưu thẳng giá trị giả mạo từ client (**`BUG-CHK-01`**). Ngoài ra, AI viết mâu thuẫn schema response `TC_CHK_43` đã được chuẩn hóa theo `api_specification.md`.
- **Human Extend (5 TCs — `TC_CHK_47`–`51`):**
  - **`TC_CHK_47`:** Bắn 2 request `POST /api/checkout` song song (`Promise.all` trong `run-api2-special-tests.js`) → cả 2 đều `200 OK`, tạo **2 đơn hàng trùng** (`createdOrdersCount = 2`) và giỏ vẫn còn hàng (**`BUG-CHK-04`**).
  - **`TC_CHK_48`–`51`:** Kiểm tra đổi giá sản phẩm giữa lúc thêm giỏ và checkout, sản phẩm bị xóa (`BUG-CHK-03`), biên số IEEE 754 (`MAX_SAFE_INTEGER`, `1e308`, `1e-7` đều bị lưu nguyên văn qua **`BUG-CHK-01`**), và custom header `X-Student-Id` sai/thiếu/SQLi (đều giữ đúng `user_id` từ JWT). *(Ghi chú: trong quá trình kiểm duyệt Extend, sinh viên cũng đã loại bỏ giả định `stock=0` ở `TC_CHK_49` vì `FR-15` trong `README.md` không có thuộc tính tồn kho).*
- **Kết quả Thực thi (`51 TCs`):** **`21 PASS` | `30 FAIL` | `8 Bugs` (`#10`–`#17`)**.

### 3.3 API 3 — `POST /api/admin/coupons` (`FR-17` & `FR-12`, Pool C)
- **Tài liệu nguồn:** [`hw06/api3-coupons/`](../api3-coupons/09-execution-and-bugs.md) (`01`–`09`, `human-review.md`, `bugs-api3.json`, `created-issues.json`).
- **Kết quả Audit (52 AI TCs):** **`37 VALID` | `0 INVALID` | `15 INCOMPLETE`**.
  - Audit loại bỏ các nhập nhằng về ràng buộc biên (`discount_value > 100` cho `percent` — `README.md` không cấm nên giữ hợp lệ `200`, thay bằng cảnh báo công thức), chuẩn hóa ràng buộc `FR-09` (`C2`: trước `expired_at`; `C3`: `total_amount >= min_order_amount`), và tách riêng các biến thể đầu vào gộp (`TC_CPN_12A/B`, `TC_CPN_26A/B`) bảo đảm quy tắc Single-Fault.
- **Human Extend (6 TCs — `TC_CPN_53`–`58`):**
  - **`TC_CPN_53`:** Phát hiện lỗi biên `total_amount == min_order_amount` (`300000`) bị từ chối `400` do backend dùng `>` thay vì `>=` (**`BUG-CPN-06`**).
  - **`TC_CPN_55`:** Chứng minh `max_uses_per_user = 1` không hề được ghi nhận/chặn qua cả `apply-coupon` lẫn `checkout` (`coupon_usage` SQLite = `0` rows — **`BUG-CPN-07`**), đồng thời tái xác nhận lỗi công thức `percent`: `total_amount * (1 - coupon.discount_value)` (**`BUG-CPN-05`**).
  - **`TC_CPN_58`:** Chứng minh coupon `fixed` (`600000`) vượt quá giá trị đơn (`500000`) cho ra `final_amount = -100000` (**`BUG-CPN-08`**).
  - Bên cạnh đó, `TC_CPN_42`, `43`, `51B` phát hiện mọi user thường (`role='user'`) có thể tạo và xóa coupon admin (**`BUG-CPN-01`**).
- **Kết quả Thực thi (`58 TCs`):** **`24 PASS` | `34 FAIL` | `8 Bugs` (`#18`–`#25`)**.

---

## 4. Báo cáo Lỗi Chi tiết & GitHub Issues (`#1` – `#25`)

Toàn bộ **25 lỗi thật** đều đã được tái hiện, chụp **44 ảnh bằng chứng** (`hw06/evidence/bugs/`) và đăng tải đầy đủ lên **GitHub Issues** (`#1`–`#25`):

| Bug ID | API | Severity | Spec Ref | Tóm tắt Lỗi & Root Cause (`backend/server.js`) | GitHub Issue |
| :--- | :---: | :---: | :--- | :--- | :--- |
| `BUG-REG-01` | API 1 | High | `FR-01` | Thiếu validation trường bắt buộc/kiểu (nhận `{}`, `[]`, `null`) | [#1](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/1) |
| `BUG-REG-02` | API 1 | High | `FR-01` | Không kiểm tra định dạng Email | [#2](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/2) |
| `BUG-REG-03` | API 1 | High | `FR-01` | Không kiểm tra chính sách mật khẩu mạnh (`>=8`, 4 nhóm, `@$!%*?&`) | [#3](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/3) |
| `BUG-REG-04` | API 1 | Critical | `FR-01` | Cho phép đăng ký trùng email (kể cả Admin & tài khoản đang khóa) | [#4](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/4) |
| `BUG-REG-05` | API 1 | Critical | `SEC-01` | Lưu mật khẩu plaintext trong SQLite & lộ `password` ở `/login`, `/users/me` | [#5](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/5) |
| `BUG-REG-06` | API 1 | High | Error Handling | Crash `500` HTML `TypeError` khi `Content-Type: text/plain` & HTML `SyntaxError` | [#6](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/6) |
| `BUG-REG-07` | API 1 | Medium | `FR-01` | Bỏ qua kiểm tra `confirmPassword` không khớp *(Human Extend)* | [#7](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/7) |
| `BUG-REG-08` | API 1 | Medium | `SEC-04` | Lưu & trả nguyên văn payload Stored XSS `<script>` ở `name` | [#8](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/8) |
| `BUG-REG-09` | API 1 | Critical | `SEC-03`, `FR-12` | User thường (`role='user'`) gọi được `GET /api/admin/users` (`200 OK`) | [#9](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/9) |
| `BUG-CHK-01` | API 2 | Critical | `FR-08` | Tin tưởng & lưu thẳng `total_amount` client gửi (`1`, `0`, `-500000`, `1e308`) | [#10](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/10) |
| `BUG-CHK-02` | API 2 | High | `FR-08` | Thiếu validation `shipping_address`, chấp nhận `{}`, `[]`, `$ne` object | [#11](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/11) |
| `BUG-CHK-03` | API 2 | Critical | `FR-08`, `FR-15` | Cho phép checkout khi giỏ trống hoặc chứa sản phẩm đã bị xóa | [#12](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/12) |
| `BUG-CHK-04` | API 2 | High | `FR-08` | Không xóa giỏ sau checkout → gây double checkout tuần tự & `Promise.all` | [#13](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/13) |
| `BUG-CHK-05` | API 2 | Medium | `FR-07` | `POST /api/cart` chèn dòng trùng thay vì cộng dồn `quantity` | [#14](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/14) |
| `BUG-CHK-06` | API 2 | High | `FR-10` | User hủy được đơn ở trạng thái `shipping` (chỉ chặn `delivered`/`canceled`) | [#15](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/15) |
| `BUG-CHK-07` | API 2 | High | `FR-11`, `SEC-02` | IDOR trên `GET /api/orders/:id`: không xác thực/kiểm tra chủ sở hữu | [#16](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/16) |
| `BUG-CHK-08` | API 2 | Medium | `SEC-04`, `FR-18` | Stored XSS `<script>` trong `shipping_address` không sanitize | [#17](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/17) |
| `BUG-CPN-01` | API 3 | Critical | `FR-12`, `SEC-03` | `POST` & `DELETE /api/admin/coupons` cho phép `role='user'` tạo/xóa mã | [#18](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/18) |
| `BUG-CPN-02` | API 3 | High | `FR-17` | Thiếu validation tạo coupon (nhận `{}`, `[]`, số âm, date sai, ép `0 || 1`) | [#19](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/19) |
| `BUG-CPN-03` | API 3 | High | `FR-17` | Trùng `code` trả `500` kèm `SQLITE_CONSTRAINT: UNIQUE constraint failed` | [#20](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/20) |
| `BUG-CPN-04` | API 3 | Critical | `SEC-04` | Stored XSS `<script>` trong coupon `code`, trả nguyên văn ở `/api/coupons` | [#21](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/21) |
| `BUG-CPN-05` | API 3 | Critical | `FR-09` | Sai công thức percent (`server.js:399-401`): `total_amount * (1 - discount_value)` | [#22](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/22) |
| `BUG-CPN-06` | API 3 | Medium | `FR-09` | Kiểm tra `min_order_amount` dùng `>` thay vì `>=` (`server.js:379`) | [#23](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/23) |
| `BUG-CPN-07` | API 3 | High | `FR-09`, `FR-17` | Không lưu & không giới hạn `max_uses_per_user` (`coupon_usage` = 0 rows) | [#24](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/24) |
| `BUG-CPN-08` | API 3 | Medium | `FR-09` | Coupon `fixed` lớn hơn `total_amount` sinh `final_amount = -100000` (`server.js:406`) | [#25](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/25) |

### Ảnh Bằng chứng Minh họa Các Lỗi Nghiêm trọng (Xem đủ 44 ảnh ở `hw06/evidence/bugs/` & Issues `#1`–`#25`)

**`BUG-REG-05` (Issue `#5` — Plaintext Password Leak & SQLite) và `BUG-CHK-01` (Issue `#10` — Tampered `total_amount`):**
![BUG-REG-05 Evidence](../evidence/bugs/BUG-REG-05.png)
![BUG-CHK-01 Evidence](../evidence/bugs/BUG-CHK-01.png)

**`BUG-CPN-01` (Issue `#18` — Admin Coupon RBAC Bypass) và `BUG-CPN-05` (Issue `#22` — Percent Formula Defect):**
![BUG-CPN-01 Evidence](../evidence/bugs/BUG-CPN-01.png)
![BUG-CPN-05 Evidence](../evidence/bugs/BUG-CPN-05.png)

---

## 5. Báo cáo Tích hợp CI/CD (GitHub Actions + Newman)

*(Chi tiết xem tại [`cicd-report.md`](./cicd-report.md) và workflow [`.github/workflows/api-tests.yml`](../../.github/workflows/api-tests.yml)).*

- **Cơ chế Pipeline:** Trên mỗi `push` nhánh `main`, GitHub Actions (`ubuntu-latest`, Node `20`) cài đặt SUT backend, khởi động `node backend/server.js` tại `http://localhost:3000`, thực thi Newman suite bao phủ cả 3 API kèm header `X-Student-Id: 23120183` và upload report HTML (`newman-ci-report.html`) qua `actions/upload-artifact@v4`.
- **Sample Commit 1 (`11da621` — All Passing):** `25` requests | `50/50` assertions **PASS (`0` failed)** (`18s`). Link: [Actions Run `48087810394`](https://github.com/faker26052005-lgtm/eshop-sut-hw06/actions/runs/48087810394).
- **Sample Commit 2 (`71b6703` — 1 Failing Test Case):** Kích hoạt `TC_CPN_53 [Step 2]` kiểm tra ngưỡng `total_amount = 300000 >= min_order_amount = 300000` (`BUG-CPN-06`) → `27` requests | `54` assertions / đúng **`1` failed (`exit code 1`, `21s`)**. Link: [Actions Run `48088924932`](https://github.com/faker26052005-lgtm/eshop-sut-hw06/actions/runs/48088924932). *(Sau đó commit `8f04102` khôi phục CI collection về trạng thái xanh sạch).*

![CI/CD Run 1 All Pass](../evidence/cicd/01-ci-all-pass.png)
![CI/CD Run 2 One Fail](../evidence/cicd/02-ci-one-fail.png)

---

## 6. Thiết kế Agent Skill Sinh Test Tự động (Bloom-AI `G9.5`, Section 7 & 11)

Hệ thống Agent Skill tái sử dụng [`eshop-api-test-generator`](../agent-skill/SKILL.md) được thiết kế theo kiến trúc **Autonomous Local End-to-End** (tự vận hành hoàn toàn, tự kiểm duyệt Critic Loop và tự mở rộng ca góc cạnh, xuất toàn bộ báo cáo & ảnh chụp headless cục bộ không cần GitHub Token).

### 6.1 Sơ đồ Luồng Tự Thiết kế & Tự vẽ của Sinh viên (`diagram.png`)
![Self-drawn Agent Skill Flow Diagram](../evidence/Agent-skill-flow-diagram-self-drawing/diagram.png)

### 6.2 Mã giả Cốt lõi ([`generator_pseudocode.py`](../agent-skill/generator_pseudocode.py) & [`design-and-pseudocode.md`](../agent-skill/design-and-pseudocode.md))
```python
def run_autonomous_skill(target_endpoint: str, student_id: str) -> Dict:
    config = preflight_local_check(target_endpoint, student_id)
    spec = parse_api_spec_blackbox(config)  # Strict Black-Box: server.js locked

    raw_suite = generate_initial_test_suite(spec, student_id)
    audited_suite = autonomous_critic_self_audit(raw_suite, spec, config.max_critic_iters)
    final_suite = autonomous_adversarial_extend(audited_suite, spec)

    collection = compile_postman_collection(final_suite, student_id=config.student_id)
    csv_path = compile_data_driven_csv(final_suite, spec)

    newman_summary, html_report_path = execute_newman_with_clean_server(collection, csv_path, config.base_url)
    race_results = execute_parallel_concurrency_tests(config.base_url, spec)
    sqlite_dump = inspect_sqlite("backend/database.sqlite")
    restore_sqlite("backend/database.sqlite")

    backend_code = read_file("backend/server.js")  # Unlocked ONLY after execution
    bugs = cluster_failures_into_bugs(newman_summary, race_results, sqlite_dump, backend_code)
    evidence_paths = capture_failing_cards_headless(html_report_path, bugs, out_dir="hw06/evidence/bugs")
    write_local_bug_report("09-execution-and-bugs.md", "bugs.json", bugs, evidence_paths)
    append_ai_audit_log("Antigravity (Gemini 4 Hydrogen)", target_endpoint, final_suite, bugs)
    return {"total_tcs": len(final_suite), "bugs": len(bugs)}
```

---

## 7. AI Critique (200–300 Words, Mandatory — Section 10)

*(Bản gốc & PDF riêng xem tại [`ai-critique.md`](./ai-critique.md) / [`ai-critique.pdf`](./ai-critique.pdf); đoạn văn bên dưới gồm đúng **239 từ** nội dung).*

Across the 148 test cases AI generated for three EShop endpoints, human auditing uncovered one false specification constraint and 37 incomplete tests alongside 17 missed high-value scenarios. First, AI hallucinated cross-feature validation rules by transferring product limits from FR-15 onto user names in FR-01 (`TC_REG_10`), even though `README.md` specifies no character ceiling. Second, AI repeatedly produced weak or incomplete oracles: it accepted vague status codes like `200 or 201` despite an explicit `200 OK` specification, invented strict schema flags (`additionalProperties: false`) causing false failures, and omitted essential post-condition reads. Without checking `GET /api/orders/my-orders` (`TC_CHK_02`, `04`–`12`) or querying SQLite (`TC_REG_38`), automated scripts would miss server-accepted client `total_amount` tampering (`BUG-CHK-01`) and plaintext password storage (`BUG-REG-05`). Third, AI focused sequentially on isolated endpoints and example request payloads, overlooking `confirmPassword` mismatches documented only in `README.md` (`BUG-REG-07`), non-object JSON arrays (`TC_REG_55`), cross-endpoint lockout persistence (`TC_REG_56`), parallel checkout race conditions (`TC_CHK_47` / `BUG-CHK-04`), boundary inequality defects (`BUG-CPN-06`), unenforced `max_uses_per_user` caps (`BUG-CPN-07`), and negative discounted totals (`BUG-CPN-08`). AI failed here because language models predict statistically typical REST payloads rather than verifying database side effects, concurrency hazards, or contradictions between narrative requirements and JSON contracts. The key collaboration principle I learned is to treat AI strictly as a structured drafting assistant, not an oracle: anchor every prompt to a single Source of Truth (`README.md`), require deterministic post-condition assertions via follow-up API or database checks, and audit plus extend generated suites systematically for state concurrency and cross-feature interactions.

---

## 8. AI Audit Summary & Mandatory Appendix Pointer (Section 8 & 9)

**I use AI tools for the following tasks,**

1. Phân tích đặc tả bài tập (`2026.HW06.API Testing_En.pdf`) và đặc tả SUT (`README.md`, `api_specification.md`).
2. Hỗ trợ sinh từng bước bộ test case cho 3 API theo đúng kỹ thuật (Domain Partitions, BVA, State Transitions, Security `SEC-01`–`SEC-07`, Schema Validation).
3. Hỗ trợ xây dựng Postman Collection v2.1 / CSV Data-Driven scripts, cấu hình CI/CD GitHub Actions, thiết kế Agent Skill tự hành, và tổng hợp tài liệu báo cáo (`Excel`, `Markdown`, `PDF`).

*Toàn bộ nhật ký tương tác đầy đủ (gồm Tên công cụ AI, Ngày giờ theo `+07:00`, Prompt gốc và AI Output cho mọi bước từ `#01` đến `#92`) được đính kèm tại phụ lục bắt buộc:* **[`hw06/reports/ai-audit-report.md`](./ai-audit-report.md)** và **[`hw06/reports/ai-audit-report.pdf`](./ai-audit-report.pdf)**.

---

## 9. Mục lục Artifact & Bảng Tự Đánh Giá (Section 14 & 15)

### Mục lục Deliverables Trong Gói Nộp
- **Báo cáo Chính & Phụ lục PDF/MD:** [`HW06_Main_Report_23120183.md`](./HW06_Main_Report_23120183.md) | [`HW06_Main_Report_23120183.pdf`](./HW06_Main_Report_23120183.pdf) | [`ai-critique.md`](./ai-critique.md) | [`ai-critique.pdf`](./ai-critique.pdf) | [`ai-audit-report.md`](./ai-audit-report.md) | [`ai-audit-report.pdf`](./ai-audit-report.pdf)
- **Excel Test Cases & Summary (5 sheets):** [`HW06_23120183_API_TestCases.xlsx`](./HW06_23120183_API_TestCases.xlsx)
- **Postman Collections, Environment & Newman HTML:** [`eshop-hw06-23120183.postman_collection.json`](../postman/eshop-hw06-23120183.postman_collection.json) | [`eshop-local.postman_environment.json`](../postman/eshop-local.postman_environment.json) | [`newman-master-report.html`](./newman-master-report.html) | [`postman-features-and-master-run.md`](./postman-features-and-master-run.md)
- **CI/CD & Git History:** [`.github/workflows/api-tests.yml`](../../.github/workflows/api-tests.yml) | [`cicd-report.md`](./cicd-report.md) | [`git-commit-log.txt`](./git-commit-log.txt)
- **Agent Skill (Diagram + Pseudocode + Skill):** [`diagram.png`](../evidence/Agent-skill-flow-diagram-self-drawing/diagram.png) | [`design-and-pseudocode.md`](../agent-skill/design-and-pseudocode.md) | [`generator_pseudocode.py`](../agent-skill/generator_pseudocode.py) | [`SKILL.md`](../agent-skill/SKILL.md)

### Bảng Tự Đánh Giá (Assessment Template — Section 15)

| No. | Criteria | Grade | Self-Assessed Grade |
| :---: | :--- | :---: | :---: |
| 1 | API 1 — full pipeline (generate + audit + extend + execute + bugs) | 30 | **30** |
| 2 | API 2 — full pipeline (same criteria) | 30 | **30** |
| 3 | API 3 — full pipeline (same criteria) | 30 | **30** |
| 4 | Agent Skills (AI-driven test generator) | 10 | **10** |
| **Total** | | **100** | **100** |
