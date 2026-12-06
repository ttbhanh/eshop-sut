# API 3 (`POST /api/admin/coupons`) — Bước 2: Phân vùng Tương đương, Giá trị Biên & Test Cases Domain Partitions

- **Endpoint:** `POST http://localhost:3000/api/admin/coupons`
- **Headers chung:** `Content-Type: application/json`, `Authorization: Bearer {{admin_token}}`, `X-Student-Id: 23120183`
- **Nguyên tắc thiết kế:**
  - Tham chiếu trực tiếp `README.md` (`FR-17`, `FR-09`) và `api_specification.md` (Mục 6.4).
  - Áp dụng nguyên tắc nguồn chân lý `README.md` (không tự bịa giới hạn độ dài tối đa cho `code`).
  - Áp dụng **Single-Fault Assumption** cho từng test case lỗi; các mã `code` hợp lệ gắn hậu tố `{{ts}}` để không bị trùng giữa các lượt chạy.

---

## 1. Bảng Phân vùng Tương đương (EP) & Giá trị Biên (BVA) cho 6 Tham số

| Tham số | Phân vùng Hợp lệ (VP) & Biên hợp lệ | Phân vùng Không hợp lệ (IP) & Biên lỗi |
| :--- | :--- | :--- |
| **`code`** (`string`, unique) | `VP-C1`: Chuỗi ASCII chuẩn (`"TET2026_{{ts}}"`)<br>`VP-C2`: Chuỗi 1 ký tự (`"K_{{ts}}"`) hoặc dài 100 ký tự | `IP-C1`: Thiếu key `code`<br>`IP-C2`: Rỗng `""`<br>`IP-C3`: Toàn khoảng trắng `"   "`<br>`IP-C4`: `null` / sai kiểu (`12345`) |
| **`type`** (`enum`) | `VP-T1`: `"percent"`<br>`VP-T2`: `"fixed"` | `IP-T1`: Thiếu key `type`<br>`IP-T2`: Ngoài enum (`"percentage"`, `""`)<br>`IP-T3`: Sai hoa-thường (`"PERCENT"`) hoặc `null` |
| **`discount_value`** (`number > 0`) | `VP-D1`: Biên dương nhỏ nhất `1`<br>`VP-D2`: Giá trị chuẩn (`15`, `50000`), `100` (cho `percent`) | `IP-D1`: Thiếu key `discount_value`<br>`IP-D2`: Biên `0` (không dương)<br>`IP-D3`: Số âm (`-10`)<br>`IP-D4`: Sai kiểu (`"abc"`, `null`)<br>`IP-D5`: `percent > 100` (vd. `150` — cần chốt Audit theo `FR-09`) |
| **`min_order_amount`** (`number >= 0`) | `VP-M1`: Đúng biên dưới **`0`**<br>`VP-M2`: Giá trị dương chuẩn (`200000`) | `IP-M1`: Thiếu key `min_order_amount`<br>`IP-M2`: Ngay dưới biên `0` (`-1`)<br>`IP-M3`: Sai kiểu (`"abc"`, `null`) |
| **`expired_at`** (`string` date) | `VP-E1`: Ngày tương lai hợp lệ (`"2099-12-31"`) | `IP-E1`: Thiếu key `expired_at`<br>`IP-E2`: Rỗng `""` / `null`<br>`IP-E3`: Ngày phi lý / sai format (`"2025-13-45"`, `"not-a-date"`) |
| **`max_uses_per_user`** (`number >= 1`) | `VP-U1`: Đúng biên dưới **`1`**<br>`VP-U2`: Giá trị lớn hơn `1` (`5`) | `IP-U1`: Thiếu key `max_uses_per_user`<br>`IP-U2`: Ngay dưới biên `1` (`0`, `-1`)<br>`IP-U3`: Số thập phân (`1.5`) hoặc sai kiểu (`"abc"`, `null`) |
| **Payload tổng thể** | Object JSON có đủ 6 trường hợp lệ | `IP-B1`: `{}`<br>`IP-B2`: Malformed JSON<br>`IP-B3`: Non-object JSON `[]` |

---

## 2. Danh sách Test Cases Nhóm Domain Partitions & BVA (`TC_CPN_DP_01` – `TC_CPN_DP_29`)

*(Payload cơ sở hợp lệ: `{"code":"DP_{{ts}}","type":"percent","discount_value":15,"min_order_amount":200000,"expired_at":"2099-12-31","max_uses_per_user":1}`)*

| ID | Mã phân vùng / Biên | Tiêu đề Test Case | Thay đổi Input so với Payload cơ sở | Kết quả kỳ vọng (Expected) |
| :--- | :--- | :--- | :--- | :--- |
| `TC_CPN_DP_01` | `VP-C1`, `VP-T1`, `VP-D2`, `VP-M2`, `VP-E1`, `VP-U1` | Tạo coupon `percent` hợp lệ với đủ 6 trường | `code="DP01_{{ts}}"`, `type="percent"`, `discount_value=15`, `min_order_amount=200000`, `expired_at="2099-12-31"`, `max_uses_per_user=1` | Status `200`/`201`; tạo thành công trong `GET /api/coupons`. |
| `TC_CPN_DP_02` | `VP-T2`, `VP-D1`, `VP-M1`, `VP-U1` | Tạo coupon `fixed` với các biên dưới hợp lệ (`discount_value=1`, `min_order_amount=0`, `max_uses_per_user=1`) | `code="DP02_{{ts}}"`, `type="fixed"`, `discount_value=1`, `min_order_amount=0`, `max_uses_per_user=1` | Status `200`/`201`; tạo thành công (vì `min_order_amount >= 0` & `discount_value > 0`). |
| `TC_CPN_DP_03` | `VP-T1`, `VP-D2`, `VP-U2` | Tạo coupon `percent` 100% và `max_uses_per_user=5` | `code="DP03_{{ts}}"`, `type="percent"`, `discount_value=100`, `max_uses_per_user=5` | Status `200`/`201`; tạo thành công. |
| `TC_CPN_DP_04` | `VP-C2` | Tạo coupon với `code` dài 100 ký tự | `code="C" * 90 + "_{{ts}}"` | Status `200`/`201` (`README.md` không giới hạn độ dài `code`). |
| `TC_CPN_DP_05` | `VP-C2` | Tạo coupon với `code` ngắn (biên 1–2 ký tự, vd. `"Z9"`) | `code="Z9"` *(kèm xóa sau test)* | Status `200`/`201`; tạo thành công. |
| `TC_CPN_DP_06` | `IP-C1` | Thiếu trường `code` | Bỏ key `code` | Status `400`; báo lỗi thiếu `code`. |
| `TC_CPN_DP_07` | `IP-C2` | `code` là chuỗi rỗng `""` | `code=""` | Status `400`; từ chối `code` rỗng. |
| `TC_CPN_DP_08` | `IP-C3` | `code` chỉ chứa khoảng trắng `"   "` | `code="   "` | Status `400`; từ chối `code` toàn khoảng trắng. |
| `TC_CPN_DP_09` | `IP-C4` | `code` là `null` / sai kiểu (`12345`) | `code=null` (hoặc `12345`) | Status `400`; từ chối sai kiểu `string`. |
| `TC_CPN_DP_10` | `IP-T1` | Thiếu trường `type` | Bỏ key `type` | Status `400`; báo lỗi thiếu `type` (`FR-17` bắt buộc). |
| `TC_CPN_DP_11` | `IP-T2` | `type` ngoài tập enum (`"percentage"`) | `type="percentage"` | Status `400`; chỉ chấp nhận `"percent"` hoặc `"fixed"`. |
| `TC_CPN_DP_12` | `IP-T3` | `type` sai hoa-thường (`"PERCENT"`) hoặc `null` | `type="PERCENT"` | Status `400`; từ chối giá trị sai enum. |
| `TC_CPN_DP_13` | `IP-D1` | Thiếu trường `discount_value` | Bỏ key `discount_value` | Status `400`; báo lỗi thiếu `discount_value`. |
| `TC_CPN_DP_14` | `IP-D2` | `discount_value = 0` (biên không dương) | `discount_value=0` | Status `400`; `FR-17` yêu cầu `discount_value` dương (`> 0`). |
| `TC_CPN_DP_15` | `IP-D3` | `discount_value = -10` (số âm) | `discount_value=-10` | Status `400`; từ chối giá trị âm. |
| `TC_CPN_DP_16` | `IP-D4` | `discount_value` sai kiểu (`"abc"` / `null`) | `discount_value="abc"` | Status `400`; từ chối sai kiểu `number`. |
| `TC_CPN_DP_17` | `IP-D5` | `type = "percent"` với `discount_value = 150` (> 100%) | `type="percent"`, `discount_value=150` | Cần kiểm tra giới hạn nghiệp vụ `percent <= 100` (tránh giảm giá âm tiền ở `FR-09`, chốt ở Audit). |
| `TC_CPN_DP_18` | `IP-M1` | Thiếu trường `min_order_amount` | Bỏ key `min_order_amount` | Status `400`; `FR-17` liệt kê `min_order_amount` là trường bắt buộc. |
| `TC_CPN_DP_19` | `IP-M2` | `min_order_amount = -1` (ngay dưới biên `>= 0`) | `min_order_amount=-1` | Status `400`; `FR-17` yêu cầu `min_order_amount >= 0`. |
| `TC_CPN_DP_20` | `IP-M3` | `min_order_amount` sai kiểu (`"abc"` / `null`) | `min_order_amount="abc"` | Status `400`; từ chối sai kiểu `number`. |
| `TC_CPN_DP_21` | `IP-E1` | Thiếu trường `expired_at` | Bỏ key `expired_at` | Status `400`; `FR-17` yêu cầu `expired_at` bắt buộc. |
| `TC_CPN_DP_22` | `IP-E2` | `expired_at` là chuỗi rỗng `""` / `null` | `expired_at=""` | Status `400`; từ chối ngày rỗng. |
| `TC_CPN_DP_23` | `IP-E3` | `expired_at` sai định dạng / ngày phi lý (`"2025-13-45"`) | `expired_at="2025-13-45"` | Status `400`; từ chối chuỗi ngày không hợp lệ. |
| `TC_CPN_DP_24` | `IP-U1` | Thiếu trường `max_uses_per_user` | Bỏ key `max_uses_per_user` | Status `400`; `FR-17` yêu cầu `max_uses_per_user` bắt buộc. |
| `TC_CPN_DP_25` | `IP-U2` | `max_uses_per_user = 0` (ngay dưới biên `>= 1`) | `max_uses_per_user=0` | Status `400`; `FR-17` yêu cầu `max_uses_per_user >= 1`. |
| `TC_CPN_DP_26` | `IP-U3` | `max_uses_per_user` là số thập phân `1.5` hoặc `"abc"` | `max_uses_per_user=1.5` (và biến thể `"abc"`) | Status `400`; từ chối sai kiểu / không phải số nguyên. |
| `TC_CPN_DP_27` | `IP-B1` | Body JSON rỗng `{}` | `{}` | Status `400`; từ chối thiếu các trường bắt buộc. |
| `TC_CPN_DP_28` | `IP-B2` | Body Malformed JSON | `{"code": "ERR",` | Status `400`; không crash `500`. |
| `TC_CPN_DP_29` | `IP-B3` | Body JSON hợp lệ nhưng là Array `[]` | `[]` | Status `400`; không crash `500`. |
