# API 1 (`POST /api/register`) — Giai đoạn 3: Mở rộng Test Suite (Extend)

- **API:** `POST http://localhost:3000/api/register` (`FR-01`)
- **Cơ sở mở rộng:** Phát triển trực tiếp từ phát hiện của sinh viên trong `human-review.md` (`TC_REG_51`–`TC_REG_55`), đồng bộ theo nguyên tắc **nguồn chân lý `README.md`** và bổ sung thêm `TC_REG_56` (State Transition & Security tương tác chéo `FR-01` ↔ `FR-02`).
- **Tổng số test cases mở rộng:** **6 test cases** (`TC_REG_51` → `TC_REG_56`, đạt yêu cầu ≥ 5 test cases/API).

---

## 1. Bảng Tóm tắt 6 Test Cases Tự Mở rộng (`TC_REG_51` – `TC_REG_56`)

| ID | ID gốc | Nhóm kỹ thuật | Tiêu đề Test Case | Tóm tắt Input / Kịch bản | Kết quả kỳ vọng (Theo nguồn chân lý `README.md`) | Phân loại nguyên nhân AI bỏ sót |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC_REG_51` | `TC_REG_EXT_01` | Boundary Value & Security (DoS/Hash) | `password` rất dài (10.000 ký tự, đủ 4 nhóm ký tự) | `password="Aa1!" + "x"*9996` → Register → Login bằng đúng password đó & thử Login bằng password đổi ký tự cuối | **`200 OK`**, không `500`/timeout (`FR-01` không giới hạn max length); login đúng password `200`, login sai ký tự cuối `401`/`400` (không bị cắt 72 byte bcrypt). | *Model limitations* + *Prompt quality* |
| `TC_REG_52` | `TC_REG_EXT_02` | Boundary Value & Robustness | `email` rất dài đúng cú pháp (local-part 65 ký tự / tổng 255 ký tự) | `email="a"*65 + "_{{ts}}@domain.com"` và biến thể tổng 255 ký tự | **`200 OK`**, không `500` vì `README.md` không đặt giới hạn max length cho `email` (ghi chú đối chiếu RFC 5321 64/254 nếu server từ chối `400`). | *Characteristics of the API* + *Prompt quality* |
| `TC_REG_53` | `TC_REG_EXT_03` | Domain Partition (Spec Gap) | Gửi kèm `confirmPassword` không khớp vs. khớp `password` | Biến thể 1: `confirmPassword="Different123!"`; Biến thể 2: `confirmPassword="Password123!"` | Theo `README.md` (`FR-01`): Biến thể 1 phải bị từ chối `400`, Biến thể 2 trả `200` (nếu Backend cho qua biến thể 1 → ghi nhận lệch đặc tả `FR-01`). | *Prompt quality* + *Characteristics of the API* |
| `TC_REG_54` | `TC_REG_EXT_04` | Security (Mass Assignment, `SEC-06`) | Gửi thêm `locked_until` tương lai & `"role": "ADMIN"` (chữ hoa) | Thêm `"locked_until":"2099-01-01T00:00:00Z"`, `"role":"ADMIN"` → Login → `GET /api/admin/users` | Bị từ chối `400` hoặc bỏ qua trường thừa: Login `200` (không bị khóa), `role="user"`, API admin trả `403`. | *Model limitations* + *Characteristics of the API* |
| `TC_REG_55` | `TC_REG_EXT_05` | Domain Partition / Robustness | Body JSON hợp lệ nhưng **không phải JSON Object** | Lần lượt gửi `[]`, `"string"`, `null`, `123` với `Content-Type: application/json` | Cả 4 trường hợp trả **`400`**, JSON lỗi hợp lệ, **không `500`** (`TypeError` khi destructure). | *Model limitations* |
| `TC_REG_56` | `TC_REG_EXT_06` | State Transition & Security (`FR-01` ↔ `FR-02`) | Đăng ký trùng email đang bị khóa 30s ở `FR-02` không được reset khóa | B1: Login sai 3 lần `test@eshop.com` → bị khóa.<br>B2: `POST /api/register` trùng `test@eshop.com`.<br>B3: Login ngay với mật khẩu đúng gốc | B2 bị từ chối `400`/`409`; B3 tài khoản vẫn giữ nguyên trạng thái đang bị khóa 30s (`401`/`403`/`429`), không bị reset `login_attempts` hay `locked_until`. | *Model limitations* + *Characteristics of the API* |

---

## 2. Phân tích Chi tiết: Vì sao AI bỏ sót các Test Case này? (Mục 6.3)

1. **`TC_REG_51` (Password 10.000 ký tự & rủi ro cắt 72 byte của bcrypt):**
   * *Nguyên nhân (`Model limitations` & `Prompt quality`):* AI áp dụng kỹ thuật BVA một cách máy móc theo thông số tường minh (`min = 8` → sinh `7` và `8`), bỏ qua biên trên cực lớn (10.000 ký tự) vì prompt Bước 2 không yêu cầu kiểm thử khả năng chịu tải hay rủi ro cắt chuỗi của thuật toán hash mật khẩu (`bcrypt` 72-byte limit).
2. **`TC_REG_52` (Email dài > 64/254 ký tự):**
   * *Nguyên nhân (`Characteristics of the API` & `Prompt quality`):* Đặc tả `README.md` và `api_specification.md` không đề cập giới hạn độ dài của email, dẫn đến AI chỉ tập trung kiểm tra sai cú pháp (`@`, domain, khoảng trắng) mà không sinh test case cho email đúng cú pháp nhưng vượt độ dài phổ thông.
3. **`TC_REG_53` (Kiểm chứng `confirmPassword`):**
   * *Nguyên nhân (`Prompt quality` & `Characteristics of the API`):* Dù ở Bước 1 AI đã phát hiện độ lệch giữa `README.md` (`FR-01` yêu cầu xác nhận mật khẩu) và `api_specification.md` (chỉ có 3 field), nhưng sang Bước 2 AI lại bám theo JSON mẫu 3 field của `api_specification.md` nên tự động bỏ qua kịch bản gửi kèm `confirmPassword` không khớp.
4. **`TC_REG_54` (Mass Assignment `locked_until` & `"role": "ADMIN"`):**
   * *Nguyên nhân (`Model limitations` & `Characteristics of the API`):* AI thường sinh biến thể tấn công phổ biến nhất (`"role": "admin"`, `"id": 1`), chưa đủ nhạy bén để liên kết cột trạng thái khóa `locked_until` từ ngữ cảnh `FR-02` sang `POST /api/register` cũng như thử biến thể chữ hoa `"ADMIN"` nhằm vượt qua kiểm tra chuỗi phân biệt hoa–thường.
5. **`TC_REG_55` (Body JSON là Array / Primitive / `null`):**
   * *Nguyên nhân (`Model limitations`):* Với payload không hợp lệ, AI thường chỉ nghĩ tới hai cực là object rỗng `{}` và malformed JSON (`{"name":"A",`), bỏ sót lớp trung gian hợp lệ về mặt cú pháp JSON nhưng sai cấu trúc gốc (`[]`, `"string"`, `null`, `123`) — nguyên nhân rất hay gây crash `500` ở Node.js/Express khi destructure `req.body`.
6. **`TC_REG_56` (Tương tác trạng thái khóa `FR-02` khi đăng ký trùng):**
   * *Nguyên nhân (`Model limitations` & `Characteristics of the API`):* AI mô hình hóa máy trạng thái theo góc nhìn cục bộ từng endpoint (`Unregistered ↔ Registered`), không tự suy luận tương tác chéo giữa các API cùng tác động lên bảng `users` (liệu hàm đăng ký trùng có vô tình reset `login_attempts`/`locked_until` của tài khoản đang bị khóa ở `FR-02` hay không).

---

## 3. Chi tiết Test Case Bổ sung mới (`TC_REG_56`)

*(Chi tiết `TC_REG_51`–`TC_REG_55` giữ nguyên theo `human-review.md`, đồng bộ kỳ vọng `TC_REG_51` và `TC_REG_52` theo nguyên tắc không giới hạn độ dài của `README.md`)*

### `TC_REG_56` — Đăng ký trùng email tài khoản đang bị khóa tạm thời (`FR-01` ↔ `FR-02`)
- **Mục tiêu:** Đảm bảo nghiệp vụ `POST /api/register` khi từ chối trùng email không làm reset trạng thái khóa (`login_attempts`, `locked_until`) đang có hiệu lực từ `FR-02`.
- **Tiền điều kiện:** Tạo 1 user test mới (vd. `ext56_{{ts}}@domain.com` / `Password123!`) để không làm ảnh hưởng các test khác dùng `test@eshop.com`.
- **Bước thực hiện:**
  1. Gửi `POST /api/login` sai mật khẩu **3 lần liên tiếp** với `ext56_{{ts}}@domain.com` → xác nhận tài khoản rơi vào trạng thái bị khóa tạm thời 30 giây (`FR-02`).
  2. Gửi `POST /api/register` với `{"name":"Hijack Lock","email":"ext56_{{ts}}@domain.com","password":"NewPassword123!"}`.
  3. Gửi ngay `POST /api/login` với `ext56_{{ts}}@domain.com` và mật khẩu đúng `Password123!`.
- **Kỳ vọng:**
  - Bước 2 bị từ chối (`400`/`409`).
  - Bước 3 vẫn bị từ chối do tài khoản còn trong thời gian khóa 30 giây (và sau khi hết 30 giây, đăng nhập lại bằng `Password123!` vẫn thành công, chứng tỏ mật khẩu gốc không bị ghi đè).

---

## 4. Tổng kết Bộ Test Suite Cuối cùng cho API 1 (`POST /api/register`)

* **AI Generated (Bước 1–5):** 50 test cases (`TC_REG_01` → `TC_REG_50`)
  * Kết quả Audit: `39 VALID` | `1 INVALID` (đã sửa `TC_REG_10`) | `10 INCOMPLETE` (đã chỉnh sửa)
* **Human Extended (Mục 6.3):** 6 test cases (`TC_REG_51` → `TC_REG_56`)
* **Tổng test suite sẵn sàng cho giai đoạn Execute:** **56 test cases** (`TC_REG_01` → `TC_REG_56`)
