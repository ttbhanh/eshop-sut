# API 3 (`POST /api/admin/coupons`) — Bước 5A: Kiểm thử Schema Validation

- **Endpoint chính:** `POST http://localhost:3000/api/admin/coupons`
- **Endpoint đối chiếu thực thể:** `GET /api/coupons`
- **Headers chung:** `Content-Type: application/json`, `Authorization: Bearer {{admin_token}}`, `X-Student-Id: 23120183`
- **Tham chiếu Contract:** `api_specification.md` Mục 5.2, 6.4 & `backend/database.js` (cấu trúc bảng `coupons`)

---

## 1. JSON Schema Kỳ vọng

### 1.1 Response Thành công (`POST /api/admin/coupons`)

```json
{
  "type": "object",
  "required": ["message"],
  "properties": {
    "message": { "type": "string", "minLength": 1 },
    "id": { "type": "integer", "minimum": 1 },
    "couponId": { "type": "integer", "minimum": 1 }
  }
}
```

### 1.2 Schema Bản ghi Coupon (`GET /api/coupons`)

```json
{
  "type": "object",
  "required": ["id", "code", "type", "discount_value", "min_order_amount", "expired_at", "is_active", "max_uses_per_user"],
  "properties": {
    "id": { "type": "integer", "minimum": 1 },
    "code": { "type": "string", "minLength": 1 },
    "type": { "type": "string", "enum": ["percent", "fixed"] },
    "discount_value": { "type": "number", "exclusiveMinimum": 0 },
    "min_order_amount": { "type": "number", "minimum": 0 },
    "expired_at": { "type": "string", "minLength": 1 },
    "is_active": { "type": "integer", "enum": [0, 1] },
    "max_uses_per_user": { "type": "integer", "minimum": 1 }
  }
}
```

### 1.3 Schema Response Lỗi (`400` / `401` / `403` / `409`)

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

## 2. Danh sách Test Cases Nhóm Schema Validation (`TC_CPN_SC_01` – `TC_CPN_SC_04`)

| ID | Mục tiêu Schema | Tiêu đề Test Case | Request Input & Điều kiện | Kết quả kỳ vọng (Expected Schema & Headers) |
| :--- | :--- | :--- | :--- | :--- |
| `TC_CPN_SC_01` | Create Success Contract | Kiểm tra JSON Schema phản hồi khi tạo coupon thành công | Admin gửi `POST /api/admin/coupons` hợp lệ với `code="SC01_{{ts}}"` | Status `200`/`201`; `Content-Type: application/json`; JSON object có `message` (`string`), nếu có `id`/`couponId` thì là integer ≥ 1, không chứa field nhạy cảm (`password`, `SECRET_KEY`). |
| `TC_CPN_SC_02` | Coupon Entity Schema (`GET /api/coupons`) | Kiểm tra cấu trúc bản ghi coupon trong danh sách trả về | Sau `TC_CPN_SC_01`, gọi `GET /api/coupons` | Trả về mảng JSON; phần tử `SC01_{{ts}}` có đủ 8 thuộc tính (`id`, `code`, `type`, `discount_value`, `min_order_amount`, `expired_at`, `is_active`, `max_uses_per_user`) đúng kiểu dữ liệu. |
| `TC_CPN_SC_03` | Error Response Contract (`400` / `401` / `403`) | Kiểm tra JSON Error Schema cho lỗi thiếu token, sai role và body rỗng `{}` | **A:** Không gửi `Authorization`.<br>**B:** User token gọi API.<br>**C:** Admin gửi `{}` | Status `401` (A), `403` (B), `400` (C); `Content-Type: application/json`; body là JSON object chứa `error` hoặc `message` string (không trả HTML/stack trace). |
| `TC_CPN_SC_04` | Custom Header Compatibility (`X-Student-Id`) | Kiểm tra API chấp nhận đồng thời `Authorization` (Admin) và `X-Student-Id: 23120183` | Admin gửi `POST /api/admin/coupons` hợp lệ kèm đủ 2 header | Server chấp nhận header `X-Student-Id`, tạo coupon thành công và trả schema chuẩn. |
