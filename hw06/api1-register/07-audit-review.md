# API 1 (`POST /api/register`) — Giai đoạn 2: Audit & Human Review

- **API:** `POST http://localhost:3000/api/register` (`FR-01`)
- **Nguyên tắc Audit (Test Oracle) do sinh viên chốt:**
  1. **`README.md` là nguồn chân lý (Source of Truth)** kết hợp với cấu trúc JSON Request/Response trong `api_specification.md`.
  2. **Không tự bịa thêm ràng buộc mà đặc tả không quy định** (ví dụ: `README.md` không giới hạn độ dài tối đa của `name`, `email`, `password` → assumption là **không giới hạn ký tự**).
  3. Các điểm `README.md` quy định tường minh (như tập ký tự đặc biệt `@$!%*?&`, yêu cầu `confirmPassword` ở `FR-01`, `SEC-01`–`SEC-07`) phải được chốt kỳ vọng dứt khoát, không viết điều kiện mơ hồ.
  4. Mã thành công chuẩn theo `api_specification.md` là **`200 OK`** (không để lỏng `200 hoặc 201`). Mã lỗi dùng chuẩn REST `4xx` (`400` cho lỗi validation/payload, `400`/`409` cho trùng email, `400`/`415` cho sai `Content-Type`) kèm JSON hợp lệ.

---

## 1. Thống kê Kết quả Audit (50 Test Cases AI Sinh)

| Nhãn Audit | Số lượng | Tỷ lệ | Danh sách ID |
| :--- | :---: | :---: | :--- |
| **`VALID`** | **39** | 78% | `TC_REG_06`–`09`, `TC_REG_11`–`25`, `TC_REG_27`–`37`, `TC_REG_39`, `TC_REG_41`–`43`, `TC_REG_45`–`46`, `TC_REG_48`–`50` |
| **`INVALID`** | **1** | 2% | `TC_REG_10` |
| **`INCOMPLETE`** | **10** | 20% | `TC_REG_01`–`05`, `TC_REG_26`, `TC_REG_38`, `TC_REG_40`, `TC_REG_44`, `TC_REG_47` |
| **Tổng cộng** | **50** | **100%** | `TC_REG_01` → `TC_REG_50` |

---

## 2. Chi tiết Chỉnh sửa các Test Case `INVALID` và `INCOMPLETE` (11 Cases)

| ID | Nhãn Audit | Lý do sai / thiếu khi đối chiếu `README.md` & `api_specification.md` | Bản sửa chốt làm Test Oracle cuối cùng |
| :--- | :---: | :--- | :--- |
| `TC_REG_01` | `INCOMPLETE` | Ghi `200 (hoặc 201)` dù `api_specification.md` ghi rõ `200 OK`. | Chốt kỳ vọng HTTP Status **`200 OK`**, body có `message` & `id`. |
| `TC_REG_02` | `INCOMPLETE` | Ghi `200 (hoặc 201)` chưa bám sát status trong spec. | Chốt kỳ vọng HTTP Status **`200 OK`**. |
| `TC_REG_03` | `INCOMPLETE` | Ghi `200 (hoặc 201)` chưa bám sát status trong spec. | Chốt kỳ vọng HTTP Status **`200 OK`** (`name` 1 ký tự hợp lệ vì `FR-01` không giới hạn min length). |
| `TC_REG_04` | `INCOMPLETE` | Ghi `200 (hoặc 201)` chưa bám sát status trong spec. | Chốt kỳ vọng HTTP Status **`200 OK`**. |
| `TC_REG_05` | `INCOMPLETE` | Vừa ghi `200 (hoặc 201)`, vừa gán nhãn *"biên trên hợp lệ 255"* dễ gây hiểu nhầm `name` có giới hạn 255 ký tự. | Chốt kỳ vọng **`200 OK`**, sửa mô tả thành *"chuỗi `name` dài 255 ký tự (hợp lệ vì `FR-01` không giới hạn độ dài tối đa)"*. |
| `TC_REG_10` | **`INVALID`** | AI tự áp đặt giới hạn 255 ký tự của tên sản phẩm (`FR-15`) sang họ tên người dùng (`FR-01`) để kỳ vọng `400`. Theo nguyên tắc nguồn chân lý `README.md`, `name` **không giới hạn ký tự**. | Đổi kỳ vọng thành **`200 OK`** (không bị từ chối vô căn cứ, không cắt chuỗi, không `500`), xác minh `POST /api/login` + `GET /api/users/me` giữ nguyên đủ 256 ký tự `name`. |
| `TC_REG_26` | `INCOMPLETE` | Viết kỳ vọng có điều kiện (*"`400` nếu ràng buộc đúng bộ `@$!%*?&`"*), không dùng được làm assertion dứt khoát. | Bám chặt `README.md` (`FR-01`) chỉ cho phép bộ `(@, $, !, %, *, ?, &)` → chốt dứt khoát kỳ vọng **`400`**. |
| `TC_REG_38` | `INCOMPLETE` | Yêu cầu kiểm chứng cả DB không lưu plaintext (`SEC-01`) nhưng quy trình chỉ gọi API (`register` → `login` → `users/me`) nên không thấy được dữ liệu trong SQLite. | Tách 2 bước verify: **(1) API:** `register`/`login`/`users/me` không trả `password`; **(2) DB Audit:** truy vấn `database.sqlite` kiểm tra cột `password` của user mới không lưu dạng plaintext `"Password123!"`. |
| `TC_REG_40` | `INCOMPLETE` | Gửi thêm `"id": 1`, `"login_attempts": 5` nhưng thiếu bước gọi `/api/login` để chứng minh `login_attempts` không bị gán đè. | Bổ sung bước gọi `POST /api/login` ngay sau khi đăng ký để xác minh đăng nhập vẫn thành công (`200`) và tài khoản không bị khóa/lệch bộ đếm; đồng thời xác nhận `id > 1` (hoặc bị từ chối `400`). |
| `TC_REG_44` | `INCOMPLETE` | `SEC-04` trong `README.md` yêu cầu escape khi hiển thị trên UI, chưa nêu rõ tiêu chí pass/fail cụ thể tại tầng API khi gửi `<script>alert('XSS')</script>`. | Sửa bước kiểm chứng: API không được trả `500`; kiểm tra response `POST /api/register` và `GET /api/users/me` xem API có từ chối/sanitize `<script>` hay lưu nguyên trạng để ghi nhận rủi ro Stored XSS nếu UI render không escape. |
| `TC_REG_47` | `INCOMPLETE` | JSON Schema tự ép `additionalProperties: false` dù `api_specification.md` không cấm trường phụ vô hại, dễ tạo false fail. | Sửa JSON Schema: bắt buộc `message` (`string`, minLength 1) & `id` (`integer`, minimum 1), đồng thời **cấm** các field nhạy cảm (`password`, `reset_token`, `login_attempts`, `locked_until`). |

---

## 3. Bảng Audit Đầy đủ 50 Test Cases (`TC_REG_01` – `TC_REG_50`)

| ID | Nhóm | Tiêu đề Test Case | Audit Status | Lý do đánh giá & Điều chỉnh |
| :--- | :--- | :--- | :---: | :--- |
| `TC_REG_01` | Domain Partition | Đăng ký thành công với dữ liệu chuẩn hợp lệ | `INCOMPLETE` | Sửa `200 (hoặc 201)` → **`200 OK`** đúng `api_specification.md`. |
| `TC_REG_02` | Boundary Value | Password đúng biên 8 ký tự và name tiếng Việt | `INCOMPLETE` | Sửa `200 (hoặc 201)` → **`200 OK`** đúng `api_specification.md`. |
| `TC_REG_03` | Boundary Value | Name 1 ký tự và email có `.` `+` subdomain | `INCOMPLETE` | Sửa `200 (hoặc 201)` → **`200 OK`**; `FR-01` không cấm họ tên 1 ký tự. |
| `TC_REG_04` | Domain Partition | Password dùng các ký tự đặc biệt khác trong `@$!%*?&` | `INCOMPLETE` | Sửa `200 (hoặc 201)` → **`200 OK`**. |
| `TC_REG_05` | Domain Partition | `name` chuỗi dài 255 ký tự | `INCOMPLETE` | Sửa `200 (hoặc 201)` → **`200 OK`**; bỏ nhãn "biên trên hợp lệ" vì `FR-01` không giới hạn max length. |
| `TC_REG_06` | Domain Partition | Thiếu trường `name` | `VALID` | Đúng `FR-01` (Họ Tên bắt buộc) → `400`. |
| `TC_REG_07` | Boundary Value | `name` là chuỗi rỗng `""` | `VALID` | Đúng `FR-01` (Họ Tên bắt buộc) → `400`. |
| `TC_REG_08` | Domain Partition | `name` chỉ chứa khoảng trắng `"   "` | `VALID` | Khoảng trắng không phải Họ Tên hợp lệ → `400`. |
| `TC_REG_09` | Domain Partition | `name` sai kiểu dữ liệu (`12345` / `null`) | `VALID` | Kiểm tra type validation chuẩn → `400`. |
| `TC_REG_10` | Boundary Value | `name` 256 ký tự | **`INVALID`** | **Sai giả định:** `FR-01` không giới hạn độ dài `name`. **Sửa:** Kỳ vọng **`200 OK`**, dữ liệu không bị cắt/lỗi `500`. |
| `TC_REG_11` | Domain Partition | Thiếu trường `email` | `VALID` | Đúng `FR-01` (Email bắt buộc) → `400`. |
| `TC_REG_12` | Boundary Value | `email` là chuỗi rỗng `""` | `VALID` | Đúng `FR-01` → `400`. |
| `TC_REG_13` | Domain Partition | `email` giá trị `null` / sai kiểu | `VALID` | Đúng kiểm tra kiểu dữ liệu → `400`. |
| `TC_REG_14` | Domain Partition | `email` thiếu ký tự `@` | `VALID` | Đúng quy tắc định dạng `user@domain.com` (`FR-01`) → `400`. |
| `TC_REG_15` | Domain Partition | `email` thiếu local-part trước `@` | `VALID` | Đúng quy tắc định dạng `FR-01` → `400`. |
| `TC_REG_16` | Domain Partition | `email` thiếu TLD (`"user@domain"`) | `VALID` | Đúng quy tắc định dạng `user@domain.com` (`FR-01`) → `400`. |
| `TC_REG_17` | Domain Partition | `email` chứa khoảng trắng hoặc nhiều `@` | `VALID` | Đúng quy tắc định dạng `FR-01` → `400`. |
| `TC_REG_18` | Domain Partition | Thiếu trường `password` | `VALID` | Đúng `FR-01` (Mật khẩu bắt buộc) → `400`. |
| `TC_REG_19` | Boundary Value | `password` là chuỗi rỗng `""` | `VALID` | Đúng `FR-01` → `400`. |
| `TC_REG_20` | Domain Partition | `password` giá trị `null` / kiểu số | `VALID` | Đúng kiểm tra kiểu dữ liệu → `400`. |
| `TC_REG_21` | Boundary Value | `password` dưới biên 7 ký tự đủ 4 nhóm | `VALID` | Đúng quy tắc tối thiểu 8 ký tự (`FR-01`) → `400`. |
| `TC_REG_22` | Domain Partition | `password` ≥ 8 ký tự nhưng thiếu chữ hoa | `VALID` | Đúng quy tắc mật khẩu mạnh (`FR-01`) → `400`. |
| `TC_REG_23` | Domain Partition | `password` ≥ 8 ký tự nhưng thiếu chữ thường | `VALID` | Đúng quy tắc mật khẩu mạnh (`FR-01`) → `400`. |
| `TC_REG_24` | Domain Partition | `password` ≥ 8 ký tự nhưng thiếu chữ số | `VALID` | Đúng quy tắc mật khẩu mạnh (`FR-01`) → `400`. |
| `TC_REG_25` | Domain Partition | `password` ≥ 8 ký tự nhưng thiếu ký tự đặc biệt | `VALID` | Đúng quy tắc mật khẩu mạnh (`FR-01`) → `400`. |
| `TC_REG_26` | Domain Partition | `password` ≥ 8 ký tự dùng `#` ngoài `@$!%*?&` | `INCOMPLETE` | Bỏ điều kiện *"nếu ràng buộc..."*; chốt dứt khoát **`400`** vì `README.md` (`FR-01`) liệt kê đúng bộ `(@, $, !, %, *, ?, &)`. |
| `TC_REG_27` | Domain Partition | Body JSON rỗng `{}` | `VALID` | Thiếu tất cả trường bắt buộc → `400`. |
| `TC_REG_28` | Domain Partition | Body malformed JSON | `VALID` | Lỗi parse JSON → `400`, không crash `500`. |
| `TC_REG_29` | State Transition | `Unregistered` → `Registered` với email mới | `VALID` | Đúng trạng thái tạo mới, `200 OK` + `id > 0`. |
| `TC_REG_30` | State Transition | Hậu điều kiện: đăng ký xong gọi `POST /api/login` | `VALID` | Chuỗi verify tính nhất quán `FR-01` → `FR-02` rõ ràng. |
| `TC_REG_31` | State Transition | Trùng email seed user `test@eshop.com` & kiểm tra không ghi đè | `VALID` | Đúng quy tắc duy nhất email (`FR-01`) → `400`/`409`, login cũ vẫn `200`. |
| `TC_REG_32` | State Transition | Trùng email seed admin `admin@eshop.com` | `VALID` | Đúng quy tắc duy nhất email (`FR-01`) → `400`/`409`. |
| `TC_REG_33` | State Transition | Đăng ký lặp 2 lần cùng 1 email vừa tạo | `VALID` | Đúng kiểm tra trùng lặp trạng thái tuần tự → `200` rồi `400`/`409`. |
| `TC_REG_34` | State Transition | Trùng email khác chữ hoa/thường (`ST06...` vs `st06...`) | `VALID` | Phù hợp ngữ nghĩa duy nhất email (`FR-01`) → `400`/`409`. |
| `TC_REG_35` | State Transition | Lần 1 fail validation → lần 2 dùng lại email vẫn thành công | `VALID` | Kiểm tra không ghi dữ liệu rác khi fail → `400` rồi `200`. |
| `TC_REG_36` | State Transition | Trùng email có khoảng trắng bao quanh (`" test@eshop.com "`) | `VALID` | Dù reject format hay trim trùng đều phải trả `400`/`409`, không tạo tài khoản trùng. |
| `TC_REG_37` | Security (`SEC-01`) | Response đăng ký không lộ `password` | `VALID` | Đúng yêu cầu bảo mật mật khẩu (`SEC-01`). |
| `TC_REG_38` | Security (`SEC-01`) | Không lộ plaintext qua login/profile & DB | `INCOMPLETE` | Bổ sung bước truy vấn trực tiếp SQLite (`database.sqlite`) để kiểm chứng plaintext storage cho `SEC-01`. |
| `TC_REG_39` | Security (`SEC-03`, `SEC-06`) | Mass assignment `"role": "admin"` khi đăng ký | `VALID` | Có bước verify bằng login + gọi `GET /api/admin/users` (`403` hoặc bị reject `400` từ đầu). |
| `TC_REG_40` | Security | Mass assignment `"id": 1`, `"login_attempts": 5` | `INCOMPLETE` | Bổ sung bước gọi `POST /api/login` để verify `login_attempts` không bị tác động, ngoài kiểm tra `id > 1`. |
| `TC_REG_41` | Security (`SEC-05`) | SQL Injection trong `email` | `VALID` | Kiểm tra parameterized query (`SEC-05`), không `500`/SQL error. |
| `TC_REG_42` | Security (`SEC-05`) | SQL Injection trong `name` (`DROP TABLE users`) | `VALID` | Có bước verify bảng `users` nguyên vẹn qua `/api/login`. |
| `TC_REG_43` | Security (`SEC-05`) | SQL Injection trong `password` | `VALID` | Kiểm tra parameterized query (`SEC-05`), không `500`/SQL error. |
| `TC_REG_44` | Security (`SEC-04`) | Stored XSS payload trong `name` | `INCOMPLETE` | Làm rõ tiêu chí tại tầng API: không `500`, kiểm tra giá trị trả về ở `/api/users/me` có còn raw `<script>` hay đã sanitize/reject. |
| `TC_REG_45` | Security | Object/Type Injection (`{"$ne": ""}`) | `VALID` | Kiểm tra robustness & không rò stack trace (`400`, không `500`). |
| `TC_REG_46` | Security | Gửi sai `Content-Type: text/plain` | `VALID` | Kiểm tra xử lý header/body sai chuẩn (`400`/`415`, không `500`). |
| `TC_REG_47` | Schema Validation | Success JSON Schema (`200 OK`) | `INCOMPLETE` | Bỏ `additionalProperties: false` tự suy diễn; giữ bắt buộc `message`, `id` và cấm các field nhạy cảm. |
| `TC_REG_48` | Schema Validation | Validation Error JSON Schema (`400`) | `VALID` | Kiểm tra JSON error schema nhất quán, không trả HTML/stack trace. |
| `TC_REG_49` | Schema Validation | Duplicate Error JSON Schema (`400`/`409`) | `VALID` | Kiểm tra error JSON và không trả `id` user cũ. |
| `TC_REG_50` | Schema Validation | Tương thích Header `X-Student-Id: 23120183` | `VALID` | Kiểm tra đúng yêu cầu đặc biệt của bài tập HW06. |

---

## 4. Ghi chú rà soát đối với phần `human-review.md` (áp dụng cùng nguyên tắc nguồn chân lý `README.md`)

Khi đồng bộ `human-review.md` sang bước **Extend** tiếp theo, lưu ý điều chỉnh kỳ vọng của `TC_REG_51` và `TC_REG_52` cho nhất quán với nguyên tắc **"không giới hạn độ dài ký tự khi `README.md` không quy định"**:
* **`TC_REG_51` (`password` 10.000 ký tự):** Chốt kỳ vọng chính là **`200 OK`** (không `500`/timeout) và login lại được bằng đúng password 10.000 ký tự (không bị lỗi cắt 72 byte của bcrypt).
* **`TC_REG_52` (`email` > 254 ký tự, đúng định dạng `local@domain.com`):** Vì `README.md` không giới hạn độ dài `email`, theo nguồn chân lý `README.md` thì hệ thống nên chấp nhận **`200 OK`** (hoặc tối thiểu không crash `500`, nếu trả `400` theo giới hạn RFC thì ghi chú riêng điểm khác biệt).
