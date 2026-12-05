# API 1 — Bước 1: Phân tích Đặc tả (Spec Analysis)

- **API được chọn (Pool A):** `POST /api/register` (`FR-01`: Đăng ký tài khoản)
- **MSSV áp dụng cho Header `X-Student-Id`:** `23120183`
- **Nguồn tham chiếu:** `api_specification.md` (Mục 1.1) và `README.md` (Mục 1, `FR-01`, `SEC-01`–`SEC-07`)

---

## 1. Thông tin Endpoint & Request Contract

| Thành phần | Đặc tả |
| :--- | :--- |
| **Method & URL** | `POST http://localhost:3000/api/register` |
| **Authentication** | Không yêu cầu JWT Token (Public endpoint) |
| **Headers bắt buộc** | `Content-Type: application/json`<br>`X-Student-Id: 23120183` *(yêu cầu HW06)* |
| **Body Schema (JSON)** | `{"name": string, "email": string, "password": string}` |

---

## 2. Đặc tả Tham số & Ràng buộc Nghiệp vụ (`FR-01`)

| Tham số | Bắt buộc | Kiểu dữ liệu | Ràng buộc theo Spec & SRS |
| :--- | :---: | :---: | :--- |
| `name` | Có | `string` | Họ tên người dùng; không được để trống/thiếu (cần kiểm tra thêm khoảng trắng, độ dài, XSS/SQLi). |
| `email` | Có | `string` | Định dạng email hợp lệ (`user@domain.com`); phải là **duy nhất** trong hệ thống (không trùng với tài khoản đã tồn tại, bao gồm seed data `admin@eshop.com`, `test@eshop.com`). |
| `password` | Có | `string` | Mật khẩu mạnh: tối thiểu **8 ký tự**, có ít nhất **1 chữ hoa**, **1 chữ thường**, **1 chữ số**, và **1 ký tự đặc biệt** trong bộ `@`, `$`, `!`, `%`, `*`, `?`, `&`. |

---

## 3. Đặc tả Response & Schema Kỳ vọng

* **Trường hợp thành công (theo `api_specification.md` mục 1.1):**
  * **Status Code:** `200 OK`
  * **JSON Body:**
    ```json
    {
      "message": "User registered successfully",
      "id": 1
    }
    ```
  * **Schema cần kiểm chứng:** Có đủ 2 khóa `message` (`string`) và `id` (`number` / integer > 0), không trả về `password` hoặc thông tin nhạy cảm.
* **Trường hợp lỗi:**
  * Đặc tả `api_specification.md` **chưa quy định rõ** HTTP status code (`400`, `409`, `422`...) và cấu trúc JSON thông báo lỗi (`error` hay `message`). Đây là khoảng trống đặc tả cần ghi nhận để kiểm tra thực tế và đánh giá ở bước Audit.

---

## 4. Tiền điều kiện & Chuyển đổi Trạng thái (State Model)

* **Trạng thái trước 1 (`Unregistered Email`):** Email chưa tồn tại trong bảng `users` → `POST /api/register` hợp lệ tạo mới bản ghi user (mặc định `role = 'user'`), mật khẩu không lưu plaintext (`SEC-01`).
* **Trạng thái trước 2 (`Existing Email`):** Email đã tồn tại (seed data hoặc vừa đăng ký thành công trước đó) → `POST /api/register` phải từ chối, không tạo bản ghi trùng và không ghi đè user cũ.
* **Hậu điều kiện (`Post-condition`):** User mới tạo có thể đăng nhập thành công qua `POST /api/login` (`FR-02`) bằng chính email & mật khẩu đã đăng ký.

---

## 5. Ràng buộc Bảo mật liên quan (`SEC-01`–`SEC-07`)

* **`SEC-01`:** Mật khẩu không được lưu dưới dạng plaintext trong CSDL và không bị lộ trong response.
* **`SEC-04`:** Dữ liệu người dùng nhập (`name`, `email`) chứa payload HTML/JS (`<script>...`) phải được xử lý an toàn (không kích hoạt XSS).
* **`SEC-05`:** Truy vấn CSDL phải dùng Parameterized Query, không nối chuỗi trực tiếp (kiểm tra SQL Injection trên `name`, `email`, `password`).
* **Privilege Escalation / Mass Assignment (tham chiếu `SEC-06` & `FR-12`):** Nếu client cố tình gửi thêm `"role": "admin"` hoặc `"id": 1` trong payload đăng ký, hệ thống không được cấp quyền `admin` hay ghi đè ID.

---

## 6. Các điểm chưa rõ / Khoảng trống trong Đặc tả (Ghi chú cho bước Audit)

1. `FR-01` trong `README.md` yêu cầu trường *Xác nhận mật khẩu*, nhưng `api_specification.md` chỉ liệt kê `name`, `email`, `password` (cần xác nhận confirm password chỉ kiểm tra ở Frontend hay Backend cũng yêu cầu).
2. `api_specification.md` chưa nêu rõ mã HTTP cho từng loại lỗi (thiếu field, sai định dạng email, mật khẩu yếu, email đã tồn tại).
3. Chưa nêu rõ giới hạn độ dài tối đa của `name`/`email`/`password`, xử lý khoảng trắng đầu/cuối (`trim`), và phân biệt hoa–thường cho `email` (`Test@domain.com` vs `test@domain.com`).
4. Chưa quy định hành vi khi payload gửi thừa các thuộc tính nội bộ (`role`, `login_attempts`, `locked_until`).
