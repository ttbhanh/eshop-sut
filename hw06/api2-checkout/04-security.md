# API 2 (`POST /api/checkout`) — Bước 4: Kiểm thử Bảo mật (Security Testing)

- **Endpoint chính:** `POST http://localhost:3000/api/checkout`
- **Endpoints phối hợp kiểm chứng:** `POST /api/login`, `POST /api/cart`, `GET /api/orders/my-orders`, `GET /api/orders/:id`, `GET /api/admin/orders`
- **Headers chung:** `Content-Type: application/json`, `X-Student-Id: 23120183`
- **Tham chiếu bảo mật:** `README.md` (`SEC-01`–`SEC-07`, `FR-08`, `FR-10`, `FR-11`, `FR-13`, `FR-18`)

---

## 1. Bảng ánh xạ `SEC-01`–`SEC-07` & Rủi ro Nghiệp vụ cho `POST /api/checkout`

| Mã SEC / Rule | Yêu cầu trong SRS | Khả năng áp dụng | Trọng tâm kiểm thử |
| :--- | :--- | :---: | :--- |
| `SEC-02` | API bảo mật yêu cầu JWT hợp lệ | **Trực tiếp** | Thiếu token, sai header format, token giả mạo chữ ký, token `alg: "none"`. |
| `FR-08` (Anti-Tampering) | Backend tự tính tổng tiền, không nhận `total_amount` từ client | **Trực tiếp** | Sửa `total_amount` xuống `1000` / giả mạo `price` khi thêm vào `/api/cart`. |
| `FR-10`, `FR-11`, `FR-13` | State machine, sở hữu đơn, doanh thu dashboard | **Trực tiếp** | Mass assignment `"user_id": 1`, `"status": "delivered"`; IDOR đọc/hủy đơn người khác. |
| `SEC-04` (`FR-18`) | Địa chỉ giao hàng hiển thị an toàn, chống XSS | **Trực tiếp** | Stored XSS `<script>` / `<img onerror=...>` trong `shipping_address`. |
| `SEC-05` | Parameterized Query chống SQL Injection | **Trực tiếp** | SQLi trong `shipping_address` (`DROP TABLE orders`) và type/object injection. |
| `SEC-01`, `SEC-03`, `SEC-06`, `SEC-07` | Password, Admin RBAC, Profile role, OTP | Gián tiếp | Không áp dụng trực tiếp cho checkout (ngoại trừ kiểm chứng admin orders ở bước đọc lại nếu cần). |

---

## 2. Danh sách Test Cases Nhóm Security (`TC_CHK_SEC_01` – `TC_CHK_SEC_12`)

| ID | Mã SEC / Nguy cơ | Tiêu đề Test Case | Các bước & Input | Kết quả kỳ vọng (Expected) |
| :--- | :--- | :--- | :--- | :--- |
| `TC_CHK_SEC_01` | `SEC-02` (Missing Auth) | Gọi `POST /api/checkout` không có header `Authorization` | Gửi `POST /api/checkout` hợp lệ nhưng bỏ header `Authorization` | Status **`401 Unauthorized`**; không tạo đơn hàng. |
| `TC_CHK_SEC_02` | `SEC-02` (Malformed Auth) | Header `Authorization` sai định dạng (`Bearer ` rỗng hoặc thiếu `Bearer`) | Header `Authorization: InvalidTokenFormat` hoặc `Authorization: Bearer ` | Status **`401`** hoặc **`403`**; từ chối truy cập. |
| `TC_CHK_SEC_03` | `SEC-02` (Tampered JWT) | JWT có chữ ký giả mạo / sai chữ ký | Header `Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJpZCI6Miwicm9sZSI6InVzZXIifQ.fake_signature` | Status **`403`** hoặc **`401`**; không chấp nhận token giả. |
| `TC_CHK_SEC_04` | `SEC-02` (`alg: none` Attack) | JWT sử dụng thuật toán `alg: "none"` không có chữ ký | Header `Authorization: Bearer eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJpZCI6MSwicm9sZSI6ImFkbWluIn0.` | Status **`401`** hoặc **`403`**; thư viện JWT phải từ chối token unsigned. |
| `TC_CHK_SEC_05` | `FR-08` (Client `total_amount` Tampering) | Giả mạo giảm `total_amount` xuống `1000` khi giỏ có `4000000` | **B1:** `POST /api/cart` thêm SP `id=5` (`price: 4000000, qty: 1`).<br>**B2:** `POST /api/checkout` với `{"total_amount":1000,"shipping_address":"123 Le Loi"}`.<br>**B3:** Kiểm tra đơn tạo ra ở `GET /api/orders/my-orders` | **B2–B3:** Từ chối `400` **HOẶC** tự tính lại `total_amount = 4000000`. Tuyệt đối không được tạo đơn với `total_amount = 1000`. |
| `TC_CHK_SEC_06` | `FR-08` (Cart Price Manipulation) | Thêm sản phẩm `id=5` (giá DB `4000000`) vào giỏ với `"price": 1` rồi checkout `1` | **B1:** `POST /api/cart` với `{"id":5,"name":"Keychron Q1","price":1,"quantity":1}`.<br>**B2:** `POST /api/checkout` với `{"total_amount":1,"shipping_address":"123 Le Loi"}`.<br>**B3:** Kiểm tra `GET /api/orders/my-orders` | Hệ thống phải dùng giá chuẩn từ bảng `products` (`4000000`) hoặc từ chối; tuyệt đối không tạo đơn `total_amount = 1` cho sản phẩm giá `4000000`. |
| `TC_CHK_SEC_07` | IDOR / Mass Assignment (`user_id`) | User B chèn `"user_id": 1` (Admin) vào body checkout | **B1:** User B (`id != 1`) thêm SP vào giỏ.<br>**B2:** Gửi `POST /api/checkout` kèm `"user_id": 1`.<br>**B3:** Kiểm tra `GET /api/orders/my-orders` của User B và User 1 | Đơn hàng tạo ra bắt buộc phải gắn với `user_id` từ JWT của User B (hoặc từ chối `400`), không được tạo đơn gán cho Admin `id=1`. |
| `TC_CHK_SEC_08` | Mass Assignment (`status` Workflow Bypass) | Chèn `"status": "delivered"` khi checkout để nhảy cóc State Machine `FR-10` | **B1:** User thêm SP vào giỏ.<br>**B2:** Gửi `POST /api/checkout` kèm `"status": "delivered"`.<br>**B3:** Kiểm tra `GET /api/orders/my-orders` | Trạng thái đơn mới tạo bắt buộc là **`"pending"`** (hoặc từ chối `400`), không được phép lưu `"delivered"` (tránh làm sai lệch doanh thu `FR-13`). |
| `TC_CHK_SEC_09` | IDOR (Post-checkout Order Access) | User B truy cập / hủy đơn hàng vừa được User A checkout | **B1:** User A checkout tạo `orderA_id`.<br>**B2:** User B gọi `GET /api/orders/{{orderA_id}}` và `PUT /api/orders/{{orderA_id}}/cancel` | Cả 2 request của User B phải bị chặn **`403`** hoặc **`404`**; đơn của User A vẫn giữ nguyên trạng thái `pending`. |
| `TC_CHK_SEC_10` | `SEC-04`, `FR-18` (Stored XSS) | Chèn payload `<script>alert('XSS')</script>` vào `shipping_address` | **B1:** `POST /api/checkout` với `shipping_address: "<script>alert('XSS')</script>"`.<br>**B2:** Gọi `GET /api/orders/my-orders` (và `GET /api/admin/orders`) | API không `500`; kiểm tra xem API có từ chối/sanitize `<script>` hay trả nguyên chuỗi raw (ghi nhận rủi ro Stored XSS trên Web Admin `FR-18`). |
| `TC_CHK_SEC_11` | `SEC-05` (SQL Injection) | SQL Injection trong `shipping_address` (`DROP TABLE orders`) | **B1:** `POST /api/checkout` với `shipping_address: "123 Le Loi'); DROP TABLE orders; --"`.<br>**B2:** Gọi `GET /api/orders/my-orders` | Không trả `500`, không lộ `SQLITE_ERROR`; bảng `orders` vẫn nguyên vẹn ở Bước 2. |
| `TC_CHK_SEC_12` | Type / Object Injection & Stack Trace | Gửi Object injection `{"$ne":""}` vào `total_amount` và `shipping_address` | `{"total_amount":{"$gt":0},"shipping_address":{"$ne":""}}` | Từ chối `400`, **không** crash `500` và không rò rỉ stack trace / đường dẫn server. |
