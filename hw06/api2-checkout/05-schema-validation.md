# API 2 (`POST /api/checkout`) — Bước 5A: Kiểm thử Schema Validation

- **Endpoint chính:** `POST http://localhost:3000/api/checkout`
- **Endpoint đối chiếu đơn hàng:** `GET /api/orders/my-orders`, `GET /api/orders/:id`
- **Headers chung:** `Content-Type: application/json`, `Authorization: Bearer {{user_token}}`, `X-Student-Id: 23120183`
- **Tham chiếu Contract:** `api_specification.md` Mục 4.3–4.5 & `backend/database.js` (cấu trúc bảng `orders`)

---

## 1. JSON Schema Kỳ vọng

### 1.1 Response Thành công (`POST /api/checkout`)
*(Lưu ý: `api_specification.md` Mục 4.3 không quy định tên khóa cố định cho response checkout, do đó schema kiểm tra kiểu object có thông báo `message` và mã đơn `id`/`orderId` nếu trả về).*

```json
{
  "type": "object",
  "required": ["message"],
  "properties": {
    "message": { "type": "string", "minLength": 1 },
    "orderId": { "type": "integer", "minimum": 1 },
    "id": { "type": "integer", "minimum": 1 }
  }
}
```

### 1.2 Schema Bản ghi Đơn hàng (`GET /api/orders/:id` / `GET /api/orders/my-orders`)

```json
{
  "type": "object",
  "required": ["id", "user_id", "total_amount", "status", "shipping_address", "created_at"],
  "properties": {
    "id": { "type": "integer", "minimum": 1 },
    "user_id": { "type": "integer", "minimum": 1 },
    "total_amount": { "type": "number", "minimum": 1 },
    "status": { "type": "string", "enum": ["pending", "confirmed", "shipping", "delivered", "canceled"] },
    "shipping_address": { "type": "string", "minLength": 1 },
    "created_at": { "type": "string", "minLength": 1 }
  }
}
```

### 1.3 Schema Response Lỗi (`400` / `401` / `403`)

```json
{
  "type": "object",
  "anyOf": [
    { "required": ["error"], "properties": { "error": { "type": "string", "minLength": 1 } } },
    { "required": ["message"], "properties": { "message": { "type": "string", "minLength": 1 } } }
  ]
}
```

---

## 2. Danh sách Test Cases Nhóm Schema Validation (`TC_CHK_SC_01` – `TC_CHK_SC_04`)

| ID | Mục tiêu Schema | Tiêu đề Test Case | Request Input & Điều kiện | Kết quả kỳ vọng (Expected Schema & Headers) |
| :--- | :--- | :--- | :--- | :--- |
| `TC_CHK_SC_01` | Checkout Success Contract | Kiểm tra JSON Schema phản hồi của `POST /api/checkout` khi hợp lệ | Giỏ có SP `id=5` (`4000000`); gửi `POST /api/checkout` hợp lệ | Status `200`/`201`; `Content-Type: application/json`; body là JSON object chứa `message` (`string`) và `id`/`orderId` (integer ≥ 1), không lộ thông tin nhạy cảm (`password`, `SECRET_KEY`). |
| `TC_CHK_SC_02` | Order Entity Schema (`GET /api/orders/my-orders`) | Kiểm tra cấu trúc bản ghi đơn hàng sau khi checkout | Sau `TC_CHK_SC_01`, gọi `GET /api/orders/my-orders` | Trả về mảng JSON; phần tử mới nhất khớp schema (`id`, `user_id`, `total_amount`, `status: "pending"`, `shipping_address`, `created_at`), không thiếu trường bắt buộc. |
| `TC_CHK_SC_03` | Error Response Contract (`400` / `401`) | Kiểm tra JSON Error Schema khi thiếu token và khi giỏ trống/thiếu địa chỉ | **A:** Không gửi `Authorization` header.<br>**B:** Gửi token hợp lệ nhưng body `{}` | Status `401` (A) và `400` (B); `Content-Type: application/json`; body là JSON object chứa `error` hoặc `message` string (không trả HTML hay stack trace). |
| `TC_CHK_SC_04` | Custom Header Compatibility (`X-Student-Id`) | Kiểm tra API chấp nhận đồng thời `Authorization: Bearer` và `X-Student-Id: 23120183` | Gửi `POST /api/checkout` hợp lệ kèm đủ 2 header | Server không từ chối header `X-Student-Id`, checkout thành công và trả về đúng JSON Schema. |
