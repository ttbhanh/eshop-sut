# API 1 (`POST /api/register`) — Bước 2: Phân vùng Tương đương, Giá trị Biên & Test Cases Domain Partitions

- **Endpoint:** `POST http://localhost:3000/api/register`
- **Headers chung:** `Content-Type: application/json`, `X-Student-Id: 23120183`
- **Nguyên tắc thiết kế:**
  - Tham chiếu trực tiếp từ `api_specification.md` (Mục 1.1) và `README.md` (`FR-01`).
  - Áp dụng **Single-Fault Assumption** cho các test case không hợp lệ (mỗi test case chỉ làm sai đúng 1 tham số / 1 điều kiện biên để cô lập nguyên nhân).
  - Các email hợp lệ dùng hậu tố duy nhất (ví dụ `<unique>` hoặc `{{timestamp}}` khi chạy Newman) để không bị nhiễu bởi trạng thái trùng email.

---

## 1. Bảng Phân vùng Tương đương (EP) & Giá trị Biên (BVA)

### 1.1 Tham số `name` (Bắt buộc, `string`)

| Mã phân vùng | Loại | Mô tả phân vùng / Giá trị biên | Giá trị đại diện |
| :--- | :---: | :--- | :--- |
| `VP-N1` | Hợp lệ | Chuỗi ký tự ASCII thông thường (độ dài > 1) | `"Nguyen Van A"` |
| `VP-N2` | Hợp lệ | Biên dưới độ dài chuỗi hợp lệ (1 ký tự) | `"A"` |
| `VP-N3` | Hợp lệ | Chuỗi tiếng Việt có dấu UTF-8 | `"Nguyễn Văn An"` |
| `VP-N4` | Hợp lệ | Chuỗi dài hợp lệ (biên 255 ký tự) | `"A" * 255` |
| `IP-N1` | Không hợp lệ | Thiếu khóa `name` trong JSON body | *(không có key `name`)* |
| `IP-N2` | Không hợp lệ | Giá trị `null` | `null` |
| `IP-N3` | Không hợp lệ | Sai kiểu dữ liệu (số / boolean / mảng / object) | `12345` |
| `IP-N4` | Không hợp lệ | Biên dưới rỗng (độ dài = 0) | `""` |
| `IP-N5` | Không hợp lệ | Chuỗi chỉ chứa khoảng trắng | `"   "` |
| `IP-N6` | Không hợp lệ | Chuỗi vượt ngưỡng dài giả định (> 255 ký tự) | `"A" * 256` |

### 1.2 Tham số `email` (Bắt buộc, `string`, định dạng `user@domain.com`, duy nhất)

| Mã phân vùng | Loại | Mô tả phân vùng / Giá trị biên | Giá trị đại diện |
| :--- | :---: | :--- | :--- |
| `VP-E1` | Hợp lệ | Email chuẩn `local@domain.tld` | `"user.dp01@domain.com"` |
| `VP-E2` | Hợp lệ | Email có dấu `.`, `+`, `_` và subdomain | `"user.test+01@mail.domain.vn"` |
| `IP-E1` | Không hợp lệ | Thiếu khóa `email` trong JSON body | *(không có key `email`)* |
| `IP-E2` | Không hợp lệ | Giá trị `null` hoặc sai kiểu dữ liệu | `null` / `12345` |
| `IP-E3` | Không hợp lệ | Chuỗi rỗng hoặc chỉ khoảng trắng | `""` |
| `IP-E4` | Không hợp lệ | Thiếu ký tự `@` | `"userdomain.com"` |
| `IP-E5` | Không hợp lệ | Thiếu local-part trước `@` | `"@domain.com"` |
| `IP-E6` | Không hợp lệ | Thiếu domain hoặc thiếu TLD sau `@` | `"user@domain"` / `"user@"` |
| `IP-E7` | Không hợp lệ | Chứa nhiều `@` hoặc khoảng trắng bên trong | `"user name@domain.com"` |

### 1.3 Tham số `password` (Bắt buộc, `string`, ≥ 8 ký tự, ≥ 1 hoa, ≥ 1 thường, ≥ 1 số, ≥ 1 ký tự đặc biệt `@$!%*?&`)

| Mã phân vùng | Loại | Mô tả phân vùng / Giá trị biên | Giá trị đại diện |
| :--- | :---: | :--- | :--- |
| `VP-P1` | Hợp lệ | Đúng biên dưới độ dài **8 ký tự**, đủ 4 nhóm ký tự | `"Abcdef1!"` |
| `VP-P2` | Hợp lệ | Độ dài > 8 ký tự (12+ ký tự), đủ 4 nhóm ký tự | `"Password123!"` |
| `VP-P3` | Hợp lệ | Sử dụng các ký tự đặc biệt khác trong tập `@$!%*?&` | `"Pass1234@$&"` |
| `IP-P1` | Không hợp lệ | Thiếu khóa `password` trong JSON body | *(không có key `password`)* |
| `IP-P2` | Không hợp lệ | Giá trị `null` hoặc sai kiểu dữ liệu | `null` / `12345678` |
| `IP-P3` | Không hợp lệ | Chuỗi rỗng (độ dài = 0) | `""` |
| `IP-P4` | Không hợp lệ | Ngay dưới biên độ dài: **7 ký tự** nhưng đủ 4 nhóm ký tự | `"Abcde1!"` |
| `IP-P5` | Không hợp lệ | Đủ ≥ 8 ký tự nhưng thiếu chữ hoa (`A-Z`) | `"abcdef1!"` |
| `IP-P6` | Không hợp lệ | Đủ ≥ 8 ký tự nhưng thiếu chữ thường (`a-z`) | `"ABCDEF1!"` |
| `IP-P7` | Không hợp lệ | Đủ ≥ 8 ký tự nhưng thiếu chữ số (`0-9`) | `"Abcdefg!"` |
| `IP-P8` | Không hợp lệ | Đủ ≥ 8 ký tự nhưng thiếu ký tự đặc biệt | `"Abcdef12"` |
| `IP-P9` | Không hợp lệ | Đủ ≥ 8 ký tự nhưng dùng ký tự đặc biệt ngoài tập `@$!%*?&` | `"Abcdef1#"` |

### 1.4 Cấu trúc Payload tổng thể

| Mã phân vùng | Loại | Mô tả | Đại diện |
| :--- | :---: | :--- | :--- |
| `IP-B1` | Không hợp lệ | JSON Object rỗng | `{}` |
| `IP-B2` | Không hợp lệ | Raw body không phải JSON hợp lệ (malformed JSON) | `{"name": "A",` |

---

## 2. Danh sách Test Cases Nhóm Domain Partitions & BVA (`TC_REG_DP_01` – `TC_REG_DP_28`)

| ID | Mã phân vùng / Biên | Tiêu đề Test Case | Input Body (JSON) | Kết quả kỳ vọng (Expected) |
| :--- | :--- | :--- | :--- | :--- |
| `TC_REG_DP_01` | `VP-N1`, `VP-E1`, `VP-P2` | Đăng ký thành công với dữ liệu chuẩn hợp lệ | `{"name":"Nguyen Van A","email":"dp01_{{ts}}@domain.com","password":"Password123!"}` | Status `200` (hoặc `201`); trả về `message` thành công và `id` user mới |
| `TC_REG_DP_02` | `VP-N3`, `VP-E1`, `VP-P1` | Đăng ký thành công với `password` đúng biên 8 ký tự và `name` có dấu tiếng Việt | `{"name":"Nguyễn Văn An","email":"dp02_{{ts}}@domain.com","password":"Abcdef1!"}` | Status `200` (hoặc `201`); tạo user thành công |
| `TC_REG_DP_03` | `VP-N2`, `VP-E2`, `VP-P2` | Đăng ký thành công với `name` biên 1 ký tự và `email` có dấu chấm, dấu `+`, subdomain | `{"name":"A","email":"user.test+03_{{ts}}@mail.domain.vn","password":"Password123!"}` | Status `200` (hoặc `201`); tạo user thành công |
| `TC_REG_DP_04` | `VP-N1`, `VP-E1`, `VP-P3` | Đăng ký thành công với các ký tự đặc biệt khác trong tập `@$!%*?&` | `{"name":"Nguyen Van B","email":"dp04_{{ts}}@domain.com","password":"Pass1234@$&"}` | Status `200` (hoặc `201`); tạo user thành công |
| `TC_REG_DP_05` | `VP-N4`, `VP-E1`, `VP-P2` | Đăng ký với `name` dài 255 ký tự (biên trên hợp lệ) | `{"name":"<255 chars 'A'>","email":"dp05_{{ts}}@domain.com","password":"Password123!"}` | Status `200` (hoặc `201`); tạo user thành công |
| `TC_REG_DP_06` | `IP-N1` | Thiếu trường `name` | `{"email":"dp06_{{ts}}@domain.com","password":"Password123!"}` | Status `400`; từ chối đăng ký, báo lỗi thiếu `name` |
| `TC_REG_DP_07` | `IP-N4` | `name` là chuỗi rỗng `""` | `{"name":"","email":"dp07_{{ts}}@domain.com","password":"Password123!"}` | Status `400`; từ chối đăng ký |
| `TC_REG_DP_08` | `IP-N5` | `name` chỉ chứa khoảng trắng `"   "` | `{"name":"   ","email":"dp08_{{ts}}@domain.com","password":"Password123!"}` | Status `400`; từ chối đăng ký |
| `TC_REG_DP_09` | `IP-N2`, `IP-N3` | `name` có giá trị `null` hoặc kiểu số (`12345`) | `{"name":12345,"email":"dp09_{{ts}}@domain.com","password":"Password123!"}` | Status `400`; từ chối do sai kiểu dữ liệu |
| `TC_REG_DP_10` | `IP-N6` | `name` vượt 255 ký tự (256 ký tự) *(cần đối chiếu ở bước Audit vì spec chưa ghi max length)* | `{"name":"<256 chars 'A'>","email":"dp10_{{ts}}@domain.com","password":"Password123!"}` | Status `400` nếu có giới hạn 255 ký tự |
| `TC_REG_DP_11` | `IP-E1` | Thiếu trường `email` | `{"name":"Nguyen Van A","password":"Password123!"}` | Status `400`; từ chối đăng ký, báo lỗi thiếu `email` |
| `TC_REG_DP_12` | `IP-E3` | `email` là chuỗi rỗng `""` | `{"name":"Nguyen Van A","email":"","password":"Password123!"}` | Status `400`; từ chối đăng ký |
| `TC_REG_DP_13` | `IP-E2` | `email` là `null` hoặc sai kiểu (`12345`) | `{"name":"Nguyen Van A","email":null,"password":"Password123!"}` | Status `400`; từ chối đăng ký |
| `TC_REG_DP_14` | `IP-E4` | `email` thiếu ký tự `@` | `{"name":"Nguyen Van A","email":"userdomain.com","password":"Password123!"}` | Status `400`; báo lỗi định dạng email |
| `TC_REG_DP_15` | `IP-E5` | `email` thiếu phần local-part trước `@` | `{"name":"Nguyen Van A","email":"@domain.com","password":"Password123!"}` | Status `400`; báo lỗi định dạng email |
| `TC_REG_DP_16` | `IP-E6` | `email` thiếu TLD (`"user@domain"`) | `{"name":"Nguyen Van A","email":"user@domain","password":"Password123!"}` | Status `400`; báo lỗi định dạng email |
| `TC_REG_DP_17` | `IP-E7` | `email` chứa khoảng trắng hoặc nhiều `@` | `{"name":"Nguyen Van A","email":"user name@domain.com","password":"Password123!"}` | Status `400`; báo lỗi định dạng email |
| `TC_REG_DP_18` | `IP-P1` | Thiếu trường `password` | `{"name":"Nguyen Van A","email":"dp18_{{ts}}@domain.com"}` | Status `400`; từ chối đăng ký, báo lỗi thiếu `password` |
| `TC_REG_DP_19` | `IP-P3` | `password` là chuỗi rỗng `""` | `{"name":"Nguyen Van A","email":"dp19_{{ts}}@domain.com","password":""}` | Status `400`; báo lỗi mật khẩu không hợp lệ |
| `TC_REG_DP_20` | `IP-P2` | `password` là `null` hoặc kiểu số (`12345678`) | `{"name":"Nguyen Van A","email":"dp20_{{ts}}@domain.com","password":12345678}` | Status `400`; từ chối do sai kiểu / thiếu độ phức tạp |
| `TC_REG_DP_21` | `IP-P4` | `password` dưới biên độ dài: **7 ký tự** nhưng đủ 4 nhóm ký tự | `{"name":"Nguyen Van A","email":"dp21_{{ts}}@domain.com","password":"Abcde1!"}` | Status `400`; báo lỗi độ dài tối thiểu 8 ký tự |
| `TC_REG_DP_22` | `IP-P5` | `password` ≥ 8 ký tự nhưng thiếu chữ hoa | `{"name":"Nguyen Van A","email":"dp22_{{ts}}@domain.com","password":"abcdef1!"}` | Status `400`; báo lỗi thiếu chữ hoa |
| `TC_REG_DP_23` | `IP-P6` | `password` ≥ 8 ký tự nhưng thiếu chữ thường | `{"name":"Nguyen Van A","email":"dp23_{{ts}}@domain.com","password":"ABCDEF1!"}` | Status `400`; báo lỗi thiếu chữ thường |
| `TC_REG_DP_24` | `IP-P7` | `password` ≥ 8 ký tự nhưng thiếu chữ số | `{"name":"Nguyen Van A","email":"dp24_{{ts}}@domain.com","password":"Abcdefg!"}` | Status `400`; báo lỗi thiếu chữ số |
| `TC_REG_DP_25` | `IP-P8` | `password` ≥ 8 ký tự nhưng thiếu ký tự đặc biệt | `{"name":"Nguyen Van A","email":"dp25_{{ts}}@domain.com","password":"Abcdef12"}` | Status `400`; báo lỗi thiếu ký tự đặc biệt |
| `TC_REG_DP_26` | `IP-P9` | `password` ≥ 8 ký tự dùng ký tự đặc biệt `#` ngoài tập `@$!%*?&` | `{"name":"Nguyen Van A","email":"dp26_{{ts}}@domain.com","password":"Abcdef1#"}` | Status `400` nếu backend ràng buộc đúng tập `@$!%*?&` trong `FR-01` |
| `TC_REG_DP_27` | `IP-B1` | Body là JSON Object rỗng `{}` | `{}` | Status `400`; từ chối do thiếu các trường bắt buộc |
| `TC_REG_DP_28` | `IP-B2` | Body là chuỗi JSON sai cú pháp (Malformed JSON) | `{"name": "A",` | Status `400`; từ chối parse JSON, không crash server (`500`) |

---

## 3. Ghi chú tự rà soát cho Bước Audit sắp tới
* `api_specification.md` không quy định rõ HTTP status code lỗi (`400` hay `422`), nên tạm kỳ vọng `400` theo chuẩn REST phổ biến và sẽ đối chiếu lại khi chạy thực tế trên SUT.
* `TC_REG_DP_10` (256 ký tự cho `name`) và `TC_REG_DP_26` (ký tự `#` ngoài `@$!%*?&`) là hai điểm ranh giới rất dễ bộc lộ khác biệt giữa SRS và cài đặt thực tế.
