# API 1 (`POST /api/register`) — Bước 3: Chuyển đổi Trạng thái (State Transitions)

- **Endpoint chính:** `POST http://localhost:3000/api/register`
- **Endpoint kiểm chứng hậu điều kiện:** `POST http://localhost:3000/api/login` (`FR-02`)
- **Headers chung:** `Content-Type: application/json`, `X-Student-Id: 23120183`

---

## 1. Mô hình Trạng thái liên quan đến `POST /api/register`

| Trạng thái hiện tại (Pre-state) | Sự kiện / Hành động (Event) | Điều kiện bảo vệ (Guard) | Trạng thái kế tiếp (Post-state) & Hành vi kỳ vọng |
| :--- | :--- | :--- | :--- |
| `Unregistered` (email chưa có trong DB) | `POST /api/register` | `name`, `email`, `password` hợp lệ | `Registered (role='user')`: Tạo bản ghi mới, trả `200` + `id`, không ghi đè bản ghi khác. |
| `Unregistered` | `POST /api/register` | Dữ liệu không hợp lệ (vd. password yếu) | Giữ nguyên `Unregistered`: Từ chối (`400`), **không** lưu bản ghi dở dang vào DB. |
| `Registered` (mới tạo thành công) | `POST /api/login` | Đúng `email` & `password` vừa đăng ký | `Authenticated`: Đăng nhập thành công (`200`), cấp JWT token với `role='user'`. |
| `Registered` (tài khoản seed sẵn hoặc vừa tạo) | `POST /api/register` | Trùng `email` (giống hệt, khác hoa-thường, hoặc có khoảng trắng) | Giữ nguyên `Registered` cũ: Từ chối (`400`/`409`), không tạo bản ghi trùng, không đổi password hay role của tài khoản cũ. |

---

## 2. Danh sách Test Cases Nhóm State Transitions (`TC_REG_ST_01` – `TC_REG_ST_08`)

| ID | Chuyển đổi trạng thái | Tiêu đề Test Case | Các bước & Input (JSON) | Kết quả kỳ vọng (Expected) |
| :--- | :--- | :--- | :--- | :--- |
| `TC_REG_ST_01` | `Unregistered` → `Registered` | Đăng ký email mới chuyển sang trạng thái đã tồn tại | Gửi `POST /api/register` với `{"name":"ST User 01","email":"st01_{{ts}}@domain.com","password":"Password123!"}` | Status `200`; trả về `id` hợp lệ (> 0) và thông báo đăng ký thành công. |
| `TC_REG_ST_02` | `Registered` → `Authenticated` *(Post-condition)* | Đăng ký thành công rồi đăng nhập ngay bằng `/api/login` | **B1:** `POST /api/register` với `st02_{{ts}}@domain.com` / `Password123!`.<br>**B2:** `POST /api/login` với `{"email":"st02_{{ts}}@domain.com","password":"Password123!"}` | **B1:** `200`.<br>**B2:** `200`; trả về JWT `token` và `user` có `email` khớp, `role: "user"`. |
| `TC_REG_ST_03` | `Registered (Seed User)` → `Rejected` | Đăng ký trùng email seed user (`test@eshop.com`) & kiểm tra không ghi đè mật khẩu | **B1:** `POST /api/register` với `{"name":"Fake Test","email":"test@eshop.com","password":"NewPassword99!"}`.<br>**B2:** `POST /api/login` với `test@eshop.com` / mật khẩu gốc `Test1234!` | **B1:** Từ chối (`400`/`409`), báo email đã tồn tại.<br>**B2:** Vẫn đăng nhập thành công (`200`) bằng mật khẩu cũ (tài khoản gốc không bị ghi đè). |
| `TC_REG_ST_04` | `Registered (Seed Admin)` → `Rejected` | Đăng ký trùng email seed admin (`admin@eshop.com`) | Gửi `POST /api/register` với `{"name":"Fake Admin","email":"admin@eshop.com","password":"NewPassword99!"}` | Từ chối (`400`/`409`); không tạo user trùng và không làm thay đổi tài khoản `admin@eshop.com`. |
| `TC_REG_ST_05` | `Unregistered` → `Registered` → `Rejected` | Đăng ký lặp lại 2 lần liên tiếp cùng một email vừa tạo | **B1:** `POST /api/register` với `st05_{{ts}}@domain.com` / `Password123!`.<br>**B2:** Gửi lại y nguyên request với `st05_{{ts}}@domain.com` | **B1:** Status `200`.<br>**B2:** Bị từ chối (`400`/`409`) do email đã tồn tại. |
| `TC_REG_ST_06` | `Registered` → `Rejected` *(Case sensitivity)* | Đăng ký email trùng chỉ khác chữ hoa/thường (`ST06...` vs `st06...` hoặc `TEST@eshop.com`) | **B1:** `POST /api/register` với `st06_{{ts}}@domain.com`.<br>**B2:** `POST /api/register` với `ST06_{{ts}}@DOMAIN.COM` | **B1:** `200`.<br>**B2:** Kỳ vọng bị từ chối (`400`/`409`) vì email không phân biệt hoa-thường theo `FR-01` (kiểm chứng xem backend có xử lý case-insensitive hay không). |
| `TC_REG_ST_07` | `Unregistered` → `Unregistered` → `Registered` | Đăng ký thất bại không làm kẹt email; sửa hợp lệ ở lần sau phải thành công | **B1:** `POST /api/register` với `st07_{{ts}}@domain.com` và `password: "123"` (invalid).<br>**B2:** `POST /api/register` với cùng `st07_{{ts}}@domain.com` và `password: "Password123!"` | **B1:** Status `400`, không lưu email vào DB.<br>**B2:** Status `200`, đăng ký thành công. |
| `TC_REG_ST_08` | `Registered` → `Rejected` *(Whitespace)* | Đăng ký email trùng có khoảng trắng bao quanh (`" test@eshop.com "`) | Gửi `POST /api/register` với `{"name":"Trim Check","email":" test@eshop.com ","password":"Password123!"}` | Kỳ vọng hệ thống trim khoảng trắng và từ chối trùng (`400`/`409`) hoặc báo lỗi định dạng email, không tạo tài khoản trùng thực chất. |
