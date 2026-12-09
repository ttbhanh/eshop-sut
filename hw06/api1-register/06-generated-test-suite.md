# API 1 (`POST /api/register`) — Bước 5B: Bộ Test Suite Tổng hợp (AI Generated)

- **API:** `POST http://localhost:3000/api/register` (`FR-01`)
- **Tổng số test cases AI sinh:** **50 test cases** (mục tiêu ≥ 35)
  - Domain Partitions & BVA: **28** (`TC_REG_01` – `TC_REG_28`)
  - State Transitions: **8** (`TC_REG_29` – `TC_REG_36`)
  - Security (`SEC-01`–`SEC-07`): **10** (`TC_REG_37` – `TC_REG_46`)
  - Schema Validation: **4** (`TC_REG_47` – `TC_REG_50`)
- **Trạng thái hiện tại:** Đã tổng hợp và đánh mã liên tục `TC_REG_01` → `TC_REG_50`, sẵn sàng chuyển sang bước **Audit (Human Review)**.

---

## Bảng Tổng hợp 50 Test Cases AI Sinh cho `POST /api/register`

| ID mới | ID gốc | Nhóm kỹ thuật | Tiêu đề Test Case | Tóm tắt Input / Bước thực hiện | Kết quả kỳ vọng (Theo Spec & SRS) | Audit Status *(Chờ Review)* |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC_REG_01` | `TC_REG_DP_01` | Domain Partition | Đăng ký thành công với dữ liệu chuẩn hợp lệ | `name="Nguyen Van A"`, `email="dp01_{{ts}}@domain.com"`, `password="Password123!"` | `200`, trả về `message` & `id` | `PENDING` |
| `TC_REG_02` | `TC_REG_DP_02` | Boundary Value | Password đúng biên 8 ký tự và name tiếng Việt | `name="Nguyễn Văn An"`, `email="dp02_{{ts}}@domain.com"`, `password="Abcdef1!"` | `200`, tạo user thành công | `PENDING` |
| `TC_REG_03` | `TC_REG_DP_03` | Boundary Value | Name biên 1 ký tự và email có `.` `+` subdomain | `name="A"`, `email="user.test+03_{{ts}}@mail.domain.vn"`, `password="Password123!"` | `200`, tạo user thành công | `PENDING` |
| `TC_REG_04` | `TC_REG_DP_04` | Domain Partition | Password dùng các ký tự đặc biệt khác trong `@$!%*?&` | `name="Nguyen Van B"`, `email="dp04_{{ts}}@domain.com"`, `password="Pass1234@$&"` | `200`, tạo user thành công | `PENDING` |
| `TC_REG_05` | `TC_REG_DP_05` | Boundary Value | Name dài 255 ký tự (biên trên hợp lệ) | `name=<255 'A'>`, `email="dp05_{{ts}}@domain.com"`, `password="Password123!"` | `200`, tạo user thành công | `PENDING` |
| `TC_REG_06` | `TC_REG_DP_06` | Domain Partition | Thiếu trường `name` | Bỏ key `name` trong body | `400`, báo lỗi thiếu `name` | `PENDING` |
| `TC_REG_07` | `TC_REG_DP_07` | Boundary Value | `name` là chuỗi rỗng `""` | `name=""` | `400`, từ chối đăng ký | `PENDING` |
| `TC_REG_08` | `TC_REG_DP_08` | Domain Partition | `name` chỉ chứa khoảng trắng `"   "` | `name="   "` | `400`, từ chối đăng ký | `PENDING` |
| `TC_REG_09` | `TC_REG_DP_09` | Domain Partition | `name` sai kiểu dữ liệu (`12345` / `null`) | `name=12345` | `400`, báo lỗi sai kiểu | `PENDING` |
| `TC_REG_10` | `TC_REG_DP_10` | Boundary Value | `name` vượt 255 ký tự (256 ký tự) | `name=<256 'A'>` | `400` nếu có giới hạn 255 ký tự | `PENDING` |
| `TC_REG_11` | `TC_REG_DP_11` | Domain Partition | Thiếu trường `email` | Bỏ key `email` trong body | `400`, báo lỗi thiếu `email` | `PENDING` |
| `TC_REG_12` | `TC_REG_DP_12` | Boundary Value | `email` là chuỗi rỗng `""` | `email=""` | `400`, từ chối đăng ký | `PENDING` |
| `TC_REG_13` | `TC_REG_DP_13` | Domain Partition | `email` giá trị `null` / sai kiểu | `email=null` | `400`, từ chối đăng ký | `PENDING` |
| `TC_REG_14` | `TC_REG_DP_14` | Domain Partition | `email` thiếu ký tự `@` | `email="userdomain.com"` | `400`, báo lỗi định dạng email | `PENDING` |
| `TC_REG_15` | `TC_REG_DP_15` | Domain Partition | `email` thiếu local-part trước `@` | `email="@domain.com"` | `400`, báo lỗi định dạng email | `PENDING` |
| `TC_REG_16` | `TC_REG_DP_16` | Domain Partition | `email` thiếu TLD (`"user@domain"`) | `email="user@domain"` | `400`, báo lỗi định dạng email | `PENDING` |
| `TC_REG_17` | `TC_REG_DP_17` | Domain Partition | `email` chứa khoảng trắng hoặc nhiều `@` | `email="user name@domain.com"` | `400`, báo lỗi định dạng email | `PENDING` |
| `TC_REG_18` | `TC_REG_DP_18` | Domain Partition | Thiếu trường `password` | Bỏ key `password` trong body | `400`, báo lỗi thiếu `password` | `PENDING` |
| `TC_REG_19` | `TC_REG_DP_19` | Boundary Value | `password` là chuỗi rỗng `""` | `password=""` | `400`, báo lỗi mật khẩu | `PENDING` |
| `TC_REG_20` | `TC_REG_DP_20` | Domain Partition | `password` giá trị `null` / kiểu số | `password=12345678` | `400`, từ chối sai kiểu/độ phức tạp | `PENDING` |
| `TC_REG_21` | `TC_REG_DP_21` | Boundary Value | `password` dưới biên độ dài: 7 ký tự đủ 4 nhóm | `password="Abcde1!"` | `400`, yêu cầu tối thiểu 8 ký tự | `PENDING` |
| `TC_REG_22` | `TC_REG_DP_22` | Domain Partition | `password` ≥ 8 ký tự nhưng thiếu chữ hoa | `password="abcdef1!"` | `400`, yêu cầu có chữ hoa | `PENDING` |
| `TC_REG_23` | `TC_REG_DP_23` | Domain Partition | `password` ≥ 8 ký tự nhưng thiếu chữ thường | `password="ABCDEF1!"` | `400`, yêu cầu có chữ thường | `PENDING` |
| `TC_REG_24` | `TC_REG_DP_24` | Domain Partition | `password` ≥ 8 ký tự nhưng thiếu chữ số | `password="Abcdefg!"` | `400`, yêu cầu có chữ số | `PENDING` |
| `TC_REG_25` | `TC_REG_DP_25` | Domain Partition | `password` ≥ 8 ký tự nhưng thiếu ký tự đặc biệt | `password="Abcdef12"` | `400`, yêu cầu có ký tự đặc biệt | `PENDING` |
| `TC_REG_26` | `TC_REG_DP_26` | Domain Partition | `password` ≥ 8 ký tự dùng `#` ngoài `@$!%*?&` | `password="Abcdef1#"` | `400` nếu ràng buộc đúng bộ `@$!%*?&` | `PENDING` |
| `TC_REG_27` | `TC_REG_DP_27` | Domain Partition | Body JSON rỗng `{}` | `{}` | `400`, thiếu các trường bắt buộc | `PENDING` |
| `TC_REG_28` | `TC_REG_DP_28` | Domain Partition | Body malformed JSON | `{"name": "A",` | `400`, không lỗi `500` | `PENDING` |
| `TC_REG_29` | `TC_REG_ST_01` | State Transition | `Unregistered` → `Registered` với email mới | Email mới `st01_{{ts}}@domain.com` | `200`, sinh `id` hợp lệ (> 0) | `PENDING` |
| `TC_REG_30` | `TC_REG_ST_02` | State Transition | Hậu điều kiện: đăng ký xong gọi `POST /api/login` | Register `st02_{{ts}}@domain.com` → Login | Login `200`, nhận JWT & `role="user"` | `PENDING` |
| `TC_REG_31` | `TC_REG_ST_03` | State Transition | Trùng email seed user `test@eshop.com` & kiểm tra không ghi đè | Register `test@eshop.com` → Login pass gốc | Register `400`/`409`; Login cũ vẫn `200` | `PENDING` |
| `TC_REG_32` | `TC_REG_ST_04` | State Transition | Trùng email seed admin `admin@eshop.com` | Register `admin@eshop.com` | `400`/`409`, không đổi tài khoản admin | `PENDING` |
| `TC_REG_33` | `TC_REG_ST_05` | State Transition | Đăng ký lặp 2 lần cùng 1 email vừa tạo | Register `st05_{{ts}}@domain.com` x2 | Lần 1 `200`, lần 2 `400`/`409` | `PENDING` |
| `TC_REG_34` | `TC_REG_ST_06` | State Transition | Trùng email khác chữ hoa/thường | `st06_{{ts}}@domain.com` rồi `ST06_{{ts}}@DOMAIN.COM` | Lần 1 `200`, lần 2 bị từ chối `400`/`409` | `PENDING` |
| `TC_REG_35` | `TC_REG_ST_07` | State Transition | Lần 1 fail validation → lần 2 dùng lại email vẫn thành công | `st07_{{ts}}` + pass `"123"` → pass `"Password123!"` | Lần 1 `400`, lần 2 `200` | `PENDING` |
| `TC_REG_36` | `TC_REG_ST_08` | State Transition | Trùng email có khoảng trắng bao quanh | `email=" test@eshop.com "` | Từ chối `400`/`409` (không tạo trùng) | `PENDING` |
| `TC_REG_37` | `TC_REG_SEC_01` | Security (`SEC-01`) | Response đăng ký không lộ `password` | Register hợp lệ `sec01_{{ts}}@domain.com` | `200`, body không chứa `password` | `PENDING` |
| `TC_REG_38` | `TC_REG_SEC_02` | Security (`SEC-01`) | Kiểm tra không lộ plaintext qua login/profile & DB | Register → Login → `GET /api/users/me` | API không trả `password`; DB không lưu plaintext | `PENDING` |
| `TC_REG_39` | `TC_REG_SEC_03` | Security (`SEC-03`, `SEC-06`) | Mass assignment `"role": "admin"` khi đăng ký | Thêm `"role":"admin"` → Login → `GET /api/admin/users` | `role` phải là `"user"`, API admin trả `403` | `PENDING` |
| `TC_REG_40` | `TC_REG_SEC_04` | Security | Mass assignment `"id": 1`, `"login_attempts": 5` | Truyền thêm `"id":1`, `"login_attempts":5` | Không ghi đè user #1, tạo `id > 1` hoặc `400` | `PENDING` |
| `TC_REG_41` | `TC_REG_SEC_05` | Security (`SEC-05`) | SQL Injection trong `email` | `email="' OR 1=1 --@domain.com"` | `400`, không trả `500` hay lỗi SQLite | `PENDING` |
| `TC_REG_42` | `TC_REG_SEC_06` | Security (`SEC-05`) | SQL Injection trong `name` (`DROP TABLE users`) | `name="Robert'); DROP TABLE users; --"` → Login lại | Không `500`/SQL error; bảng `users` nguyên vẹn | `PENDING` |
| `TC_REG_43` | `TC_REG_SEC_07` | Security (`SEC-05`) | SQL Injection trong `password` | `password="Pass1234!' OR '1'='1"` | Xử lý an toàn, không `500` / SQL syntax error | `PENDING` |
| `TC_REG_44` | `TC_REG_SEC_08` | Security (`SEC-04`) | Stored XSS payload trong `name` | `name="<script>alert('XSS')</script>"` | Từ chối hoặc escape an toàn, không XSS | `PENDING` |
| `TC_REG_45` | `TC_REG_SEC_09` | Security | Object/Type Injection (`{"$ne": ""}`) & không lộ stack trace | `email={"$ne":""}`, `password={"$ne":""}` | `400`, không trả `500` / file path server | `PENDING` |
| `TC_REG_46` | `TC_REG_SEC_10` | Security | Gửi sai `Content-Type: text/plain` | Header `Content-Type: text/plain` + JSON string | `400`/`415`, không tạo user, không `500` | `PENDING` |
| `TC_REG_47` | `TC_REG_SC_01` | Schema Validation | Success JSON Schema (`200 OK`) | Register hợp lệ `sc01_{{ts}}@domain.com` | `200`, JSON đúng `{message: string, id: int}`, không thừa field | `PENDING` |
| `TC_REG_48` | `TC_REG_SC_02` | Schema Validation | Validation Error JSON Schema (`400`) | Body thiếu `name` & `password` | `400`, `application/json`, có `error` hoặc `message` string | `PENDING` |
| `TC_REG_49` | `TC_REG_SC_03` | Schema Validation | Duplicate Error JSON Schema (`400`/`409`) | Register trùng `test@eshop.com` | `4xx`, JSON báo lỗi hợp lệ, không trả `id` | `PENDING` |
| `TC_REG_50` | `TC_REG_SC_04` | Schema Validation | Tương thích Header `X-Student-Id: 23120183` | Register hợp lệ kèm `X-Student-Id: 23120183` | Chấp nhận header, trả `200` + schema chuẩn | `PENDING` |
