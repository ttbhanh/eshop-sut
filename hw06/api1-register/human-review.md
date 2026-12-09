## 1. Khoảng trống phát hiện khi Review

| # | Khoảng trống | Nguồn đối chiếu | TC bổ sung |
| :-: | :--- | :--- | :--- |
| 1 | Chưa có TC cho `confirmPassword` dù README `FR-01` yêu cầu | Spec Gap #1 | `TC_REG_53` |
| 2 | Trường nội bộ mới phủ `role`, `id`, `login_attempts`; thiếu `locked_until` và biến thể `ADMIN` | Spec Gap #4 | `TC_REG_54` |
| 3 | Chưa có biên trên của `password` và `email` (chỉ có `name`) | Spec Gap #3 | `TC_REG_51`, `TC_REG_52` |
| 4 | Body JSON hợp lệ nhưng không phải object (`[]`, `null`, `"string"`, `123`) chưa được thử | Robustness | `TC_REG_55` |
| 5 | `TC_REG_10`, `TC_REG_26` có kỳ vọng điều kiện ("nếu có giới hạn...") → chưa xác định được pass/fail | Audit | Chốt ở bước Audit |

---

## 2. Bảng 5 Test Case Bổ sung

| ID mới | ID gốc | Nhóm kỹ thuật | Tiêu đề Test Case | Tóm tắt Input / Bước thực hiện | Kết quả kỳ vọng (Theo Spec & SRS) | Audit Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC_REG_51` | `TC_REG_EXT_01` | Boundary Value | `password` rất dài (10.000 ký tự, đủ 4 nhóm ký tự) | `name="Nguyen Van C"`, `email="ext51_{{ts}}@domain.com"`, `password="Aa1!" + "x"*9996` | `200` hoặc `400` (nếu có giới hạn), **không `500`**, không timeout. Nếu `200`, login lại bằng đúng password đó phải thành công | `PENDING` |
| `TC_REG_52` | `TC_REG_EXT_02` | Boundary Value | `email` vượt chuẩn độ dài (local-part 65 ký tự hoặc tổng > 254 ký tự) | `email="a"*65 + "_{{ts}}@domain.com"`; biến thể tổng 255 ký tự | `400` do vượt chuẩn RFC 5321 (64/254); tối thiểu không `500` | `PENDING` |
| `TC_REG_53` | `TC_REG_EXT_03` | Domain Partition | Body gửi thêm `confirmPassword` không khớp `password` | `password="Password123!"`, `confirmPassword="Different123!"` (kèm biến thể khớp) | Nếu backend kiểm tra: `400` khi không khớp, `200` khi khớp. Nếu không kiểm tra: ghi nhận lệch spec/README (`FR-01`) cho bước Audit | `PENDING` |
| `TC_REG_54` | `TC_REG_EXT_04` | Security (Mass Assignment, `SEC-06`) | Gửi thêm `locked_until` tương lai và `role="ADMIN"` (đổi hoa/thường) | Thêm `"locked_until":"2099-01-01T00:00:00Z"`, `"role":"ADMIN"` → Login ngay → `GET /api/admin/users` | Trường thừa bị bỏ qua: login `200` (không bị khóa), `role="user"`, API admin trả `403` | `PENDING` |
| `TC_REG_55` | `TC_REG_EXT_05` | Domain Partition | Body JSON không phải object | Lần lượt gửi `[]`, `"string"`, `null`, `123` với `Content-Type: application/json` | `400` cho tất cả, JSON lỗi hợp lệ, **không `500`** hay crash server | `PENDING` |

---

## 3. Chi tiết Test Case

### `TC_REG_51` — `password` rất dài
- **Mục tiêu:** Kiểm tra biên trên của `password` (Spec Gap #3).
- **Rủi ro:** DoS do hash chuỗi quá dài; bcrypt chỉ xử lý 72 byte đầu nên có thể khiến hai mật khẩu khác nhau cùng được chấp nhận.
- **Bước thực hiện:**
  1. Gửi `POST /api/register` với `password` 10.000 ký tự (`Aa1!` + 9996 ký tự `x`).
  2. Nếu `200`, gọi `POST /api/login` bằng đúng password đó.
  3. (Tùy chọn) Login bằng password chỉ khác ở các ký tự sau vị trí 72.
- **Kỳ vọng:** Không `500`/timeout; login đúng password thành công; nếu bước 3 cũng thành công thì ghi nhận là lỗi cắt chuỗi khi hash.

### `TC_REG_52` — `email` vượt độ dài
- **Mục tiêu:** Kiểm tra biên trên của `email`.
- **Bước thực hiện:**
  1. Email có local-part 65 ký tự.
  2. Email có tổng độ dài 255 ký tự.
- **Kỳ vọng:** `400` kèm JSON lỗi hợp lệ; nếu hệ thống chấp nhận (`200`) thì ghi nhận lệch chuẩn RFC 5321; không được trả `500`.

### `TC_REG_53` — `confirmPassword`
- **Mục tiêu:** Làm rõ lệch giữa README `FR-01` (có xác nhận mật khẩu) và `api_specification.md` (không có).
- **Bước thực hiện:**
  1. Gửi kèm `confirmPassword` khác `password`.
  2. Gửi kèm `confirmPassword` trùng `password`.
- **Kỳ vọng:** Nếu có kiểm tra Backend: `400` / `200` tương ứng. Nếu không: ghi nhận kiểm tra chỉ ở Frontend để đưa vào báo cáo Audit.

### `TC_REG_54` — Mass Assignment mở rộng
- **Mục tiêu:** Phủ đầy đủ Spec Gap #4 và mở rộng `TC_REG_39`.
- **Bước thực hiện:**
  1. Register kèm `"locked_until":"2099-01-01T00:00:00Z"` và `"role":"ADMIN"`.
  2. Login ngay bằng tài khoản vừa tạo.
  3. Gọi `GET /api/admin/users` với JWT nhận được.
- **Kỳ vọng:** Login `200` (tài khoản không bị khóa), `role="user"`, API admin trả `403`.

### `TC_REG_55` — Body không phải object
- **Mục tiêu:** Phát hiện lỗi destructure `undefined` / `TypeError` khi body hợp lệ về JSON nhưng sai cấu trúc.
- **Bước thực hiện:** Gửi lần lượt `[]`, `"string"`, `null`, `123`.
- **Kỳ vọng:** Cả 4 trường hợp trả `400`, `Content-Type: application/json`, không `500`, server vẫn hoạt động bình thường sau đó.
