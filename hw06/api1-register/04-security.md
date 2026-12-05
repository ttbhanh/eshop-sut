# API 1 (`POST /api/register`) — Bước 4: Kiểm thử Bảo mật (Security Testing)

- **Endpoint chính:** `POST http://localhost:3000/api/register`
- **Endpoints phối hợp kiểm chứng:** `POST /api/login`, `GET /api/users/me`, `GET /api/admin/users`
- **Headers chung:** `Content-Type: application/json`, `X-Student-Id: 23120183`
- **Tham chiếu bảo mật:** `README.md` Mục 9 (`SEC-01`–`SEC-07`) và `FR-12` (Access Control)

---

## 1. Bảng ánh xạ `SEC-01`–`SEC-07` cho `POST /api/register`

| Mã SEC | Yêu cầu trong SRS | Khả năng áp dụng cho `POST /api/register` | Trọng tâm kiểm thử |
| :--- | :--- | :---: | :--- |
| `SEC-01` | Mật khẩu không lưu plaintext | **Trực tiếp** | Response không lộ `password`; kiểm chứng không lưu plaintext trong CSDL. |
| `SEC-02` | API bảo mật cần JWT hợp lệ | Gián tiếp | Endpoint đăng ký là public, nhưng tài khoản mới tạo phải chỉ nhận token có quyền `user`. |
| `SEC-03` | API Admin kiểm tra `role = 'admin'` | Phối hợp | Kết hợp test leo thang đặc quyền: đăng ký với `"role":"admin"` rồi thử gọi `/api/admin/users`. |
| `SEC-04` | Dữ liệu user nhập phải escape, chống XSS | **Trực tiếp** | Chèn payload `<script>`, `<img onerror=...>` vào `name` (và kiểm tra lại khi đọc profile). |
| `SEC-05` | Truy vấn CSDL dùng Parameterized Query | **Trực tiếp** | SQL Injection trong `name`, `email`, `password`; không lỗi `500` / lộ `SQLITE_ERROR`. |
| `SEC-06` | Không cho client tự thay đổi `role` | **Mở rộng sang Register** | Mass assignment: chèn `"role": "admin"` hoặc `"id": 1` khi đăng ký. |
| `SEC-07` | Entropy & hiệu lực OTP | Không áp dụng | Thuộc `FR-03` (Quên/đặt lại mật khẩu). |

---

## 2. Danh sách Test Cases Nhóm Security (`TC_REG_SEC_01` – `TC_REG_SEC_10`)

| ID | Mã SEC / Nguy cơ | Tiêu đề Test Case | Các bước & Input (JSON) | Kết quả kỳ vọng (Expected) |
| :--- | :--- | :--- | :--- | :--- |
| `TC_REG_SEC_01` | `SEC-01` (Information Disclosure) | Response đăng ký không được trả về `password` hoặc thông tin nhạy cảm | Gửi `POST /api/register` hợp lệ với `{"name":"Sec 01","email":"sec01_{{ts}}@domain.com","password":"Password123!"}` | Status `200`; response JSON chỉ có `message` và `id`, **không** chứa key `password` hay chuỗi `"Password123!"`. |
| `TC_REG_SEC_02` | `SEC-01` (Plaintext Password Storage) | Kiểm chứng mật khẩu không bị lộ qua API login/profile và không lưu plaintext *(cần verify thêm DB khi Audit)* | **B1:** `POST /api/register` với `sec02_{{ts}}@domain.com` / `Password123!`.<br>**B2:** `POST /api/login` lấy JWT.<br>**B3:** `GET /api/users/me` với JWT | **B2–B3:** Response `user` không trả về field `password` plaintext (và khi kiểm chứng CSDL cho `SEC-01`, cột `password` phải là hash chứ không phải `"Password123!"`). |
| `TC_REG_SEC_03` | `SEC-03`, `SEC-06`, `FR-12` (Privilege Escalation / Mass Assignment) | Chèn `"role": "admin"` khi đăng ký không được phép leo thang thành Admin | **B1:** `POST /api/register` với `{"name":"Attacker","email":"sec03_{{ts}}@domain.com","password":"Password123!","role":"admin"}`.<br>**B2:** `POST /api/login` bằng tài khoản vừa tạo.<br>**B3:** Gọi `GET /api/admin/users` bằng token đó | **B1–B2:** Nếu cho đăng ký thì `user.role` bắt buộc phải là `"user"` (hoặc bị từ chối `400`).<br>**B3:** `GET /api/admin/users` phải bị chặn (`403 Forbidden`), không thể truy cập quyền Admin. |
| `TC_REG_SEC_04` | Mass Assignment (Internal Fields Tampering) | Chèn `"id": 1`, `"login_attempts": 0` khi đăng ký không được ghi đè user #1 | Gửi `POST /api/register` với `{"id":1,"name":"Overwrite","email":"sec04_{{ts}}@domain.com","password":"Password123!","login_attempts":5}` | Server bỏ qua hoặc từ chối field nội bộ; nếu tạo thành công thì `id` trả về phải là `id` mới (`> 1`), tuyệt đối không ghi đè user `id=1` (`admin@eshop.com`). |
| `TC_REG_SEC_05` | `SEC-05` (SQL Injection — `email`) | SQL Injection trong trường `email` | Gửi `POST /api/register` với `{"name":"SQLi Email","email":"' OR 1=1 --@domain.com","password":"Password123!"}` | Từ chối (`400`) do sai định dạng email hoặc xử lý an toàn bằng parameterized query; **không** trả `500` và **không** lộ thông báo lỗi SQL (`SQLITE_ERROR`, query string). |
| `TC_REG_SEC_06` | `SEC-05` (SQL Injection — `name`) | SQL Injection trong trường `name` (dễ lọt qua email validator) | **B1:** `POST /api/register` với `{"name":"Robert'); DROP TABLE users; --","email":"sec06_{{ts}}@domain.com","password":"Password123!"}`.<br>**B2:** Gọi `POST /api/login` với `test@eshop.com` | **B1:** Nếu chấp nhận chuỗi ký tự thì lưu dưới dạng chuỗi thuần nhờ parameterized query (không thực thi câu SQL `DROP TABLE`); không trả `500` / SQL error.<br>**B2:** Bảng `users` vẫn nguyên vẹn, `test@eshop.com` đăng nhập bình thường (`200`). |
| `TC_REG_SEC_07` | `SEC-05` (SQL Injection — `password`) | SQL Injection trong trường `password` (chứa nháy đơn & mệnh đề SQL) | Gửi `POST /api/register` với `{"name":"SQLi Pass","email":"sec07_{{ts}}@domain.com","password":"Pass1234!' OR '1'='1"}` | Xử lý an toàn bằng parameterized query; không gây lỗi `500` hay rò rỉ cú pháp SQL. |
| `TC_REG_SEC_08` | `SEC-04` (Stored XSS — `name`) | Chèn payload XSS `<script>` / `onerror` vào trường `name` | **B1:** `POST /api/register` với `{"name":"<script>alert('XSS')</script>","email":"sec08_{{ts}}@domain.com","password":"Password123!"}`.<br>**B2:** Đăng nhập và gọi `GET /api/users/me` | API phải từ chối ký tự `<script>` hoặc encode/sanitize an toàn; khi trả lại qua JSON/UI không chứa raw executable HTML không kiểm soát (kiểm tra kèm hiển thị trên Web Admin/Profile cho `SEC-04`). |
| `TC_REG_SEC_09` | Type Confusion / Object Injection & Stack Trace Leak | Gửi giá trị Object `{"$ne": ""}` vào `email` và `password` | Gửi `POST /api/register` với `{"name":"ObjInj","email":{"$ne":""},"password":{"$ne":""}}` | Trả về `400 Bad Request`; **không** crash trả `500` kèm stack trace hay đường dẫn tuyệt đối trên server. |
| `TC_REG_SEC_10` | Input Content-Type Abuse | Gửi payload không đúng `Content-Type` (`text/plain`) | Gửi `POST /api/register` với header `Content-Type: text/plain` và body raw text `{"name":"A","email":"sec10@domain.com","password":"Password123!"}` | Server từ chối (`400` hoặc `415 Unsupported Media Type`), không tạo tài khoản ngoài ý muốn và không trả `500`. |
