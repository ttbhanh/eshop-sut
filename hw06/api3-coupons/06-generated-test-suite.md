# API 3 (`POST /api/admin/coupons`) — Bước 5B: Bộ Test Suite Tổng hợp (AI Generated)

- **API:** `POST http://localhost:3000/api/admin/coupons` (`FR-17` & `FR-12`)
- **Tổng số test cases AI sinh:** **52 test cases** (mục tiêu ≥ 35)
  - Domain Partitions & BVA: **29** (`TC_CPN_01` – `TC_CPN_29`)
  - State Transitions: **8** (`TC_CPN_30` – `TC_CPN_37`)
  - Security (`SEC-02`–`SEC-05`, `FR-12`): **11** (`TC_CPN_38` – `TC_CPN_48`)
  - Schema Validation: **4** (`TC_CPN_49` – `TC_CPN_52`)
- **Trạng thái hiện tại:** Đã tổng hợp `TC_CPN_01` → `TC_CPN_52`, sẵn sàng cho bước **Audit (Human Review)**.

---

## Bảng Tổng hợp 52 Test Cases AI Sinh cho `POST /api/admin/coupons`

| ID mới | ID gốc | Nhóm kỹ thuật | Tiêu đề Test Case | Tóm tắt Input / Bước thực hiện | Kết quả kỳ vọng (Theo Spec & SRS) | Audit Status *(Chờ Review)* |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC_CPN_01` | `TC_CPN_DP_01` | Domain Partition | Tạo coupon `percent` hợp lệ với đủ 6 trường | `code="DP01_{{ts}}"`, `type="percent"`, `discount_value=15`, `min_order_amount=200000`, `expired_at="2099-12-31"`, `max_uses_per_user=1` | `200`/`201`, tạo thành công | `PENDING` |
| `TC_CPN_02` | `TC_CPN_DP_02` | Boundary Value | Tạo coupon `fixed` với biên dưới (`discount=1`, `min=0`, `max=1`) | `type="fixed"`, `discount_value=1`, `min_order_amount=0`, `max_uses_per_user=1` | `200`/`201`, tạo thành công | `PENDING` |
| `TC_CPN_03` | `TC_CPN_DP_03` | Boundary Value | Coupon `percent` = 100% và `max_uses_per_user=5` | `type="percent"`, `discount_value=100`, `max_uses_per_user=5` | `200`/`201`, tạo thành công | `PENDING` |
| `TC_CPN_04` | `TC_CPN_DP_04` | Domain Partition | `code` dài 100 ký tự | `code="C"*90 + "_{{ts}}"` | `200`/`201` (`README.md` unlimited) | `PENDING` |
| `TC_CPN_05` | `TC_CPN_DP_05` | Domain Partition | `code` ngắn biên 2 ký tự (`"Z9"`) | `code="Z9"` | `200`/`201`, tạo thành công | `PENDING` |
| `TC_CPN_06` | `TC_CPN_DP_06` | Domain Partition | Thiếu trường `code` | Bỏ key `code` | `400`, báo lỗi thiếu `code` | `PENDING` |
| `TC_CPN_07` | `TC_CPN_DP_07` | Boundary Value | `code` chuỗi rỗng `""` | `code=""` | `400`, từ chối `code` rỗng | `PENDING` |
| `TC_CPN_08` | `TC_CPN_DP_08` | Domain Partition | `code` chỉ khoảng trắng `"   "` | `code="   "` | `400`, từ chối toàn khoảng trắng | `PENDING` |
| `TC_CPN_09` | `TC_CPN_DP_09` | Domain Partition | `code` là `null` / số (`12345`) | `code=null` (hoặc `12345`) | `400`, từ chối sai kiểu | `PENDING` |
| `TC_CPN_10` | `TC_CPN_DP_10` | Domain Partition | Thiếu trường `type` | Bỏ key `type` | `400`, báo lỗi thiếu `type` | `PENDING` |
| `TC_CPN_11` | `TC_CPN_DP_11` | Domain Partition | `type` ngoài tập enum (`"percentage"`) | `type="percentage"` | `400`, chỉ nhận `"percent"`/`"fixed"` | `PENDING` |
| `TC_CPN_12` | `TC_CPN_DP_12` | Domain Partition | `type` sai hoa-thường (`"PERCENT"`) / `null` | `type="PERCENT"` | `400`, từ chối sai enum | `PENDING` |
| `TC_CPN_13` | `TC_CPN_DP_13` | Domain Partition | Thiếu trường `discount_value` | Bỏ key `discount_value` | `400`, báo lỗi thiếu `discount_value` | `PENDING` |
| `TC_CPN_14` | `TC_CPN_DP_14` | Boundary Value | `discount_value = 0` (biên không dương) | `discount_value=0` | `400`, yêu cầu `> 0` | `PENDING` |
| `TC_CPN_15` | `TC_CPN_DP_15` | Domain Partition | `discount_value = -10` (số âm) | `discount_value=-10` | `400`, từ chối số âm | `PENDING` |
| `TC_CPN_16` | `TC_CPN_DP_16` | Domain Partition | `discount_value` sai kiểu (`"abc"` / `null`) | `discount_value="abc"` | `400`, từ chối sai kiểu | `PENDING` |
| `TC_CPN_17` | `TC_CPN_DP_17` | Boundary Value | `type="percent"` với `discount_value=150` (> 100%) | `type="percent"`, `discount_value=150` | Kiểm tra giới hạn `percent <= 100` (chốt ở Audit) | `PENDING` |
| `TC_CPN_18` | `TC_CPN_DP_18` | Domain Partition | Thiếu trường `min_order_amount` | Bỏ key `min_order_amount` | `400`, bắt buộc theo `FR-17` | `PENDING` |
| `TC_CPN_19` | `TC_CPN_DP_19` | Boundary Value | `min_order_amount = -1` (dưới biên `>= 0`) | `min_order_amount=-1` | `400`, yêu cầu `>= 0` | `PENDING` |
| `TC_CPN_20` | `TC_CPN_DP_20` | Domain Partition | `min_order_amount` sai kiểu (`"abc"` / `null`) | `min_order_amount="abc"` | `400`, từ chối sai kiểu | `PENDING` |
| `TC_CPN_21` | `TC_CPN_DP_21` | Domain Partition | Thiếu trường `expired_at` | Bỏ key `expired_at` | `400`, bắt buộc theo `FR-17` | `PENDING` |
| `TC_CPN_22` | `TC_CPN_DP_22` | Boundary Value | `expired_at` chuỗi rỗng `""` / `null` | `expired_at=""` | `400`, từ chối ngày rỗng | `PENDING` |
| `TC_CPN_23` | `TC_CPN_DP_23` | Domain Partition | `expired_at` ngày phi lý (`"2025-13-45"`) | `expired_at="2025-13-45"` | `400`, từ chối ngày không hợp lệ | `PENDING` |
| `TC_CPN_24` | `TC_CPN_DP_24` | Domain Partition | Thiếu trường `max_uses_per_user` | Bỏ key `max_uses_per_user` | `400`, bắt buộc theo `FR-17` | `PENDING` |
| `TC_CPN_25` | `TC_CPN_DP_25` | Boundary Value | `max_uses_per_user = 0` (dưới biên `>= 1`) | `max_uses_per_user=0` | `400`, yêu cầu `>= 1` | `PENDING` |
| `TC_CPN_26` | `TC_CPN_DP_26` | Domain Partition | `max_uses_per_user` thập phân `1.5` / `"abc"` | `max_uses_per_user=1.5` | `400`, từ chối sai kiểu/không nguyên | `PENDING` |
| `TC_CPN_27` | `TC_CPN_DP_27` | Domain Partition | Body JSON rỗng `{}` | `{}` | `400`, thiếu các trường bắt buộc | `PENDING` |
| `TC_CPN_28` | `TC_CPN_DP_28` | Domain Partition | Malformed JSON | `{"code": "ERR",` | `400`, không `500` | `PENDING` |
| `TC_CPN_29` | `TC_CPN_DP_29` | Domain Partition | Non-object JSON Array `[]` | `[]` | `400`, không `500` | `PENDING` |
| `TC_CPN_30` | `TC_CPN_ST_01` | State Transition | Tạo mã mới → kiểm tra trong `GET /api/coupons` | Tạo `ST01_{{ts}}` → gọi `GET /api/coupons` | `200`/`201`; mã hiện với `is_active=1` | `PENDING` |
| `TC_CPN_31` | `TC_CPN_ST_02` | State Transition | Mã mới tạo dùng được ở `POST /api/apply-coupon` (`FR-09`) | Tạo `ST02_{{ts}}` (20%) → `/api/apply-coupon` (`500k`) | `discount_amount=100000`, `final_amount=400000` | `PENDING` |
| `TC_CPN_32` | `TC_CPN_ST_03` | State Transition | Tạo trùng mã seed `SAVE10` bị từ chối & không ghi đè | Tạo `code="SAVE10"` (`discount=99`) → `GET /api/coupons` | `400`/`409`; `SAVE10` vẫn giữ `10` | `PENDING` |
| `TC_CPN_33` | `TC_CPN_ST_04` | State Transition | Tạo lặp 2 lần liên tiếp cùng `code` mới | Tạo `ST04_{{ts}}` x2 | Lần 1 `200`/`201`, lần 2 `400`/`409` | `PENDING` |
| `TC_CPN_34` | `TC_CPN_ST_05` | State Transition | Tạo trùng khác chữ hoa-thường (`ST05` vs `st05`) | Tạo `ST05_{{ts}}` rồi `st05_{{ts}}` | Lần 2 từ chối `400`/`409` | `PENDING` |
| `TC_CPN_35` | `TC_CPN_ST_06` | State Transition | Vòng đời CRUD: Tạo → `DELETE` → Apply fail → Tái tạo | Tạo `ST06` → Xóa → Apply → Tạo lại `ST06` | Xóa `200`, Apply `404`/`400`, Tạo lại `200`/`201` | `PENDING` |
| `TC_CPN_36` | `TC_CPN_ST_07` | State Transition | Request lỗi (`discount=-50`) không giữ rác, lần sau tạo OK | `ST07` + `discount=-50` → `GET` → `ST07` + `discount=15` | Lần 1 `400`, lần 2 `200`/`201` | `PENDING` |
| `TC_CPN_37` | `TC_CPN_ST_08` | State Transition | Tạo với `expired_at="2020-01-01"` & thử `/api/apply-coupon` | Tạo `ST08` (`2020-01-01`) → Apply | Nếu tạo `200`, bước Apply phải từ chối hết hạn `400` | `PENDING` |
| `TC_CPN_38` | `TC_CPN_SEC_01` | Security (`SEC-02`) | Không có header `Authorization` | Bỏ header `Authorization` | `401 Unauthorized` | `PENDING` |
| `TC_CPN_39` | `TC_CPN_SEC_02` | Security (`SEC-02`) | Header `Authorization` sai định dạng | `Authorization: InvalidFormat` | `401` hoặc `403` | `PENDING` |
| `TC_CPN_40` | `TC_CPN_SEC_03` | Security (`SEC-02`) | JWT giả mạo chữ ký | `Authorization: Bearer <tampered_admin_jwt>` | `403` hoặc `401` | `PENDING` |
| `TC_CPN_41` | `TC_CPN_SEC_04` | Security (`SEC-02`) | Unsigned JWT (`alg: "none"`, `role: "admin"`) | Token header `{"alg":"none"}` | `401` hoặc `403` | `PENDING` |
| `TC_CPN_42` | `TC_CPN_SEC_05` | Security (`SEC-03`, `FR-12`) | Leo thang đặc quyền: Seed user (`test@eshop.com`) tạo coupon | Login `test@eshop.com` → `POST /api/admin/coupons` | Bắt buộc **`403 Forbidden`**, không tạo mã | `PENDING` |
| `TC_CPN_43` | `TC_CPN_SEC_06` | Security (`SEC-03`, `FR-12`) | User mới đăng ký (`role='user'`) tạo & xóa coupon | Register+Login → `POST /api/admin/coupons` & `DELETE /1` | Cả 2 trả **`403 Forbidden`**, `SAVE10` còn nguyên | `PENDING` |
| `TC_CPN_44` | `TC_CPN_SEC_07` | Security (`SEC-04`) | Stored XSS `<script>alert('XSS')</script>` trong `code` | `code="<script>alert('XSS')</script>"` → `GET /api/coupons` | Không `500`, từ chối hoặc sanitize `<script>` | `PENDING` |
| `TC_CPN_45` | `TC_CPN_SEC_08` | Security (`SEC-05`) | SQL Injection trong `code` (`DROP TABLE coupons`) | `code="SQLI'); DROP TABLE coupons; --"` → `GET /api/coupons` | Không `500`/SQL error; bảng `coupons` nguyên vẹn | `PENDING` |
| `TC_CPN_46` | `TC_CPN_SEC_09` | Security (`SEC-05`) | SQL Injection trong `type` & `expired_at` | `type="percent' OR '1'='1"`, `expired_at="2099-12-31' --"` | `400` hoặc an toàn, không `500`/SQL error | `PENDING` |
| `TC_CPN_47` | `TC_CPN_SEC_10` | Security | Mass assignment `"id": 1`, `"is_active": 0` | Gửi kèm `id=1`, `is_active=0` → `GET /api/coupons` | Không ghi đè `SAVE10` (`id=1`), nếu tạo phải `id > 4` | `PENDING` |
| `TC_CPN_48` | `TC_CPN_SEC_11` | Security | Type/Object Injection (`{"$ne": ""}`) & no stack trace | `code={"$ne":""}` | `400`, không `500`, không lộ stack trace | `PENDING` |
| `TC_CPN_49` | `TC_CPN_SC_01` | Schema Validation | Response Schema `POST /api/admin/coupons` thành công | Tạo `SC01_{{ts}}` | `200`/`201`, JSON có `message` string, không lộ secret | `PENDING` |
| `TC_CPN_50` | `TC_CPN_SC_02` | Schema Validation | Schema đối tượng Coupon trong `GET /api/coupons` | Gọi `GET /api/coupons` kiểm tra `SC01_{{ts}}` | Đủ 8 field đúng kiểu dữ liệu bảng `coupons` | `PENDING` |
| `TC_CPN_51` | `TC_CPN_SC_03` | Schema Validation | Error Response JSON Schema (`401`/`403`/`400`) | Thiếu token, token user, body `{}` | JSON error có `error`/`message` string, không HTML | `PENDING` |
| `TC_CPN_52` | `TC_CPN_SC_04` | Schema Validation | Tương thích đồng thời `Authorization` (Admin) & `X-Student-Id` | Tạo coupon kèm đủ 2 header | Chấp nhận `X-Student-Id: 23120183`, trả schema chuẩn | `PENDING` |
