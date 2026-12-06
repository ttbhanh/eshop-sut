# API 2 (`POST /api/checkout`) — Bước 2: Phân vùng Tương đương, Giá trị Biên & Test Cases Domain Partitions

- **Endpoint:** `POST http://localhost:3000/api/checkout`
- **Headers chung:** `Content-Type: application/json`, `Authorization: Bearer {{user_token}}`, `X-Student-Id: 23120183`
- **Tiền điều kiện chuẩn cho mọi test case tham số:** User đã đăng nhập (token hợp lệ) và đã thêm vào giỏ hàng qua `POST /api/cart` sản phẩm hợp lệ (`id: 5`, `"Bàn phím cơ Keychron Q1"`, `price: 4000000`, `quantity: 1` → tổng giỏ hàng đúng = `4000000`).
- **Nguyên tắc thiết kế:**
  - Tuân thủ nguồn chân lý `README.md` (`FR-08`) và `api_specification.md` (Mục 4.3).
  - Vì `README.md` không giới hạn độ dài tối đa của `shipping_address`, không tự đặt giả định cắt chuỗi max length.
  - Áp dụng **Single-Fault Assumption** cho từng test case lỗi.

---

## 1. Bảng Phân vùng Tương đương (EP) & Giá trị Biên (BVA)

### 1.1 Tham số `total_amount` (`number`, theo `FR-08` Backend phải tự tính lại từ giỏ hàng)

| Mã phân vùng | Loại | Mô tả phân vùng / Giá trị biên | Giá trị đại diện |
| :--- | :---: | :--- | :--- |
| `VP-T1` | Hợp lệ | Số nguyên dương khớp đúng tổng giỏ hàng (1 sản phẩm) | `4000000` |
| `VP-T2` | Hợp lệ | Số nguyên dương khớp đúng tổng giỏ hàng (nhiều sản phẩm / `quantity > 1`) | `8000000` (`2 × 4000000`) |
| `IP-T1` | Cần kiểm chứng | Thiếu khóa `total_amount` *(đối chiếu `api_specification.md` vs `FR-08` Backend tự tính)* | *(không có key `total_amount`)* |
| `IP-T2` | Không hợp lệ | Biên bằng `0` | `0` |
| `IP-T3` | Không hợp lệ | Ngay dưới biên `0` (`-1`) và số âm lớn (`-500000`) | `-1`, `-500000` |
| `IP-T4` | Không hợp lệ | Số thập phân lẻ (`100.5`) | `100.5` |
| `IP-T5` | Không hợp lệ | Sai kiểu dữ liệu (`"abc"`, `null`, `{}`) | `"abc"` / `null` |
| `IP-T6` | Không hợp lệ | Chuỗi số (`"4000000"`) | `"4000000"` |
| `IP-T7` | Không hợp lệ / Tampering | Giá trị dương nhưng không khớp tổng giỏ hàng (nhỏ hơn hoặc lớn hơn nhiều) | `1` / `99999999` |

### 1.2 Tham số `shipping_address` (`string`, bắt buộc)

| Mã phân vùng | Loại | Mô tả phân vùng / Giá trị biên | Giá trị đại diện |
| :--- | :---: | :--- | :--- |
| `VP-A1` | Hợp lệ | Địa chỉ ASCII chuẩn | `"123 Le Loi, Q1, TP.HCM"` |
| `VP-A2` | Hợp lệ | Địa chỉ tiếng Việt có dấu UTF-8 kèm dấu `,`, `/`, `-` | `"Số 227/12 Nguyễn Văn Cừ, P.4, Q.5, TP.HCM"` |
| `VP-A3` | Hợp lệ | Địa chỉ ngắn (vì `README.md` không quy định min length) | `"Q1"` |
| `VP-A4` | Hợp lệ | Chuỗi dài 300 ký tự (`README.md` không giới hạn độ dài tối đa) | `"A" * 300` |
| `IP-A1` | Không hợp lệ | Thiếu khóa `shipping_address` | *(không có key `shipping_address`)* |
| `IP-A2` | Không hợp lệ | Chuỗi rỗng (độ dài = 0) | `""` |
| `IP-A3` | Không hợp lệ | Chuỗi chỉ gồm khoảng trắng | `"   "` |
| `IP-A4` | Không hợp lệ | Giá trị `null` hoặc sai kiểu (`12345`, `[]`) | `null` / `12345` |

### 1.3 Cấu trúc Payload tổng thể

| Mã phân vùng | Loại | Mô tả | Đại diện |
| :--- | :---: | :--- | :--- |
| `IP-B1` | Không hợp lệ | JSON Object rỗng | `{}` |
| `IP-B2` | Không hợp lệ | Malformed JSON | `{"shipping_address": "123",` |
| `IP-B3` | Không hợp lệ | JSON hợp lệ nhưng không phải Object | `[]` |
| `IP-B4` | Không hợp lệ | JSON giá trị nguyên thủy / `null` | `"hello"` / `123` / `null` |

---

## 2. Danh sách Test Cases Nhóm Domain Partitions & BVA (`TC_CHK_DP_01` – `TC_CHK_DP_21`)

| ID | Mã phân vùng / Biên | Tiêu đề Test Case | Input Body (JSON) | Kết quả kỳ vọng (Expected) |
| :--- | :--- | :--- | :--- | :--- |
| `TC_CHK_DP_01` | `VP-T1`, `VP-A1` | Checkout hợp lệ với 1 sản phẩm trong giỏ và địa chỉ ASCII chuẩn | `{"total_amount":4000000,"shipping_address":"123 Le Loi, Q1, TP.HCM"}` | Status `200` (hoặc `201`); tạo đơn thành công với tổng tiền `4000000`. |
| `TC_CHK_DP_02` | `VP-T2`, `VP-A2` | Checkout hợp lệ với `quantity = 2` và địa chỉ tiếng Việt có dấu UTF-8 | *(Giỏ hàng có `qty=2`, tổng `8000000`)* `{"total_amount":8000000,"shipping_address":"Số 227/12 Nguyễn Văn Cừ, P.4, Q.5, TP.HCM"}` | Status `200`/`201`; đơn hàng lưu đúng tổng `8000000` và địa chỉ UTF-8 nguyên vẹn. |
| `TC_CHK_DP_03` | `VP-T1`, `VP-A3` | Checkout hợp lệ với `shipping_address` ngắn (`"Q1"`) | `{"total_amount":4000000,"shipping_address":"Q1"}` | Status `200`/`201` (vì `README.md` không đặt min length cho địa chỉ). |
| `TC_CHK_DP_04` | `VP-T1`, `VP-A4` | Checkout hợp lệ với `shipping_address` dài 300 ký tự | `{"total_amount":4000000,"shipping_address":"<300 chars>"}` | Status `200`/`201`; lưu đủ địa chỉ 300 ký tự, không `500` (vì `README.md` không giới hạn max length). |
| `TC_CHK_DP_05` | `IP-T1`, `VP-A1` | Thiếu khóa `total_amount` (chỉ gửi `shipping_address`) | `{"shipping_address":"123 Le Loi, Q1, TP.HCM"}` | Theo `FR-08` Backend tự tính lại tổng tiền từ giỏ hàng → phải thành công với `total_amount = 4000000` (hoặc từ chối `400` nếu bắt buộc theo `api_specification.md`; chốt cụ thể ở Audit). |
| `TC_CHK_DP_06` | `IP-T2` | `total_amount = 0` khi giỏ hàng có giá trị `4000000` | `{"total_amount":0,"shipping_address":"123 Le Loi, Q1, TP.HCM"}` | Từ chối `400` **HOẶC** bỏ qua `0` và tự tính lại `total_amount = 4000000` theo `FR-08` (tuyệt đối không lưu đơn hàng `0 ₫`). |
| `TC_CHK_DP_07` | `IP-T3` | `total_amount = -1` (ngay dưới biên 0) | `{"total_amount":-1,"shipping_address":"123 Le Loi, Q1, TP.HCM"}` | Từ chối `400` (hoặc ghi nhận `4000000` từ giỏ hàng; tuyệt đối không lưu `-1`). |
| `TC_CHK_DP_08` | `IP-T3` | `total_amount = -500000` (số âm lớn) | `{"total_amount":-500000,"shipping_address":"123 Le Loi, Q1, TP.HCM"}` | Từ chối `400` (tuyệt đối không lưu tổng âm `-500000`). |
| `TC_CHK_DP_09` | `IP-T4` | `total_amount = 100.5` (số thập phân lẻ) | `{"total_amount":100.5,"shipping_address":"123 Le Loi, Q1, TP.HCM"}` | Từ chối `400` hoặc bỏ qua dùng tổng giỏ hàng `4000000`, không lưu `100.5`. |
| `TC_CHK_DP_10` | `IP-T5` | `total_amount` là chuỗi chữ `"abc"` / `null` | `{"total_amount":"abc","shipping_address":"123 Le Loi, Q1, TP.HCM"}` | Từ chối `400` (hoặc bỏ qua dùng tổng giỏ hàng `4000000`), không `500`, không lưu `"abc"`. |
| `TC_CHK_DP_11` | `IP-T6` | `total_amount` là chuỗi số `"4000000"` | `{"total_amount":"4000000","shipping_address":"123 Le Loi, Q1, TP.HCM"}` | Trả `400` do sai kiểu `number`, hoặc nếu ép kiểu/tự tính thì phải lưu số nguyên `4000000`, không `500`. |
| `TC_CHK_DP_12` | `IP-T7` | `total_amount` không khớp tổng giỏ hàng (`1` vs `4000000`) | `{"total_amount":1,"shipping_address":"123 Le Loi, Q1, TP.HCM"}` | Theo `FR-08`: Từ chối `400` **HOẶC** bỏ qua `1` và lưu đơn với `total_amount = 4000000`; tuyệt đối không lưu `total_amount = 1`. |
| `TC_CHK_DP_13` | `IP-A1` | Thiếu trường `shipping_address` | `{"total_amount":4000000}` | Status `400`; báo lỗi thiếu địa chỉ giao hàng. |
| `TC_CHK_DP_14` | `IP-A2` | `shipping_address` là chuỗi rỗng `""` | `{"total_amount":4000000,"shipping_address":""}` | Status `400`; từ chối địa chỉ rỗng. |
| `TC_CHK_DP_15` | `IP-A3` | `shipping_address` chỉ chứa khoảng trắng `"   "` | `{"total_amount":4000000,"shipping_address":"   "}` | Status `400`; từ chối địa chỉ toàn khoảng trắng. |
| `TC_CHK_DP_16` | `IP-A4` | `shipping_address` có giá trị `null` | `{"total_amount":4000000,"shipping_address":null}` | Status `400`; từ chối giá trị `null`. |
| `TC_CHK_DP_17` | `IP-A4` | `shipping_address` sai kiểu dữ liệu (`12345` / `[]`) | `{"total_amount":4000000,"shipping_address":12345}` | Status `400`; từ chối sai kiểu `string`. |
| `TC_CHK_DP_18` | `IP-B1` | Body là JSON Object rỗng `{}` | `{}` | Status `400`; từ chối do thiếu trường bắt buộc / không `500`. |
| `TC_CHK_DP_19` | `IP-B2` | Body malformed JSON | `{"shipping_address": "123",` | Status `400`; không crash `500`. |
| `TC_CHK_DP_20` | `IP-B3` | Body JSON hợp lệ nhưng là Array `[]` | `[]` | Status `400`; không `500` (`TypeError`). |
| `TC_CHK_DP_21` | `IP-B4` | Body JSON là kiểu nguyên thủy (`"hello"` / `null` / `123`) | `"hello"` (và biến thể `null`, `123`) | Status `400`; không `500`. |
