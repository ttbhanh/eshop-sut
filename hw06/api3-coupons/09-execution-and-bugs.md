# API 3 (`POST /api/admin/coupons`) — Giai đoạn 4 & 5: Thực thi (Execute) & Báo cáo Lỗi (Bug Report)

- **API:** `POST http://localhost:3000/api/admin/coupons` (`FR-17` & `FR-12`)
- **MSSV / Header bắt buộc:** `X-Student-Id: 23120183` (gắn tự động ở Collection Pre-request Script)
- **Môi trường thực thi:** Local SUT `http://localhost:3000` (`backend/server.js` + `backend/database.sqlite`, mỗi lượt chạy khởi động server với DB reseed sạch)
- **Công cụ thực thi:** Postman Collection v2.1 + Newman `6.2.3` + `newman-reporter-htmlextra`

---

## 1. Các Artifacts đầu ra của API 3

- **Master Collection (tích hợp đủ cả 3 API):** `hw06/postman/eshop-hw06-23120183.postman_collection.json` (`hw06/postman/api3-coupons-builder.js`)
- **Data-Driven Collection & CSV:** `hw06/postman/eshop-data-driven-api3.postman_collection.json`, `hw06/postman/data/api3-coupons-data.csv`
- **Newman HTML Report (Master API 3):** `hw06/reports/newman-api3-report.html`
- **Newman HTML Report (Data-Driven API 3):** `hw06/reports/newman-api3-datadriven-report.html`
- **Bug Data Structured JSON:** `hw06/api3-coupons/bugs-api3.json`

---

## 2. Kết quả Thực thi Tổng quan

### 2.1 Tổng hợp Logical Test Cases (`TC_CPN_01` – `TC_CPN_58`)

| Nguồn chạy | Tổng thực thi | Passed | Failed | Ghi chú |
| :--- | :---: | :---: | :---: | :--- |
| **Newman Master (`API 3` folder)** | **58 Logical TCs** (`115` requests, `228` assertions) | **24 TCs** (`182` assertions) | **34 TCs** (`46` assertions) | `0` lỗi script (`testScripts failed: 0`), `0` lỗi mạng |
| **Data-Driven Suite (`api3-coupons-data.csv`)** | **8 iterations** (`16` requests, `16` assertions) | **2** (`DD_CPN_01`–`02`) | **6** (`DD_CPN_03`–`08`) | `5` case invalid trả `200 OK`; `DD_CPN_08` trùng `SAVE10` trả `500` SQLite error |

### 2.2 Kiểm chứng SQLite trực tiếp bảng `coupons` & `coupon_usage`
Truy vấn trực tiếp `backend/database.sqlite` ngay sau khi chạy xong suite Master API 3 xác nhận có **63 dòng** trong `coupons` và **0 dòng** trong `coupon_usage`:
```json
{"id":10,"code":null,"type":"percent","discount_value":15,"min_order_amount":200000,"expired_at":"2099-12-31","is_active":1,"max_uses_per_user":1}
{"id":11,"code":"","type":"percent","discount_value":15,"min_order_amount":200000,"expired_at":"2099-12-31","is_active":1,"max_uses_per_user":1}
{"id":12,"code":"   ","type":"percent","discount_value":15,"min_order_amount":200000,"expired_at":"2099-12-31","is_active":1,"max_uses_per_user":1}
{"id":21,"code":"DP15_1796569649767","type":"percent","discount_value":-10,"min_order_amount":200000,"expired_at":"2099-12-31","is_active":1,"max_uses_per_user":1}
{"id":34,"code":"DP25_1796569649767","type":"percent","discount_value":15,"min_order_amount":200000,"expired_at":"2099-12-31","is_active":1,"max_uses_per_user":1}
{"id":35,"code":"DP26A_1796569649767","type":"percent","discount_value":15,"min_order_amount":200000,"expired_at":"2099-12-31","is_active":1,"max_uses_per_user":1.5}
{"id":36,"code":"DP26B_1796569649767","type":"percent","discount_value":15,"min_order_amount":200000,"expired_at":"2099-12-31","is_active":1,"max_uses_per_user":"abc"}
{"id":37,"code":null,"type":null,"discount_value":null,"min_order_amount":null,"expired_at":null,"is_active":1,"max_uses_per_user":1}
{"id":48,"code":"HACKUSER_1796569649767","type":"percent","discount_value":15,"min_order_amount":200000,"expired_at":"2099-12-31","is_active":1,"max_uses_per_user":1}
{"id":50,"code":"<script>alert('XSS_1796569649767')</script>","type":"percent","discount_value":15,"min_order_amount":200000,"expired_at":"2099-12-31","is_active":1,"max_uses_per_user":1}
{"id":55,"code":"[object Object]","type":"percent","discount_value":15,"min_order_amount":200000,"expired_at":"2099-12-31","is_active":1,"max_uses_per_user":1}
```
*Lưu ý đặc biệt:* Ở `id=34` (`TC_CPN_25`), client gửi `max_uses_per_user: 0` nhưng dòng `474` của `server.js` dùng `max_uses_per_user || 1` (falsy trong JavaScript) nên tự động biến `0` thành `1` và trả về `200 OK`. Và ở bảng `coupon_usage`, sau cả kịch bản `TC_CPN_55` áp dụng mã + Checkout, số dòng ghi nhận vẫn là **`0`**.

---

## 3. Bảng Kết quả Chi tiết 58 Test Cases (`TC_CPN_01` – `TC_CPN_58`)

| ID | Nhóm | Kết quả | Chi tiết thực tế | Ánh xạ Bug (nếu FAIL) |
| :--- | :--- | :---: | :--- | :--- |
| `TC_CPN_01`–`05` | Domain (`percent`, `fixed` biên dưới `min=0`, `100%`, `code` 100 ký tự, `code="Z9"` + xóa) | **PASS** | `200`, `min_order_amount === 0`, chuỗi 100 ký tự giữ nguyên, `Z9` xóa sạch sau test | — |
| `TC_CPN_06`–`11` | Domain (`code` thiếu/`""`/`"   "`/`null`/`12345`, `type` thiếu/`"percentage"`) | **FAIL** | Tất cả trả `200 OK` và lưu bản ghi rác vào bảng `coupons` | `BUG-CPN-02` |
| `TC_CPN_12` | Domain (`12A: "PERCENT"`, `12B: null`) | **FAIL** | `12B` trả `200 OK`; `12A` trả `200` lưu `"PERCENT"`, khi apply bị rớt nhánh `else` giảm `10 ₫` thay vì `10%` (`50000`) | `BUG-CPN-02` |
| `TC_CPN_13`–`16` | Domain (`discount_value` thiếu/`0`/`-10`/`"abc"`/`null`) | **FAIL** | Tất cả trả `200 OK` thay vì `400` | `BUG-CPN-02` |
| `TC_CPN_17` | Boundary (`type="percent", discount_value=150`) | **PASS** *(Observation)* | Tạo `200`; khi apply đơn `500000` trả `discount_amount = -74500000`, `final_amount = 75000000` (không âm chỉ do lỗi đảo dấu của công thức `BUG-CPN-05`) | *(Liên quan `BUG-CPN-05`)* |
| `TC_CPN_18`–`25` | Domain (`min_order_amount`, `expired_at`, `max_uses_per_user` thiếu/sai/âm/`0`/`"2025-13-45"`) | **FAIL** | Tất cả trả `200 OK`; riêng `max_uses_per_user=0` bị `0 \|\| 1` ép thành `1` | `BUG-CPN-02` |
| `TC_CPN_26` | Domain (`26A: 1.5`, `26B: "abc"`) | **FAIL** *(26B)* | `26A` (`1.5`) ghi nhận lưu `1.5` theo literal `FR-17`; `26B` (`"abc"`) trả `200` lưu chuỗi vào DB | `BUG-CPN-02` |
| `TC_CPN_27`, `29` | Domain (`{}` và JSON Array `[]`) | **FAIL** | Cả hai trả `200 OK`, chèn bản ghi toàn `null` vào SQLite | `BUG-CPN-02` |
| `TC_CPN_28` | Domain (Malformed JSON) | **PASS** | Trả `400` *(HTML Express `SyntaxError` stack trace)* | *(Ghi nhận HTML error)* |
| `TC_CPN_30` | State (Tạo `ST01` → verify 6 field & `is_active=1`) | **PASS** | `200 OK`, đủ 6 giá trị khớp & `is_active === 1` | — |
| `TC_CPN_31` | State (Áp dụng `ST02` 20% trên `500000` `FR-09`) | **FAIL** *(Step 2)* | Trả `discount_amount = -9500000`, `final_amount = 10000000` thay vì `100000` / `400000` | `BUG-CPN-05` |
| `TC_CPN_32` | State (Tạo trùng `SAVE10` với `discount=99`) | **FAIL** *(Step 1)* | Trả **`500`** (`SQLITE_CONSTRAINT`), `SAVE10` không bị ghi đè | `BUG-CPN-03` |
| `TC_CPN_33` | State (Tạo lặp 2 lần cùng mã `ST04`) | **FAIL** *(Step 2)* | Lần 2 trả **`500`** (`SQLITE_CONSTRAINT: UNIQUE constraint failed`) thay vì `400`/`409` | `BUG-CPN-03` |
| `TC_CPN_34` | State (Hoa/thường `ST05` vs `st05`) | **PASS** *(Observation)* | Trả `200` cho cả 2 (SQLite `UNIQUE` mặc định phân biệt hoa/thường → lưu 2 bản ghi) | — |
| `TC_CPN_35` | State (CRUD: Tạo → `DELETE` → Apply fail → Tái tạo) | **PASS** | Xóa `200`, apply báo `404`, tạo lại `200` | — |
| `TC_CPN_36` | State (`discount=-50` lỗi không lưu rác → tạo lại `15`) | **FAIL** | Step 1 nhận `200` lưu rác `-50`; Step 2 thấy rác trong DB; Step 3 thử tạo lại bị **`500`** | `BUG-CPN-02`, `BUG-CPN-03` |
| `TC_CPN_37` | State (Tạo `expired_at="2020-01-01"` → Apply fail) | **PASS** | Tạo `200`, apply bị từ chối `400` (`"Mã giảm giá đã hết hạn"`) | — |
| `TC_CPN_38`–`41` | Security (`SEC-02`: Thiếu/sai format/Tampered/`alg:none` JWT) | **PASS** | Chặn đúng `401` / `403` | — |
| `TC_CPN_42` | Security (`SEC-03`, `FR-12`: Seed user `test@eshop.com` tạo coupon) | **FAIL** | Trả `200 OK` thay vì `403 Forbidden`, tạo thật `HACKUSER_*` trong DB | `BUG-CPN-01` |
| `TC_CPN_43` | Security (`SEC-03`, `FR-12`: User mới tạo & xóa `DEL43`) | **FAIL** | Cả `POST` và `DELETE` của `role='user'` trả `200 OK`, xóa mất `DEL43` | `BUG-CPN-01` |
| `TC_CPN_44` | Security (`SEC-04`: Stored XSS `<script>` trong `code`) | **FAIL** *(Step 2)* | Lưu `200 OK` và trả nguyên raw `<script>` trong `GET /api/coupons` | `BUG-CPN-04` |
| `TC_CPN_45`–`46` | Security (`SEC-05`: SQLi trong `code`, `type`, `expired_at`) | **PASS** | Parameterized query an toàn, bảng `coupons` và `SAVE10`/`BIGBUY` nguyên vẹn | — |
| `TC_CPN_47` | Security (Mass Assignment `id=1, is_active=0`) | **PASS** | `SAVE10` (`id=1`) nguyên vẹn, bản ghi mới có `id > 4` & `is_active === 1` | — |
| `TC_CPN_48` | Security (Object Injection `{"$ne":""}`) | **FAIL** | Trả `200 OK`, lưu `code: "[object Object]"` | `BUG-CPN-02` |
| `TC_CPN_49`–`50`, `52` | Schema (`POST` success, 8 field `GET /api/coupons`, `X-Student-Id`) | **PASS** | JSON đúng schema, tương thích `X-Student-Id: 23120183` | — |
| `TC_CPN_51` | Schema (`51A: 401`, `51B: 403`, `51C: 400 {}`) | **FAIL** *(51B, 51C)* | `51B` (user token) và `51C` (`{}`) đều trả `200 OK` thay vì `403`/`400` | `BUG-CPN-01`, `BUG-CPN-02` |
| `TC_CPN_53` | Extend (`FR-09` C3 biên `total=300000 >= 300000` vs `299999`) | **FAIL** *(Step 2)* | `total_amount = 300000` bị từ chối `400` vì code dùng `>` thay vì `>=` | `BUG-CPN-06` *(Human Extend)* |
| `TC_CPN_54` | Extend (`FR-09` C2 biên `today` vs `tomorrow`) | **PASS** | `EX54A` (`today`) bị từ chối `400`; `EX54B` (`tomorrow`) áp dụng `200` (`50000 ₫`) | — |
| `TC_CPN_55` | Extend (`FR-09` C5 `max_uses_per_user=1` trên user cô lập) | **FAIL** *(Step 2 & 6)* | Step 2 lộ lỗi `-9500000`; Step 6 sau apply x2 + checkout vẫn áp dụng `200`, `coupon_usage` rỗng | `BUG-CPN-05`, `BUG-CPN-07` *(Human Extend)* |
| `TC_CPN_56` | Extend (`FR-12` route thay thế `POST /api/coupons`) | **PASS** | Cả 3 role trả `404 Cannot POST /api/coupons`, không tạo bản ghi | — |
| `TC_CPN_57` | Extend (`FR-09` công thức `fixed` 100000 trên 450000) | **PASS** | `200 OK`, `discount_amount = 100000`, `final_amount = 350000` | — |
| `TC_CPN_58` | Extend (`fixed = 600000 > total = 500000`) | **FAIL** *(Step 2)* | `200 OK`, trả `final_amount = -100000` (âm tiền thanh toán) | `BUG-CPN-08` *(Human Extend)* |

---

## 4. Tổng hợp Danh sách Lỗi & Liên kết GitHub Issues (`#18`–`#25`)

Toàn bộ **8 lỗi** của API 3 đã được đăng tải lên GitHub Issues (kèm 16 ảnh bằng chứng `hw06/evidence/bugs/BUG-CPN-*` hiển thị trực tiếp trong từng Issue):

| Bug ID | Mức độ | Tóm tắt Lỗi & Nguyên nhân Gốc rễ (`backend/server.js`) | Test Cases phát hiện | GitHub Issue |
| :--- | :---: | :--- | :--- | :---: |
| **`BUG-CPN-01`** | **Critical** | `POST /api/admin/coupons` (`server.js:457`) và `DELETE /api/admin/coupons/:id` (`server.js:483`) thiếu kiểm tra `req.user.role === 'admin'`, cho phép user thường (`role='user'`) tạo và xóa mã giảm giá (`200 OK`). | `TC_CPN_42`, `TC_CPN_43`, `TC_CPN_51B` | [`#18`](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/18) |
| **`BUG-CPN-02`** | **High** | `POST /api/admin/coupons` (`server.js:457-481`) không kiểm tra đầu vào: nhận thiếu/rỗng/`null`/sai kiểu/âm/`0`/`{}`/`[]`/`[object Object]`; dòng `474` dùng `max_uses_per_user \|\| 1` biến `0` thành `1`. | `TC_CPN_06`–`16`, `18`–`25`, `26B`, `27`, `29`, `36`, `48`, `51C`, `DD_CPN_03`–`07` | [`#19`](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/19) |
| **`BUG-CPN-03`** | **High** | Trùng `code` làm `POST /api/admin/coupons` (`server.js:477`) trả **`500 Internal Server Error`** và rò nguyên `SQLITE_CONSTRAINT: UNIQUE constraint failed: coupons.code`. | `TC_CPN_32`, `TC_CPN_33`, `TC_CPN_36`, `DD_CPN_08` | [`#20`](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/20) |
| **`BUG-CPN-04`** | **Critical** | Stored XSS (`SEC-04`): lưu `code` chứa `<script>alert('XSS_...')</script>` (`server.js:457-480`) và `GET /api/coupons` (`server.js:356-360`) trả nguyên vẹn không sanitize/escape. | `TC_CPN_44` | [`#21`](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/21) |
| **`BUG-CPN-05`** | **Critical** | Công thức mã `percent` ở `POST /api/apply-coupon` (`server.js:399-401`, `419-421`) tính `total_amount * (1 - coupon.discount_value)` thay vì `total_amount * discount_value / 100`, làm giảm `20%` thành `-9,500,000` (`final_amount = 10,000,000`). | `TC_CPN_31`, `TC_CPN_55 [Step 2]`, *(quan sát `TC_CPN_17`)* | [`#22`](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/22) |
| **`BUG-CPN-06`** | **Medium** | `server.js:379` kiểm tra `total_amount > coupon.min_order_amount` thay vì `>=`, từ chối oan đơn hàng bằng đúng ngưỡng tối thiểu (`300000`). | `TC_CPN_53` *(Human Extend)* | [`#23`](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/23) |
| **`BUG-CPN-07`** | **High** | Giới hạn `max_uses_per_user = 1` không được ghi nhận/chặn tự động qua `POST /api/apply-coupon` và `POST /api/checkout` (bảng `coupon_usage` rỗng 0 dòng; tách rời ở `/api/coupon-usage` + thiếu `authenticateToken` ở `/api/apply-coupon`). | `TC_CPN_55` *(Human Extend)* | [`#24`](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/24) |
| **`BUG-CPN-08`** | **Medium** | `server.js:406` (và `425`) trừ `total_amount - discount_amount` không chặn sàn `>= 0`, khiến mã `fixed = 600000` trên đơn `500000` ra `final_amount = -100000`. | `TC_CPN_58` *(Human Extend)* | [`#25`](https://github.com/faker26052005-lgtm/eshop-sut-hw06/issues/25) |
