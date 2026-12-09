# API 1 (`POST /api/register`) — Bước 5A: Kiểm thử Schema Validation

- **Endpoint:** `POST http://localhost:3000/api/register`
- **Headers chung:** `Content-Type: application/json`, `X-Student-Id: 23120183`
- **Tham chiếu Contract:** `api_specification.md` Mục 1.1

---

## 1. JSON Schema Kỳ vọng cho Response Thành công (`200 OK`)

Theo `api_specification.md` (`{"message": "User registered successfully", "id": 1}`):

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["message", "id"],
  "additionalProperties": false,
  "properties": {
    "message": {
      "type": "string",
      "minLength": 1
    },
    "id": {
      "type": "integer",
      "minimum": 1
    }
  }
}
```

### JSON Schema cho Response Lỗi (`4xx`)

```json
{
  "type": "object",
  "anyOf": [
    { "required": ["error"], "properties": { "error": { "type": "string", "minLength": 1 } } },
    { "required": ["message"], "properties": { "message": { "type": "string", "minLength": 1 } } }
  ]
}
```

*(Ghi chú: `api_specification.md` không khóa tên thuộc tính lỗi là `error` hay `message`, nên Schema lỗi chấp nhận một trong hai khóa dạng chuỗi không rỗng để kiểm chứng lại ở bước Audit/Execute).*

---

## 2. Danh sách Test Cases Nhóm Schema Validation (`TC_REG_SC_01` – `TC_REG_SC_04`)

| ID | Mục tiêu Schema | Tiêu đề Test Case | Request Input & Điều kiện | Kết quả kỳ vọng (Expected Schema & Headers) |
| :--- | :--- | :--- | :--- | :--- |
| `TC_REG_SC_01` | Success Contract (`200 OK`) | Kiểm tra cấu trúc JSON Schema đầy đủ khi đăng ký thành công | Gửi `POST /api/register` hợp lệ: `{"name":"Schema User","email":"sc01_{{ts}}@domain.com","password":"Password123!"}` | Status `200`; `Content-Type` chứa `application/json`; body khớp hoàn toàn JSON Schema (`message`: string non-empty, `id`: integer ≥ 1, không chứa thêm field thừa/nhạy cảm). |
| `TC_REG_SC_02` | Validation Error Contract (`400`) | Kiểm tra cấu trúc JSON Schema khi dữ liệu đầu vào không hợp lệ | Gửi `POST /api/register` thiếu trường bắt buộc: `{"email":"sc02@domain.com"}` | Status `400`; `Content-Type` chứa `application/json`; body là JSON object hợp lệ (không trả HTML page hay stack trace), chứa khóa `error` hoặc `message` kiểu `string`. |
| `TC_REG_SC_03` | Conflict Error Contract (`400`/`409`) | Kiểm tra cấu trúc JSON Schema khi đăng ký trùng email đã tồn tại | Gửi `POST /api/register` với `{"name":"Dup Schema","email":"test@eshop.com","password":"Password123!"}` | Status `4xx` (`400`/`409`); `Content-Type: application/json`; body là JSON báo lỗi kiểu `string`, **không** trả về `id` hay thông tin user đang tồn tại. |
| `TC_REG_SC_04` | Custom Header Compatibility (`X-Student-Id`) | Kiểm tra API xử lý đúng header `X-Student-Id: 23120183` và vẫn trả về schema chuẩn | Gửi `POST /api/register` hợp lệ kèm header `X-Student-Id: 23120183` | Server chấp nhận header `X-Student-Id` không báo lỗi `400`/`403`, trả về `200 OK` và JSON Schema chuẩn theo đặc tả. |
