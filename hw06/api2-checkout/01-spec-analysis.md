# API 2 — Bước 1: Phân tích Đặc tả (Spec Analysis)

- **API được chọn (Pool B):** `POST /api/checkout` (`FR-08`: Thanh toán / Đặt hàng)
- **MSSV áp dụng cho Header `X-Student-Id`:** `23120183`
- **Nguồn tham chiếu:** `api_specification.md` (Mục 4.1–4.5) và `README.md` (`FR-07`, `FR-08`, `FR-10`, `FR-11`, `FR-18`, `SEC-01`–`SEC-07`)

---

## 1. Thông tin Endpoint & Request Contract

| Thành phần | Đặc tả |
| :--- | :--- |
| **Method & URL** | `POST http://localhost:3000/api/checkout` |
| **Authentication** | **Bắt buộc** (`Authorization: Bearer <token>`) — chỉ user đã đăng nhập mới thanh toán được (`FR-08`, `SEC-02`). |
| **Headers bắt buộc** | `Content-Type: application/json`<br>`Authorization: Bearer <token>`<br>`X-Student-Id: 23120183` *(yêu cầu HW06)* |
| **Body Schema (`api_specification.md` 4.3)** | `{"total_amount": 200000, "shipping_address": "123 Le Loi, TP.HCM"}` |
| **Endpoints phối hợp kiểm chứng** | `POST /api/login` (lấy JWT)<br>`POST /api/cart`, `GET /api/cart` (thiết lập & kiểm tra xóa giỏ hàng)<br>`GET /api/orders/my-orders`, `GET /api/orders/:id` (kiểm tra đơn hàng tạo ra) |

---

## 2. Đặc tả Tham số & Ràng buộc Nghiệp vụ (`FR-08`)

| Tham số | Bắt buộc (theo API Spec) | Kiểu dữ liệu | Ràng buộc theo `README.md` (Nguồn chân lý) & `api_specification.md` |
| :--- | :---: | :---: | :--- |
| `total_amount` | Có trong mẫu body | `number` | **Ràng buộc chống giả mạo giá (`FR-08`):** *"Tổng tiền thanh toán được tính tự động từ giỏ hàng... Backend phải tự tính lại tổng tiền; không chấp nhận giá trị `total_amount` do client gửi lên."* |
| `shipping_address` | Có trong mẫu body | `string` | Địa chỉ nhận hàng; không được thiếu/rỗng/toàn khoảng trắng; không giới hạn độ dài tối đa vì `README.md` không quy định. Phải hiển thị an toàn chống XSS (`FR-18`, `SEC-04`). |

---

## 3. Đặc tả Response & Schema Kỳ vọng

* `api_specification.md` mục 4.3 **chỉ mô tả Request Body mẫu** và không ghi chi tiết JSON Response mẫu.
* Dựa trên quy chuẩn chung của hệ thống EShop (`database.js` bảng `orders` & các API mục 1/4):
  * **Trường hợp thành công:** `200 OK` (hoặc `201 Created`) trả về JSON object chứa thông báo thành công / mã đơn hàng (`id` hoặc `orderId` kiểu integer ≥ 1) và không lộ trường nhạy cảm.
  * **Trường hợp chưa xác thực (`SEC-02`):** `401 Unauthorized` (thiếu token) hoặc `403 Forbidden` (token sai/hết hạn).
  * **Trường hợp lỗi dữ liệu / giỏ hàng trống:** `400 Bad Request` kèm JSON báo lỗi hợp lệ (không `500`, không HTML stack trace).

---

## 4. Tiền điều kiện & Mô hình Chuyển đổi Trạng thái (State Model)

* **State 1 (`Unauthenticated`):** Không có JWT hoặc JWT sai → `POST /api/checkout` phải từ chối (`401`/`403`), không tạo đơn hàng.
* **State 2 (`Empty Cart`):** User đã đăng nhập nhưng giỏ hàng rỗng (`GET /api/cart` trống) → Không được tạo đơn hàng có tổng tiền = 0 hay đơn ảo, phải từ chối (`400`).
* **State 3 (`Populated Cart` → `Order Created (pending)` + `Cart Cleared`):** User có sản phẩm trong giỏ → Checkout hợp lệ tạo 1 đơn hàng mới ở trạng thái khởi tạo **`pending`** (`FR-10`), `user_id` lấy từ JWT, `total_amount` khớp tổng thực tế từ giỏ hàng/CSDL, **và giỏ hàng của user phải bị xóa sạch** (`FR-08`: *"Sau thanh toán thành công, giỏ hàng được xóa"*).
* **State 4 (`Post-Checkout Empty Cart` / Double Checkout):** Ngay sau khi checkout thành công, gọi lại `POST /api/checkout` lần thứ 2 (khi chưa thêm hàng mới) → phải bị từ chối (`400`) vì giỏ hàng đã bị xóa ở State 3, tránh tạo đơn trùng lặp.

---

## 5. Ràng buộc Bảo mật liên quan (`SEC-01`–`SEC-07` & `FR-08`)

* **`FR-08` Price / Amount Tampering:** Client gửi `total_amount: 1`, `0`, `-100000`, hoặc thấp hơn tổng giá trị giỏ hàng → Backend không được lưu số tiền giả mạo từ client vào đơn hàng (phải tự tính lại hoặc từ chối).
* **`SEC-02` Authentication:** Thiếu `Authorization` header, sai prefix `Bearer`, token rỗng, token bị chỉnh sửa chữ ký → phải bị chặn `401`/`403`.
* **`SEC-04` Stored XSS (`FR-18`):** `shipping_address` chứa `<script>alert('XSS')</script>` phải được xử lý an toàn, không thực thi trên trang Admin/Order.
* **`SEC-05` SQL Injection:** `shipping_address` và `total_amount` phải dùng Parameterized Query, không gây `500` hoặc lộ `SQLITE_ERROR`.
* **Mass Assignment / IDOR:** Client gửi kèm `"user_id": 1`, `"status": "delivered"`, `"id": 999` → không được tạo đơn dưới danh nghĩa user khác hay bỏ qua state machine `FR-10` nhảy thẳng sang `delivered`.

---

## 6. Các điểm chưa rõ / Khoảng trống trong Đặc tả (Ghi chú cho bước Audit)

1. `api_specification.md` mục 4.3 không ghi rõ Status Code (`200` vs `201`) và cấu trúc JSON Response chi tiết khi checkout thành công.
2. Mâu thuẫn thiết kế giữa `api_specification.md` (mẫu body có gửi `"total_amount": 200000`) và `README.md` (`FR-08`: *"không chấp nhận giá trị `total_amount` do client gửi lên"*): cần kiểm chứng xem khi client gửi `total_amount` sai lệch, backend **từ chối (`400`)** hay **bỏ qua & tự tính lại theo giỏ hàng** (dù theo hướng nào, đơn hàng tạo ra tuyệt đối không được mang giá trị giả mạo).
3. `README.md` (`FR-08`) không quy định độ dài tối đa của `shipping_address` (áp dụng nguyên tắc nguồn chân lý `README.md`: không giới hạn ký tự) và không ghi rõ quy tắc khi `shipping_address` rỗng hoặc lấy từ địa chỉ mặc định trong profile.
4. Cần kiểm tra xem giỏ hàng (`POST /api/cart`) cho phép truyền `price` từ client hay tính theo bảng `products` trong DB — rủi ro tương tác chéo dẫn tới sai lệch giá khi Checkout!
