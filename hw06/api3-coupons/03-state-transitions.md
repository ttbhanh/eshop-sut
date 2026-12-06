# API 3 (`POST /api/admin/coupons`) — Bước 3: Chuyển đổi Trạng thái (State Transitions)

- **Endpoint chính:** `POST http://localhost:3000/api/admin/coupons`
- **Endpoints phối hợp:** `GET /api/coupons`, `DELETE /api/admin/coupons/:id`, `POST /api/apply-coupon`
- **Headers chung:** `Content-Type: application/json`, `Authorization: Bearer {{admin_token}}`, `X-Student-Id: 23120183`
- **Tham chiếu:** `README.md` (`FR-09`, `FR-17`) và `api_specification.md` (Mục 5 & 6.4)

---

## 1. Mô hình Chuyển đổi Trạng thái liên quan đến `POST /api/admin/coupons`

| Trạng thái trước (Pre-state) | Hành động (Event) | Điều kiện (Guard) | Trạng thái sau (Post-state) & Hành vi kỳ vọng |
| :--- | :--- | :--- | :--- |
| `Code = Unused` | `POST /api/admin/coupons` | 6 trường hợp lệ, quyền Admin | `Active (is_active=1)`: Lưu DB, hiển thị trong `GET /api/coupons`, áp dụng được qua `/api/apply-coupon`. |
| `Code = Unused` | `POST /api/admin/coupons` | Dữ liệu không hợp lệ (vd. `discount_value = -50`) | Giữ nguyên `Code = Unused`: Từ chối (`400`), **không** lưu bản ghi rác vào DB. |
| `Code = Existing` (seed hoặc vừa tạo) | `POST /api/admin/coupons` | Trùng `code` | Giữ nguyên bản ghi cũ: Từ chối (`400`/`409`), không tạo trùng, không ghi đè thông số mã cũ. |
| `Active` | `DELETE /api/admin/coupons/:id` | Admin xóa mã | `Deleted`: Mã biến mất khỏi `GET /api/coupons`, `/api/apply-coupon` từ chối (`404`/`400`), tên `code` có thể tái tạo mới. |

---

## 2. Danh sách Test Cases Nhóm State Transitions (`TC_CPN_ST_01` – `TC_CPN_ST_08`)

| ID | Chuyển đổi trạng thái | Tiêu đề Test Case | Các bước thực hiện | Kết quả kỳ vọng (Expected) |
| :--- | :--- | :--- | :--- | :--- |
| `TC_CPN_ST_01` | `Unused` → `Active (is_active=1)` | Tạo mã giảm giá mới & xác nhận tồn tại trong `GET /api/coupons` | **B1:** Admin `POST /api/admin/coupons` với `code="ST01_{{ts}}"`, `type="fixed"`, `discount_value=50000`, `min_order_amount=200000`, `expired_at="2099-12-31"`, `max_uses_per_user=2`.<br>**B2:** Gọi `GET /api/coupons` | **B1:** `200`/`201`.<br>**B2:** Tìm thấy `ST01_{{ts}}` với đầy đủ 6 giá trị khớp và `is_active = 1`. |
| `TC_CPN_ST_02` | `Active` → `Applied (FR-09)` *(Post-condition)* | Mã vừa tạo áp dụng được ngay qua `POST /api/apply-coupon` đúng công thức `FR-09` | **B1:** Admin tạo mã `ST02_{{ts}}` (`type="percent"`, `discount_value=20`, `min_order_amount=300000`, `expired_at="2099-12-31"`, `max_uses_per_user=1`).<br>**B2:** Gọi `POST /api/apply-coupon` với `{"code":"ST02_{{ts}}","total_amount":500000,"user_id":2}` | **B1:** `200`/`201`.<br>**B2:** `200`, `discount_amount = 100000` (`500000 × 20%`), `final_amount = 400000` (đúng `FR-09`). |
| `TC_CPN_ST_03` | `Existing Seed` → `Rejected` | Tạo trùng mã seed `SAVE10` bị từ chối và không ghi đè mã gốc | **B1:** Admin `POST /api/admin/coupons` với `code="SAVE10"`, `discount_value=99`.<br>**B2:** Gọi `GET /api/coupons` | **B1:** Từ chối (`400`/`409`).<br>**B2:** Chỉ có 1 mã `SAVE10` và vẫn giữ nguyên `discount_value = 10`. |
| `TC_CPN_ST_04` | `Unused` → `Active` → `Duplicate Rejected` | Tạo lặp lại 2 lần liên tiếp cùng một `code` mới | **B1:** Tạo `ST04_{{ts}}` lần 1.<br>**B2:** Gửi lại y nguyên payload `ST04_{{ts}}` lần 2 | **B1:** `200`/`201`.<br>**B2:** Từ chối (`400`/`409`) do vi phạm tính duy nhất `code` (`FR-17`). |
| `TC_CPN_ST_05` | `Active` → `Case Variant Check` | Tạo mã trùng chỉ khác chữ hoa/thường (`ST05...` rồi `st05...`) | **B1:** Tạo `ST05_{{ts}}`.<br>**B2:** Tạo `st05_{{ts}}` | **B1:** `200`/`201`.<br>**B2:** Kỳ vọng từ chối trùng (`400`/`409`) để tránh nhầm lẫn mã giảm giá (ghi nhận đối chiếu thực tế ở Audit). |
| `TC_CPN_ST_06` | `Active` → `Deleted` → `Re-created` | Vòng đời CRUD đầy đủ: Tạo → Xóa → Không dùng được → Tái tạo lại cùng `code` | **B1:** Tạo `ST06_{{ts}}` → lấy `id` từ `GET /api/coupons`.<br>**B2:** `DELETE /api/admin/coupons/{{id}}`.<br>**B3:** Gọi `POST /api/apply-coupon` với `ST06_{{ts}}`.<br>**B4:** Tạo lại `ST06_{{ts}}` qua `POST /api/admin/coupons` | **B2:** `200`.<br>**B3:** Từ chối (`404`/`400`) do mã đã xóa.<br>**B4:** Tạo lại thành công (`200`/`201`). |
| `TC_CPN_ST_07` | `Unused` → `Unused` → `Active` | Request tạo lỗi validation không làm lưu mã rác và vẫn tạo lại được ở lần sau | **B1:** Tạo `ST07_{{ts}}` với `discount_value = -50` (lỗi).<br>**B2:** Kiểm tra `GET /api/coupons`.<br>**B3:** Gửi lại `ST07_{{ts}}` với `discount_value = 15` | **B1:** `400`.<br>**B2:** Không tồn tại `ST07_{{ts}}`.<br>**B3:** Tạo thành công (`200`/`201`). |
| `TC_CPN_ST_08` | `Created with Past Expiry` → `Apply Rejected` | Tạo mã có `expired_at` ở quá khứ (`"2020-01-01"`) & kiểm tra trạng thái khi áp dụng | **B1:** Tạo `ST08_{{ts}}` với `expired_at="2020-01-01"`.<br>**B2:** Nếu B1 cho phép tạo (`200`), gọi `POST /api/apply-coupon` với `ST08_{{ts}}` | Nếu B1 tạo thành công (vì `FR-17` không cấm ngày quá khứ như seed `EXPIRED`), B2 **bắt buộc** phải từ chối hết hạn (`400`, điều kiện `C2` của `FR-09`). |
