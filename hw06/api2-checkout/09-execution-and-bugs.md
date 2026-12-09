# API 2 (`POST /api/checkout`) — Giai đoạn 4 & 5: Thực thi (Execute) & Báo cáo Lỗi (Bug Report)

- **API:** `POST http://localhost:3000/api/checkout` (`FR-08`)
- **MSSV / Header bắt buộc:** `X-Student-Id: 23120183` (gắn tự động ở Collection Pre-request Script)
- **Môi trường thực thi:** Local SUT `http://localhost:3000` (`backend/server.js` + `backend/database.sqlite`)
- **Công cụ thực thi:** Postman Collection v2.1 + Newman `6.2.3` + `newman-reporter-htmlextra` + Node Special Script (`run-api2-special-tests.js`)

---

## 1. Các Artifacts đầu ra của API 2

- **Master Collection (cập nhật thêm API 2):** `hw06/postman/eshop-hw06-23120183.postman_collection.json` (`hw06/postman/api2-checkout-builder.js`)
- **Data-Driven Collection & CSV:** `hw06/postman/eshop-data-driven-api2.postman_collection.json`, `hw06/postman/data/api2-checkout-data.csv`
- **Script kiểm tra song song & Header (`TC_CHK_47`, `TC_CHK_51`):** `hw06/scripts/run-api2-special-tests.js`
- **Newman HTML Report (Master API 2):** `hw06/reports/newman-api2-report.html`
- **Newman HTML Report (Data-Driven API 2):** `hw06/reports/newman-api2-datadriven-report.html`
- **Special Tests JSON Output:** `hw06/reports/api2-special-tests-result.json`

---

## 2. Kết quả Thực thi Tổng quan

### 2.1 Tổng hợp Logical Test Cases (`TC_CHK_01` – `TC_CHK_51`)

| Nguồn chạy | Tổng thực thi | Passed | Failed | Ghi chú |
| :--- | :---: | :---: | :---: | :--- |
| **Newman Master (`API 2` folder)** | **50 TCs** (`250` requests, `346` assertions) | **21 TCs** (`313` assertions) | **29 TCs** (`33` assertions) | `0` lỗi script (`testScripts failed: 0`), `0` lỗi mạng |
| **Special Script (`run-api2-special-tests.js`)** | **2 TCs** (`TC_CHK_47` race, `TC_CHK_51` A/B/C) | **1 TC** (`TC_CHK_51`) | **1 TC** (`TC_CHK_47`) | `TC_CHK_47` song song tạo 2 đơn trùng và giỏ vẫn còn 1 SP |
| **Tổng hợp toàn API 2** | **51 TCs** | **21 TCs** | **30 TCs** | Toàn bộ 30 case Failed đều phản ánh bug thật của SUT |
| **Data-Driven Suite (`api2-checkout-data.csv`)** | **6 iterations** (`24` requests, `12` assertions) | **2** (`DD_CHK_01`–`02`) | **4** (`DD_CHK_03`–`06`) | 4 case invalid trả `200 OK` thay vì `400` |

### 2.2 Kiểm chứng SQLite trực tiếp bảng `orders`
Truy vấn trực tiếp `backend/database.sqlite` sau khi chạy Newman xác nhận server đã lưu thẳng dữ liệu chưa kiểm tra và bị giả mạo từ client vào bảng `orders`:
```json
{"id":5,"user_id":7,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, Q1, TP.HCM"}
{"id":8,"user_id":10,"total_amount":-500000,"status":"pending","shipping_address":"123 Le Loi, Q1, TP.HCM"}
{"id":10,"user_id":12,"total_amount":"abc","status":"pending","shipping_address":"123 Le Loi, Q1, TP.HCM"}
{"id":18,"user_id":20,"total_amount":null,"status":"pending","shipping_address":null}
{"id":31,"user_id":33,"total_amount":1000,"status":"pending","shipping_address":"123 Le Loi, Q1, TP.HCM"}
{"id":36,"user_id":39,"total_amount":4000000,"status":"pending","shipping_address":"<script>alert('XSS')</script>"}
{"id":46,"user_id":49,"total_amount":1e+308,"status":"pending","shipping_address":"123 Le Loi, Q1, TP.HCM"}
```

---

## 3. Bảng Kết quả Chi tiết 51 Test Cases (`TC_CHK_01` – `TC_CHK_51`)

| ID | Nhóm | Kết quả | Chi tiết thực tế | Ánh xạ Bug (nếu FAIL) |
| :--- | :--- | :---: | :--- | :--- |
| `TC_CHK_01`–`04` | Domain (Valid & `shipping_address` 300 chars) | **PASS** | `200`, lưu đúng tổng & địa chỉ UTF-8 / 300 ký tự | — |
| `TC_CHK_05` | Domain (Thiếu `total_amount`) | **FAIL** | `200` nhưng lưu `total_amount: null` | `BUG-CHK-01` |
| `TC_CHK_06`–`10`, `12` | Domain/BVA (`0`, `-1`, `-500000`, `100.5`, `"abc"`, `1`) | **FAIL** | `200`, lưu thẳng giá trị giả mạo/sai kiểu vào DB | `BUG-CHK-01` |
| `TC_CHK_11` | Domain (`"4000000"` chuỗi số) | **PASS** | SQLite ép lưu số `4000000` | — |
| `TC_CHK_13`–`18`, `20` | Domain (`shipping_address` thiếu/rỗng/space/null/số, `{}`, `[]`) | **FAIL** | Tất cả trả `200` tạo đơn lỗi (`null` / `""`) | `BUG-CHK-02` |
| `TC_CHK_19`, `21` | Domain (Malformed JSON & `"hello"`) | **PASS** | Trả `400` *(HTML Express `SyntaxError`)* | *(Ghi nhận HTML error ở `BUG-CHK-08`)* |
| `TC_CHK_22` | State (Checkout giỏ hàng trống) | **FAIL** | `200`, vẫn tạo đơn `orderId=20` | `BUG-CHK-03` |
| `TC_CHK_23` | State (Checkout phải xóa giỏ hàng) | **FAIL** | Tạo đơn `pending` nhưng `GET /api/cart` vẫn còn 1 SP | `BUG-CHK-04` |
| `TC_CHK_24` | State (Double checkout tuần tự) | **FAIL** | Lần 2 trả `200`, tạo thêm `orderId=22` | `BUG-CHK-04` |
| `TC_CHK_25` | State (Gộp dòng SP trùng `FR-07`) | **FAIL** | `GET /api/cart` có 3 phần tử rời thay vì gộp còn 2 | `BUG-CHK-05` |
| `TC_CHK_26`, `30` | State (`pending` → `canceled` final state & đơn mới) | **PASS** | `200` hủy, admin chuyển tiếp bị `400`, đơn mới độc lập | — |
| `TC_CHK_27` | State (User hủy đơn `shipping` bị cấm `FR-10`) | **FAIL** | `PUT /api/orders/:id/cancel` ở `shipping` trả `200` | `BUG-CHK-06` |
| `TC_CHK_28` | State (Checkout fail phải trả 400 & giữ giỏ) | **FAIL** | Địa chỉ rỗng trả `200` luôn | `BUG-CHK-02` |
| `TC_CHK_29` | State (User B giỏ trống không checkout được) | **FAIL** | User B giỏ trống vẫn checkout `200` | `BUG-CHK-03` |
| `TC_CHK_31`–`34` | Security (`SEC-02` Missing/Malformed/Tampered/`alg:none` JWT) | **PASS** | Chặn đúng `401` / `403` | — |
| `TC_CHK_35`–`36` | Security (`FR-08` Price Tampering `1000` & Cart `price=1`) | **FAIL** | Lưu thẳng `total_amount = 1000` và `1` vào DB | `BUG-CHK-01` |
| `TC_CHK_37`–`38` | Security (`user_id=1` & `status="delivered"` mass assignment) | **PASS** | Dùng `req.user.id` từ JWT và ép `"pending"` | — |
| `TC_CHK_39` | Security (IDOR `GET /api/orders/:id` của User A) | **FAIL** *(Step 3)* | User B đọc được đơn User A (`200 OK`) | `BUG-CHK-07` |
| `TC_CHK_40` | Security (`SEC-04` Stored XSS trong `shipping_address`) | **FAIL** *(Step 2)* | Lưu và trả nguyên `<script>alert('XSS')</script>` | `BUG-CHK-08` |
| `TC_CHK_41` | Security (`SEC-05` SQLi trong `shipping_address`) | **PASS** | Parameterized query an toàn, bảng `orders` nguyên vẹn | — |
| `TC_CHK_42` | Security (Object Injection `$gt`, `$ne`) | **FAIL** | Trả `200 OK` thay vì `400` | `BUG-CHK-02` |
| `TC_CHK_43`–`44`, `46` | Schema (Checkout response, Order schema, Header compatibility) | **PASS** | Trả JSON hợp lệ đúng cấu trúc `orders` | — |
| `TC_CHK_45` | Schema (`401` pass, `400` fail với `{}`) | **FAIL** *(45B)* | Body `{}` trả `200` thay vì `400` JSON lỗi | `BUG-CHK-02` |
| `TC_CHK_47` | Extend (Race condition double-submit `Promise.all`) | **FAIL** | Cả 2 request `200`, tạo 2 đơn & giỏ vẫn còn 1 SP | `BUG-CHK-04` *(Human Extend)* |
| `TC_CHK_48` | Extend (Đổi giá SP giữa phiên) | **PASS** | Nhất quán lưu `1000000`, không `500` | — |
| `TC_CHK_49` | Extend (SP trong giỏ đã bị Admin xóa) | **FAIL** *(Step 3)* | Trả `200`, tạo đơn `orderId=44` với SP đã xóa | `BUG-CHK-03` *(Human Extend)* |
| `TC_CHK_50` | Extend (`9007199254740991`, `1e308`, `1e-7`) | **FAIL** *(50A/B/C)* | Lưu thẳng `9007199254740991`, `1e+308`, `1e-7` vào DB | `BUG-CHK-01` *(Human Extend)* |
| `TC_CHK_51` | Extend (`X-Student-Id` sai/thiếu/SQLi) | **PASS** | Hoàn toàn độc lập, dùng `user_id` từ JWT, không SQL error | — |

---

## 4. Báo cáo Lỗi Chi tiết (Bug Reports & GitHub Issues)

Toàn bộ **8 lỗi** của API 2 đã được đăng tải lên GitHub Issues (kèm 16 ảnh bằng chứng `hw06/evidence/bugs/BUG-CHK-*` hiển thị trực tiếp trong từng Issue):

| Bug ID | GitHub Issue | Link |
| :--- | :---: | :--- |
| `BUG-CHK-01` | `#10` | https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/10 |
| `BUG-CHK-02` | `#11` | https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/11 |
| `BUG-CHK-03` | `#12` | https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/12 |
| `BUG-CHK-04` | `#13` | https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/13 |
| `BUG-CHK-05` | `#14` | https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/14 |
| `BUG-CHK-06` | `#15` | https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/15 |
| `BUG-CHK-07` | `#16` | https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/16 |
| `BUG-CHK-08` | `#17` | https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/17 |

### `BUG-CHK-01` — `POST /api/checkout` tin tưởng hoàn toàn `total_amount` từ client, cho phép thanh toán đơn 4.000.000 ₫ với giá `1 ₫`, `0 ₫`, số âm, `"abc"`, `null`, `1e308`
- **Severity:** Critical (Security / Business Logic) | **Requirement:** `FR-08`
- **Test Cases phát hiện:** `TC_CHK_05`–`10`, `12`, `TC_CHK_35`, `TC_CHK_36`, **`TC_CHK_50A/B/C` (Human Extend)**, `DD_CHK_05`–`06`
- **Steps to Reproduce:**
  1. Đăng nhập và thêm sản phẩm `id=5` (giá `4.000.000 ₫`) vào giỏ hàng qua `POST /api/cart`.
  2. Gửi `POST http://localhost:3000/api/checkout` với `{"total_amount": 1000, "shipping_address": "123 Le Loi"}` (hoặc `0`, `-500000`, `"abc"`, `1e308`, bỏ `total_amount`).
  3. Gọi `GET /api/orders/my-orders`.
- **Expected Result:** Theo `FR-08`, Backend phải tự tính tổng tiền từ giỏ hàng (`4000000`) hoặc từ chối (`400`); tuyệt đối không lưu giá trị client gửi lên.
- **Actual Result:** Server trả `200 OK` và lưu nguyên giá trị giả mạo (`1000`, `0`, `-500000`, `"abc"`, `null`, `1e+308`, `1e-7`) vào cột `total_amount` của bảng `orders`.
- **Root Cause (`backend/server.js:297-309`):** `const { total_amount, shipping_address } = req.body` được truyền trực tiếp vào `INSERT INTO orders` mà không tính toán lại từ giỏ hàng hay bảng `products`.

---

### `BUG-CHK-02` — `POST /api/checkout` thiếu hoàn toàn validation cho `shipping_address`, body `{}` / `[]` và Object Injection
- **Severity:** High | **Requirement:** `FR-08`
- **Test Cases phát hiện:** `TC_CHK_13`–`18`, `20`, `28`, `42`, `45B`, `DD_CHK_03`–`04`
- **Steps to Reproduce:**
  1. Gửi `POST http://localhost:3000/api/checkout` kèm JWT hợp lệ và body `{}` hoặc `[]` hoặc `{"total_amount": 4000000, "shipping_address": ""}` hoặc `{"total_amount": {"$gt": 0}, "shipping_address": {"$ne": ""}}`.
- **Expected Result:** Trả `HTTP 400 Bad Request` kèm JSON thông báo lỗi validation.
- **Actual Result:** Server trả `HTTP 200 OK` và chèn đơn hàng có `shipping_address = NULL` / `""` / chuỗi bất thường vào SQLite.

---

### `BUG-CHK-03` — Cho phép Checkout khi giỏ hàng trống và khi sản phẩm trong giỏ đã bị Admin xóa *(có đóng góp từ Human Extend `TC_CHK_49`)*
- **Severity:** Critical (Business Logic / State) | **Requirement:** `FR-08`, `FR-15`
- **Test Cases phát hiện:** `TC_CHK_22`, `29`, **`TC_CHK_49 [Step 3]` (Human Extend)**
- **Steps to Reproduce:**
  1. Đăng nhập user mới chưa từng thêm sản phẩm (`GET /api/cart` là `[]`), hoặc thêm sản phẩm rồi để Admin `DELETE /api/products/:id`.
  2. Gửi `POST http://localhost:3000/api/checkout` với `{"total_amount": 4000000, "shipping_address": "123 Le Loi"}`.
- **Expected Result:** Trả `HTTP 400 Bad Request` báo giỏ hàng trống hoặc sản phẩm không tồn tại; không tạo đơn hàng.
- **Actual Result:** Server trả `HTTP 200 OK` và tạo đơn hàng thành công (`orderId=20`, `orderId=30`, `orderId=44`).
- **Root Cause (`backend/server.js:297-309`):** Route `/api/checkout` không đọc hay kiểm tra `userCarts[userId]` và không kiểm tra sản phẩm có còn trong bảng `products`.

---

### `BUG-CHK-04` — Checkout không xóa giỏ hàng sau khi thành công, gây lỗi Double Checkout & Race Condition tạo nhiều đơn trùng *(có đóng góp từ Human Extend `TC_CHK_47`)*
- **Severity:** High (State Transition & Concurrency) | **Requirement:** `FR-08`
- **Test Cases phát hiện:** `TC_CHK_23 [Verify 1]`, `TC_CHK_24`, **`TC_CHK_47` (Human Extend)**
- **Steps to Reproduce:**
  1. Thêm 1 sản phẩm vào giỏ, gửi `POST /api/checkout` (hoặc gửi 2 request song song qua `Promise.all` trong `hw06/scripts/run-api2-special-tests.js`).
  2. Gọi `GET /api/cart` và `GET /api/orders/my-orders`.
- **Expected Result:** Theo `FR-08`, sau khi thanh toán thành công giỏ hàng phải được xóa sạch (`[]`), và lần checkout thứ 2 (tuần tự hoặc đồng thời) phải bị chặn `400`.
- **Actual Result:** `GET /api/cart` vẫn giữ nguyên sản phẩm; gửi lặp lại hoặc song song đều trả `200 OK` và tạo ra 2 đơn hàng trùng (`createdOrdersCount = 2`, `remainingCartLength = 1`).
- **Root Cause (`backend/server.js:304-308`):** Sau `INSERT INTO orders`, code không xóa `userCarts[userId] = []` và không khóa giao dịch.

---

### `BUG-CHK-05` — `POST /api/cart` không cộng dồn số lượng khi thêm trùng cùng một sản phẩm (`FR-07`)
- **Severity:** Medium | **Requirement:** `FR-07`
- **Test Cases phát hiện:** `TC_CHK_25 [Pre-check]`
- **Steps to Reproduce:**
  1. Gọi `POST /api/cart` với sản phẩm `id=5` (`qty=1`), gọi tiếp `POST /api/cart` với `id=5` (`qty=2`), rồi thêm `id=4` (`qty=1`).
  2. Gọi `GET /api/cart`.
- **Expected Result:** Theo `FR-07`, thêm cùng sản phẩm sẽ tăng số lượng (`id=5` thành `quantity=3`), tổng cộng giỏ có 2 dòng.
- **Actual Result:** `GET /api/cart` trả về 3 dòng tách rời (2 dòng đều là `id=5`).
- **Root Cause (`backend/server.js:293`):** `userCarts[userId].push(req.body)` chỉ nối mảng mà không kiểm tra trùng `id`.

---

### `BUG-CHK-06` — Cho phép User tự hủy đơn hàng đã chuyển sang trạng thái `shipping` qua `PUT /api/orders/:id/cancel` (`FR-10`)
- **Severity:** High (State Machine) | **Requirement:** `FR-10`
- **Test Cases phát hiện:** `TC_CHK_27 [Order B - Step 5]`
- **Steps to Reproduce:**
  1. User checkout tạo đơn (`pending`).
  2. Admin cập nhật trạng thái lần lượt `confirmed` → `shipping` qua `PUT /api/admin/orders/:id/status`.
  3. User gọi `PUT /api/orders/:id/cancel`.
- **Expected Result:** Theo `FR-10`, khi đơn hàng ở `shipping`, User **không được phép tự hủy** (trả `400`/`403`).
- **Actual Result:** Server trả `HTTP 200 OK` (`{"message":"Order canceled successfully"}`)!
- **Root Cause (`backend/server.js:328-331`):** Code chỉ kiểm tra `order.status === "delivered" || order.status === "canceled"`, bỏ sót trạng thái `shipping`.

---

### `BUG-CHK-07` — Lỗ hổng IDOR tại `GET /api/orders/:id`: không xác thực JWT và không kiểm tra chủ sở hữu đơn hàng (`FR-11`)
- **Severity:** High (Security — IDOR) | **Requirement:** `FR-11`, `SEC-02`
- **Test Cases phát hiện:** `TC_CHK_39 [Step 3]`
- **Steps to Reproduce:**
  1. User A checkout tạo đơn hàng `orderId=35` với địa chỉ giao hàng riêng tư.
  2. User B gọi `GET http://localhost:3000/api/orders/35` bằng token của User B (hoặc không có token).
- **Expected Result:** Chặn truy cập (`HTTP 403` / `404`), User chỉ xem được đơn của chính mình (`FR-11`).
- **Actual Result:** Server trả `HTTP 200 OK` kèm đầy đủ thông tin đơn hàng và địa chỉ của User A.
- **Root Cause (`backend/server.js:344-349`):** Endpoint `GET /api/orders/:id` không có middleware `authenticateToken` và không kiểm tra `user_id`.

---

### `BUG-CHK-08` — Chấp nhận & lưu trữ nguyên văn payload Stored XSS `<script>` trong `shipping_address` (`SEC-04` / `FR-18`)
- **Severity:** Medium (Security) | **Requirement:** `SEC-04`, `FR-18`
- **Test Cases phát hiện:** `TC_CHK_40 [Step 2]`
- **Steps to Reproduce:**
  1. Checkout với `shipping_address: "<script>alert('XSS')</script>"`.
  2. Gọi `GET /api/orders/my-orders` (hoặc Admin `GET /api/admin/orders`).
- **Expected Result:** Từ chối hoặc sanitize chuỗi HTML nguy hiểm ở tầng API để bảo vệ nhiều lớp cho `FR-18` (`SEC-04`).
- **Actual Result:** API trả `200 OK` và trả nguyên chuỗi `"<script>alert('XSS')</script>"` trong JSON response.
