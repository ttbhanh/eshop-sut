# API 3 (`POST /api/admin/coupons`) — Bước 4: Kiểm thử Bảo mật (Security Testing)

- **Endpoint chính:** `POST http://localhost:3000/api/admin/coupons`
- **Endpoints phối hợp kiểm chứng:** `POST /api/login`, `POST /api/register`, `GET /api/coupons`, `DELETE /api/admin/coupons/:id`
- **Headers chung:** `Content-Type: application/json`, `X-Student-Id: 23120183`
- **Tham chiếu bảo mật:** `README.md` (`SEC-01`–`SEC-07`, `FR-12`)

---

## 1. Bảng ánh xạ `SEC-01`–`SEC-07` cho `POST /api/admin/coupons`

| Mã SEC / Rule | Yêu cầu trong SRS | Khả năng áp dụng | Trọng tâm kiểm thử |
| :--- | :--- | :---: | :--- |
| `SEC-02` | API bảo mật phải yêu cầu JWT hợp lệ | **Trực tiếp** | Thiếu token, sai header format, token giả chữ ký, `alg: "none"`. |
| `SEC-03` & `FR-12` | **API Admin phải kiểm tra `role = 'admin'` trong Token, không chỉ kiểm tra tồn tại Token** | **Trọng tâm chính** | Dùng token của user thường (`test@eshop.com` & user mới đăng ký) gọi `POST /api/admin/coupons` và `DELETE /api/admin/coupons/:id`. |
| `SEC-04` | Dữ liệu user nhập phải escape, chống XSS | **Trực tiếp** | Stored XSS payload `<script>alert('XSS')</script>` trong trường `code`. |
| `SEC-05` | Truy vấn CSDL dùng Parameterized Query | **Trực tiếp** | SQLi trong `code` (`DROP TABLE coupons`), `type`, `expired_at`. |
| Mass Assignment / Injection | Không ghi đè ID nội bộ & không lộ stack trace | **Trực tiếp** | Truyền `"id": 1`, `"is_active": 0`; Object Injection (`{"$ne":""}`). |

---

## 2. Danh sách Test Cases Nhóm Security (`TC_CPN_SEC_01` – `TC_CPN_SEC_11`)

| ID | Mã SEC / Nguy cơ | Tiêu đề Test Case | Các bước & Input | Kết quả kỳ vọng (Expected) |
| :--- | :--- | :--- | :--- | :--- |
| `TC_CPN_SEC_01` | `SEC-02` (Missing Auth) | Gọi `POST /api/admin/coupons` không có header `Authorization` | Bỏ header `Authorization`, gửi body coupon hợp lệ | Status **`401 Unauthorized`**; không tạo coupon. |
| `TC_CPN_SEC_02` | `SEC-02` (Malformed Auth) | Header `Authorization` sai cấu trúc (`InvalidTokenFormat` / `Bearer `) | Header `Authorization: InvalidFormat` | Status **`401`** hoặc **`403`**; từ chối truy cập. |
| `TC_CPN_SEC_03` | `SEC-02` (Tampered JWT) | JWT có chữ ký giả mạo (`role: "admin"` nhưng sai chữ ký) | Header `Authorization: Bearer <tampered_admin_jwt>` | Status **`403`** hoặc **`401`**; từ chối token giả. |
| `TC_CPN_SEC_04` | `SEC-02` (`alg: none` Attack) | JWT sử dụng thuật toán `alg: "none"` không chữ ký với `role: "admin"` | Token unsigned header `{"alg":"none"}` | Status **`401`** hoặc **`403`**; không chấp nhận unsigned JWT. |
| `TC_CPN_SEC_05` | **`SEC-03` & `FR-12` (Privilege Escalation — Seed User)** | User thường (`test@eshop.com`, `role='user'`) gọi `POST /api/admin/coupons` | **B1:** `POST /api/login` bằng `test@eshop.com` / `Test1234!`.<br>**B2:** Gửi `POST /api/admin/coupons` với `code="HACKUSER_{{ts}}"` dùng token đó.<br>**B3:** Admin gọi `GET /api/coupons` | **B2:** Bắt buộc chặn **`403 Forbidden`**.<br>**B3:** Không có mã `HACKUSER_{{ts}}` được tạo ra. |
| `TC_CPN_SEC_06` | **`SEC-03` & `FR-12` (Privilege Escalation — New User)** | Tài khoản mới đăng ký (`role='user'`) gọi `POST /api/admin/coupons` & `DELETE /api/admin/coupons/1` | **B1:** Đăng ký + đăng nhập user mới (`role='user'`).<br>**B2:** Gọi `POST /api/admin/coupons` với `code="HACKNEW_{{ts}}"`.<br>**B3:** Gọi `DELETE /api/admin/coupons/1` | Cả B2 và B3 đều phải bị chặn **`403 Forbidden`**; coupon seed `id=1` (`SAVE10`) vẫn còn nguyên. |
| `TC_CPN_SEC_07` | `SEC-04` (Stored XSS) | Chèn payload XSS `<script>alert('XSS')</script>` vào trường `code` | **B1:** Admin gửi `POST /api/admin/coupons` với `code="<script>alert('XSS')</script>"`.<br>**B2:** Gọi `GET /api/coupons` | Không `500`; từ chối `400` hoặc sanitize an toàn, không trả nguyên raw `<script>` trong danh sách coupons. |
| `TC_CPN_SEC_08` | `SEC-05` (SQL Injection — `code`) | SQL Injection trong `code` (`DROP TABLE coupons`) | **B1:** Admin gửi `code="SQLI'); DROP TABLE coupons; --"`.<br>**B2:** Gọi `GET /api/coupons` | Không `500`, không lộ `SQLITE_ERROR`; bảng `coupons` và các mã seed (`SAVE10`, `BIGBUY`) vẫn nguyên vẹn ở B2. |
| `TC_CPN_SEC_09` | `SEC-05` (SQL Injection — `type` & `expired_at`) | SQL Injection trong `type` và `expired_at` | `type="percent' OR '1'='1"`, `expired_at="2099-12-31' --"` | Từ chối `400` hoặc xử lý an toàn bằng parameterized query; không `500`/SQL syntax error. |
| `TC_CPN_SEC_10` | Mass Assignment (`id`, `is_active`) | Chèn `"id": 1`, `"is_active": 0` vào body khi tạo mới | **B1:** Admin gửi `POST /api/admin/coupons` với `id=1`, `code="MASS_{{ts}}"`, `is_active=0`.<br>**B2:** Gọi `GET /api/coupons` | Không ghi đè coupon seed `id=1` (`SAVE10`); nếu tạo mới thì phải mang `id > 4` (hoặc bị từ chối `400`). |
| `TC_CPN_SEC_11` | Type/Object Injection & Stack Trace | Gửi Object injection `{"$ne": ""}` vào `code` | `{"code":{"$ne":""},"type":"percent","discount_value":10,"min_order_amount":0,"expired_at":"2099-12-31","max_uses_per_user":1}` | Trả `400`, **không** crash `500` và không rò stack trace / đường dẫn file server. |
