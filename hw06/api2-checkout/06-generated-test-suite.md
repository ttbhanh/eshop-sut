# API 2 (`POST /api/checkout`) — Bước 5B: Bộ Test Suite Tổng hợp (AI Generated)

- **API:** `POST http://localhost:3000/api/checkout` (`FR-08`)
- **Tổng số test cases AI sinh:** **46 test cases** (mục tiêu ≥ 35)
  - Domain Partitions & BVA: **21** (`TC_CHK_01` – `TC_CHK_21`)
  - State Transitions: **9** (`TC_CHK_22` – `TC_CHK_30`)
  - Security (`SEC-01`–`SEC-07` & `FR-08` Tampering): **12** (`TC_CHK_31` – `TC_CHK_42`)
  - Schema Validation: **4** (`TC_CHK_43` – `TC_CHK_46`)
- **Trạng thái hiện tại:** Đã tổng hợp `TC_CHK_01` → `TC_CHK_46`, sẵn sàng cho bước **Audit (Human Review)**.

---

## Bảng Tổng hợp 46 Test Cases AI Sinh cho `POST /api/checkout`

| ID mới | ID gốc | Nhóm kỹ thuật | Tiêu đề Test Case | Tóm tắt Input / Bước thực hiện | Kết quả kỳ vọng (Theo Spec & SRS) | Audit Status *(Chờ Review)* |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC_CHK_01` | `TC_CHK_DP_01` | Domain Partition | Checkout hợp lệ với 1 SP và địa chỉ ASCII chuẩn | Cart `4000000`; `total_amount=4000000`, `shipping_address="123 Le Loi, Q1, TP.HCM"` | `200`/`201`, tạo đơn thành công | `PENDING` |
| `TC_CHK_02` | `TC_CHK_DP_02` | Domain Partition | Checkout với `qty=2` (`8000000`) & địa chỉ UTF-8 | Cart `qty=2`; `total_amount=8000000`, địa chỉ tiếng Việt có dấu | `200`/`201`, lưu đúng `8000000` & UTF-8 | `PENDING` |
| `TC_CHK_03` | `TC_CHK_DP_03` | Domain Partition | Checkout với `shipping_address` ngắn `"Q1"` | `total_amount=4000000`, `shipping_address="Q1"` | `200`/`201` (vì `FR-08` không đặt min length) | `PENDING` |
| `TC_CHK_04` | `TC_CHK_DP_04` | Domain Partition | `shipping_address` dài 300 ký tự | `shipping_address=<300 chars>` | `200`/`201`, không cắt/không `500` (`README.md` unlimited) | `PENDING` |
| `TC_CHK_05` | `TC_CHK_DP_05` | Domain Partition | Thiếu khóa `total_amount` (chỉ gửi `shipping_address`) | `{"shipping_address":"123 Le Loi, Q1, TP.HCM"}` | Backend tự tính `4000000` (`200`) hoặc `400` nếu bắt buộc | `PENDING` |
| `TC_CHK_06` | `TC_CHK_DP_06` | Boundary Value | `total_amount = 0` khi giỏ có `4000000` | `total_amount=0` | `400` hoặc bỏ qua `0` tự tính `4000000` (cấm lưu `0`) | `PENDING` |
| `TC_CHK_07` | `TC_CHK_DP_07` | Boundary Value | `total_amount = -1` (dưới biên 0) | `total_amount=-1` | `400` (hoặc tự tính `4000000`; cấm lưu `-1`) | `PENDING` |
| `TC_CHK_08` | `TC_CHK_DP_08` | Domain Partition | `total_amount = -500000` (số âm lớn) | `total_amount=-500000` | `400`, cấm lưu số âm | `PENDING` |
| `TC_CHK_09` | `TC_CHK_DP_09` | Domain Partition | `total_amount = 100.5` (số thập phân lẻ) | `total_amount=100.5` | `400` hoặc bỏ qua tự tính `4000000` | `PENDING` |
| `TC_CHK_10` | `TC_CHK_DP_10` | Domain Partition | `total_amount` sai kiểu (`"abc"` / `null`) | `total_amount="abc"` | `400` hoặc bỏ qua tự tính, không `500` | `PENDING` |
| `TC_CHK_11` | `TC_CHK_DP_11` | Domain Partition | `total_amount` là chuỗi số `"4000000"` | `total_amount="4000000"` | `400` hoặc ép kiểu/tự tính `4000000`, không `500` | `PENDING` |
| `TC_CHK_12` | `TC_CHK_DP_12` | Domain Partition | `total_amount` không khớp giỏ (`1` vs `4000000`) | `total_amount=1` | `400` hoặc bỏ qua `1` lưu `4000000`; cấm lưu `1` | `PENDING` |
| `TC_CHK_13` | `TC_CHK_DP_13` | Domain Partition | Thiếu trường `shipping_address` | `{"total_amount":4000000}` | `400`, báo lỗi thiếu địa chỉ | `PENDING` |
| `TC_CHK_14` | `TC_CHK_DP_14` | Boundary Value | `shipping_address` chuỗi rỗng `""` | `shipping_address=""` | `400`, từ chối địa chỉ rỗng | `PENDING` |
| `TC_CHK_15` | `TC_CHK_DP_15` | Domain Partition | `shipping_address` chỉ khoảng trắng `"   "` | `shipping_address="   "` | `400`, từ chối toàn khoảng trắng | `PENDING` |
| `TC_CHK_16` | `TC_CHK_DP_16` | Domain Partition | `shipping_address` là `null` | `shipping_address=null` | `400`, từ chối `null` | `PENDING` |
| `TC_CHK_17` | `TC_CHK_DP_17` | Domain Partition | `shipping_address` sai kiểu (`12345` / `[]`) | `shipping_address=12345` | `400`, từ chối sai kiểu | `PENDING` |
| `TC_CHK_18` | `TC_CHK_DP_18` | Domain Partition | Body JSON rỗng `{}` | `{}` | `400`, không `500` | `PENDING` |
| `TC_CHK_19` | `TC_CHK_DP_19` | Domain Partition | Malformed JSON | `{"shipping_address": "123",` | `400`, không `500` | `PENDING` |
| `TC_CHK_20` | `TC_CHK_DP_20` | Domain Partition | Body JSON là Array `[]` | `[]` | `400`, không `500` | `PENDING` |
| `TC_CHK_21` | `TC_CHK_DP_21` | Domain Partition | Body JSON nguyên thủy (`"hello"` / `null` / `123`) | `"hello"` / `null` / `123` | `400`, không `500` | `PENDING` |
| `TC_CHK_22` | `TC_CHK_ST_01` | State Transition | Checkout khi giỏ hàng trống | User giỏ rỗng gọi `POST /api/checkout` | `400`, không tạo đơn trong `/api/orders/my-orders` | `PENDING` |
| `TC_CHK_23` | `TC_CHK_ST_02` | State Transition | Checkout tạo đơn `pending` & xóa sạch giỏ hàng (`FR-08`) | Cart `4000000` → Checkout → `GET /api/cart` & `my-orders` | Checkout `200`/`201`, giỏ thành `[]`, đơn có `status="pending"` | `PENDING` |
| `TC_CHK_24` | `TC_CHK_ST_03` | State Transition | Double Checkout ngay sau khi giỏ vừa bị xóa | Checkout lần 1 → Checkout lần 2 không thêm SP | Lần 2 bị từ chối `400`, không tạo đơn thứ 2 | `PENDING` |
| `TC_CHK_25` | `TC_CHK_ST_04` | State Transition | Gộp số lượng sản phẩm trùng (`FR-07`) vào tổng Checkout | Thêm SP `id=5` (1 rồi 2) + SP `id=4` (1) → Checkout | Tổng đơn = `18000000` và xóa giỏ hàng | `PENDING` |
| `TC_CHK_26` | `TC_CHK_ST_05` | State Transition | Hủy đơn `pending` → `canceled` (Final state `FR-10`) | Checkout → `PUT /api/orders/:id/cancel` → Admin thử đổi `confirmed` | Hủy `200`, `status="canceled"`, Admin đổi sang `confirmed` bị `400` | `PENDING` |
| `TC_CHK_27` | `TC_CHK_ST_06` | State Transition | Quy tắc hủy đơn `FR-10`: `confirmed` được hủy vs `shipping` bị cấm | Admin chuyển `confirmed` (user hủy OK) vs `shipping` (user hủy fail) | Hủy ở `confirmed` thành công; hủy ở `shipping` bị `400`/`403` | `PENDING` |
| `TC_CHK_28` | `TC_CHK_ST_07` | State Transition | Checkout lỗi (`shipping_address=""`) phải giữ nguyên giỏ | Cart có SP → Checkout lỗi → `GET /api/cart` → Checkout đúng | Checkout lỗi `400`, giỏ vẫn còn SP, lần 2 thành công | `PENDING` |
| `TC_CHK_29` | `TC_CHK_ST_08` | State Transition | Cô lập giỏ hàng giữa User A và User B | A có giỏ, B giỏ trống gọi Checkout | B bị `400`, giỏ của A vẫn nguyên vẹn | `PENDING` |
| `TC_CHK_30` | `TC_CHK_ST_09` | State Transition | Checkout đơn mới sau khi hủy đơn cũ | Đơn 1 canceled → thêm giỏ → Checkout Đơn 2 | Đơn 2 `status="pending"`, Đơn 1 vẫn `"canceled"` | `PENDING` |
| `TC_CHK_31` | `TC_CHK_SEC_01` | Security (`SEC-02`) | Không có header `Authorization` | Bỏ header `Authorization` | `401 Unauthorized` | `PENDING` |
| `TC_CHK_32` | `TC_CHK_SEC_02` | Security (`SEC-02`) | Header `Authorization` sai cấu trúc / `Bearer ` rỗng | `Authorization: Invalid` hoặc `Bearer ` | `401` hoặc `403` | `PENDING` |
| `TC_CHK_33` | `TC_CHK_SEC_03` | Security (`SEC-02`) | JWT giả mạo chữ ký | `Authorization: Bearer <tampered_jwt>` | `403` hoặc `401` | `PENDING` |
| `TC_CHK_34` | `TC_CHK_SEC_04` | Security (`SEC-02`) | JWT với `alg: "none"` không chữ ký | Token header `{"alg":"none"}` | `401` hoặc `403` | `PENDING` |
| `TC_CHK_35` | `TC_CHK_SEC_05` | Security (`FR-08`) | Price Tampering: giảm `total_amount` xuống `1000` | Giỏ `4000000`, gửi `total_amount=1000` → kiểm tra `my-orders` | Từ chối `400` hoặc lưu đúng `4000000`; cấm lưu `1000` | `PENDING` |
| `TC_CHK_36` | `TC_CHK_SEC_06` | Security (`FR-08`) | Cart Price Tampering: thêm SP `id=5` với `price=1` rồi checkout `1` | `/api/cart` với `price=1` → Checkout `total_amount=1` | Dùng giá DB `4000000` hoặc từ chối; cấm tạo đơn `1` | `PENDING` |
| `TC_CHK_37` | `TC_CHK_SEC_07` | Security (IDOR) | Mass Assignment `"user_id": 1` khi checkout | User B gửi kèm `"user_id": 1` | Đơn gắn `user_id` của B (hoặc `400`), không gắn User 1 | `PENDING` |
| `TC_CHK_38` | `TC_CHK_SEC_08` | Security (`FR-10`, `FR-13`) | Mass Assignment `"status": "delivered"` nhảy cóc State Machine | Gửi kèm `"status": "delivered"` | Đơn mới bắt buộc là `"pending"` (hoặc `400`), cấm `"delivered"` | `PENDING` |
| `TC_CHK_39` | `TC_CHK_SEC_09` | Security (IDOR) | User B xem / hủy đơn vừa checkout của User A | B gọi `GET /api/orders/:id` & `PUT /api/orders/:id/cancel` đơn của A | Cả 2 trả `403`/`404`, đơn A không đổi | `PENDING` |
| `TC_CHK_40` | `TC_CHK_SEC_10` | Security (`SEC-04`, `FR-18`) | Stored XSS `<script>alert('XSS')</script>` trong `shipping_address` | Checkout chứa `<script>` → đọc lại `my-orders` / `admin/orders` | Không `500`; từ chối hoặc sanitize, không để lộ raw `<script>` | `PENDING` |
| `TC_CHK_41` | `TC_CHK_SEC_11` | Security (`SEC-05`) | SQL Injection trong `shipping_address` (`DROP TABLE orders`) | `shipping_address="123'); DROP TABLE orders; --"` → `my-orders` | Không `500`/SQL error; bảng `orders` nguyên vẹn | `PENDING` |
| `TC_CHK_42` | `TC_CHK_SEC_12` | Security | Type/Object Injection (`$gt`, `$ne`) & no stack trace | `total_amount={"$gt":0}`, `shipping_address={"$ne":""}` | `400`, không `500`, không lộ stack trace | `PENDING` |
| `TC_CHK_43` | `TC_CHK_SC_01` | Schema Validation | Response Schema `POST /api/checkout` thành công | Checkout hợp lệ | `200`/`201`, JSON object có `message`, `id`/`orderId`, không lộ field nhạy cảm | `PENDING` |
| `TC_CHK_44` | `TC_CHK_SC_02` | Schema Validation | Schema đối tượng đơn hàng trong `GET /api/orders/my-orders` | Gọi `GET /api/orders/my-orders` sau checkout | Khớp schema `id`, `user_id`, `total_amount`, `status="pending"`, `shipping_address`, `created_at` | `PENDING` |
| `TC_CHK_45` | `TC_CHK_SC_03` | Schema Validation | Error Response JSON Schema (`400` / `401`) | Thiếu JWT & body `{}` | `401`/`400`, `application/json`, chứa `error`/`message` string | `PENDING` |
| `TC_CHK_46` | `TC_CHK_SC_04` | Schema Validation | Tương thích đồng thời `Authorization` & `X-Student-Id: 23120183` | Checkout hợp lệ kèm đủ 2 header | Chấp nhận header `X-Student-Id`, trả JSON schema chuẩn | `PENDING` |
