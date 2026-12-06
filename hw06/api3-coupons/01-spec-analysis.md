# API 3 — Bước 1: Phân tích Đặc tả (Spec Analysis)

- **API được chọn (Pool C):** `POST /api/admin/coupons` (`FR-17`: Quản lý Mã Giảm Giá + `FR-12`: Access Control)
- **MSSV áp dụng cho Header `X-Student-Id`:** `23120183`
- **Nguồn tham chiếu:** `api_specification.md` (Mục 5.1, 5.2, 6.4) và `README.md` (`FR-09`, `FR-12`, `FR-17`, `SEC-01`–`SEC-07`)

---

## 1. Thông tin Endpoint & Request Contract

| Thành phần | Đặc tả |
| :--- | :--- |
| **Method & URL** | `POST http://localhost:3000/api/admin/coupons` |
| **Authentication & RBAC** | **Bắt buộc** (`Authorization: Bearer <token>`) **VÀ** tài khoản phải có **`role = 'admin'`** (`FR-12`, `SEC-02`, `SEC-03`). |
| **Headers bắt buộc** | `Content-Type: application/json`<br>`Authorization: Bearer <admin_token>`<br>`X-Student-Id: 23120183` *(yêu cầu HW06)* |
| **Body Schema (`api_specification.md` 6.4)** | `{"code": "TET2025", "type": "percent", "discount_value": 15, "min_order_amount": 200000, "expired_at": "2025-01-31", "max_uses_per_user": 1}` |
| **Endpoints phối hợp kiểm chứng** | `POST /api/login` (lấy Admin token & User token)<br>`GET /api/coupons` (kiểm tra danh sách mã sau tạo)<br>`DELETE /api/admin/coupons/:id` (kiểm tra vòng đời CRUD & dọn dữ liệu test)<br>`POST /api/apply-coupon` (kiểm tra mã vừa tạo hoạt động đúng công thức `FR-09`) |

---

## 2. Đặc tả Tham số & Ràng buộc Nghiệp vụ (`FR-17`)

| Tham số | Bắt buộc (`FR-17`) | Kiểu dữ liệu | Ràng buộc theo `README.md` (Nguồn chân lý) & `api_specification.md` |
| :--- | :---: | :---: | :--- |
| `code` | Có | `string` | Mã giảm giá **duy nhất** (`unique` trong bảng `coupons`, không trùng với seed `SAVE10`, `BIGBUY`, `VIP100`, `EXPIRED`); không được rỗng/toàn khoảng trắng; không giới hạn độ dài tối đa vì `README.md` không quy định. |
| `type` | Có | `string` (enum) | Chỉ chấp nhận **`"percent"`** hoặc **`"fixed"`** (`FR-17`). |
| `discount_value` | Có | `number` | Phải là số **dương (`> 0`)** (`FR-17`). *(Lưu ý: `README.md` không ghi trần `<= 100` cho `percent`, nhưng nếu `percent > 100` sẽ khiến `final_amount < 0` ở `FR-09` — cần kiểm tra & chốt ở bước Audit).* |
| `expired_at` | Có | `string` (Date/Datetime) | Ngày hết hạn bắt buộc, định dạng ngày hợp lệ (mẫu spec: `"YYYY-MM-DD"`, vd. `"2099-12-31"`). |
| `min_order_amount` | Có | `number` | Giá trị đơn hàng tối thiểu, phải **`>= 0`** (`FR-17`). |
| `max_uses_per_user` | Có | `number` (integer) | Số lượt dùng tối đa mỗi người dùng, phải **`>= 1`** (`FR-17`). |

---

## 3. Đặc tả Response & Schema Kỳ vọng

* `api_specification.md` Mục 6.4 **chỉ mô tả Request Body mẫu** và không ghi rõ HTTP Status Code thành công (`200` vs `201`) hay cấu trúc JSON response.
* Quy ước dựa trên hệ thống EShop & `FR-12`/`FR-17`:
  * **Thành công (Admin token + dữ liệu hợp lệ):** `200 OK` hoặc `201 Created`, JSON object thông báo thành công (và/hoặc `id` mã giảm giá mới), `is_active = 1` khi đọc lại qua `GET /api/coupons`.
  * **Chưa xác thực (`SEC-02`):** `401 Unauthorized` (thiếu/sai header token) hoặc `403 Forbidden` (token sai chữ ký).
  * **Sai phân quyền (`FR-12` / `SEC-03`):** User có `role = 'user'` hợp lệ gọi endpoint → bắt buộc **`403 Forbidden`**.
  * **Lỗi dữ liệu / trùng `code`:** `400 Bad Request` (hoặc `409 Conflict` nếu trùng `code`) kèm JSON thông báo lỗi, không `500`, không HTML stack trace.

---

## 4. Tiền điều kiện & Mô hình Chuyển đổi Trạng thái (State Model)

* **State 1 (`Unauthenticated / Non-Admin`):** Thiếu token hoặc token có `role = 'user'` → Bị chặn (`401`/`403`), không được tạo bản ghi trong bảng `coupons`.
* **State 2 (`Code Unused` → `Coupon Created (Active)`):** Admin gửi `code` chưa tồn tại + 6 trường hợp lệ → Tạo coupon mới (`is_active = 1`), xuất hiện trong `GET /api/coupons`.
* **State 3 (`Code Exists` → `Duplicate Rejected`):** Admin gửi `code` đã tồn tại (seed data `SAVE10` hoặc mã vừa tạo ở State 2) → Từ chối (`400`/`409`), không tạo trùng và không ghi đè thông số mã cũ.
* **State 4 (`Coupon Active` → `Applicable in FR-09` → `Deleted`):** Coupon mới tạo áp dụng được ngay qua `POST /api/apply-coupon` (đủ `min_order_amount`, còn hạn, chưa hết lượt `max_uses_per_user`), và sau khi Admin gọi `DELETE /api/admin/coupons/:id`, mã bị xóa và tạo lại được cùng `code` đó (hoặc bị từ chối khi apply).
* **State 5 (`Failed Creation` → `Code Remains Available`):** Lần 1 Admin gửi `code` mới nhưng lỗi validation (`discount_value: -5`) bị `400` → Lần 2 Admin gửi lại chính `code` đó với thông số hợp lệ phải tạo thành công.

---

## 5. Ràng buộc Bảo mật liên quan (`SEC-01`–`SEC-07` & `FR-12`)

* **`SEC-02` (JWT Validation):** Không token, token rỗng, token sai chữ ký, `alg: "none"` → `401` / `403`.
* **`SEC-03` & `FR-12` (Admin Role Enforcement — Trọng tâm Pool C):** Token hợp lệ nhưng `role = 'user'` (vd. `test@eshop.com` hoặc user mới đăng ký) gọi `POST /api/admin/coupons` → **bắt buộc trả `403 Forbidden`**. Kiểm tra xem backend có chỉ dùng `authenticateToken` mà quên kiểm tra `req.user.role === 'admin'` hay không!
* **`SEC-04` (Stored XSS):** Payload `<script>alert('XSS')</script>` trong `code` không được lưu/trả nguyên vẹn gây thực thi khi hiển thị ở Admin UI.
* **`SEC-05` (SQL Injection):** SQLi trong `code`, `type`, `expired_at` (`' OR 1=1 --`, `DROP TABLE coupons`) phải an toàn nhờ Parameterized Query, không lộ `SQLITE_ERROR` hay crash `500`.
* **Mass Assignment:** Gửi kèm `"id": 1`, `"is_active": 0` trong body → không được ghi đè coupon seed #1 hoặc tạo coupon bị vô hiệu hóa ngầm nếu không đúng spec.

---

## 6. Các điểm chưa rõ / Khoảng trống trong Đặc tả (Ghi chú cho bước Audit)

1. `api_specification.md` Mục 6.4 không ghi rõ Status Code (`200` vs `201`) và cấu trúc JSON Response của `POST /api/admin/coupons`.
2. `FR-17` yêu cầu `discount_value` dương (`> 0`), nhưng **không quy định** `discount_value <= 100` khi `type = "percent"` (nếu > 100% sẽ tạo `discount_amount > total` ở `FR-09`), cũng không quy định kiểu số nguyên vs số thực.
3. Không quy định có từ chối tạo mới coupon có `expired_at` ở quá khứ hay không (lưu ý dữ liệu seed đã có `EXPIRED` với `2020-01-01`).
4. Không quy định độ dài tối đa hoặc chuẩn chữ hoa/thường cho `code` (ví dụ `save10` vs `SAVE10` có xem là trùng không).
