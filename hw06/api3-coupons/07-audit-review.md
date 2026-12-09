# API 3 (`POST /api/admin/coupons`) — Giai đoạn 2: Audit & Human Review

- **API:** `POST http://localhost:3000/api/admin/coupons` (`FR-17` & `FR-12`)
- **Nguyên tắc Audit (Test Oracle) theo chuẩn `README.md` (tương tự API 1 & API 2):**
  1. **`README.md` là nguồn chân lý (Source of Truth)** kết hợp contract request trong `api_specification.md` (Mục 5.1, 5.2, 6.4).
  2. **Không tự bịa giới hạn hoặc thuộc tính không có trong `README.md`:**
     - `code`: duy nhất (`unique`), không rỗng/toàn khoảng trắng; `README.md` **không** quy định độ dài tối đa hay *case-sensitive/case-insensitive*.
     - `type`: `"percent"` hoặc `"fixed"` (`FR-17`).
     - `discount_value > 0` (`FR-17` **không** đặt trần `<= 100` cho `percent`).
     - `min_order_amount >= 0`, `max_uses_per_user >= 1` (`FR-17` chỉ ghi `>= 1`, không ghi *"số nguyên"*), `expired_at` bắt buộc.
  3. **Status thành công:** Vì `api_specification.md` Mục 6.4 không quy định cụ thể `200` hay `201`, chấp nhận `200` hoặc `201` (`2xx`) kèm kiểm chứng bản ghi thực tế qua `GET /api/coupons`.
  4. **Trọng tâm phân quyền (`FR-12` & `SEC-03`):** User thường (`role = 'user'`) gọi API Admin bắt buộc bị chặn **`403 Forbidden`**.

---

## 1. Thống kê Kết quả Audit (52 Test Cases AI Sinh)

| Nhãn Audit | Số lượng | Tỷ lệ | Danh sách ID |
| :--- | :---: | :---: | :--- |
| **`VALID`** | **37** | 71.2% | `TC_CPN_01`, `TC_CPN_03`, `TC_CPN_05`–`08`, `TC_CPN_10`–`11`, `TC_CPN_13`–`15`, `TC_CPN_18`–`19`, `TC_CPN_21`, `TC_CPN_23`–`25`, `TC_CPN_27`–`30`, `TC_CPN_32`–`33`, `TC_CPN_35`–`36`, `TC_CPN_38`–`43`, `TC_CPN_45`, `TC_CPN_48`–`52` |
| **`INVALID`** | **0** | 0.0% | *(Không có case tự bịa max length nhờ đã áp dụng nguyên tắc `README.md`)* |
| **`INCOMPLETE`** | **15** | 28.8% | `TC_CPN_02`, `TC_CPN_04`, `TC_CPN_09`, `TC_CPN_12`, `TC_CPN_16`–`17`, `TC_CPN_20`, `TC_CPN_22`, `TC_CPN_26`, `TC_CPN_31`, `TC_CPN_34`, `TC_CPN_37`, `TC_CPN_44`, `TC_CPN_46`–`47` |
| **Tổng cộng** | **52** | **100%** | `TC_CPN_01` → `TC_CPN_52` |

---

## 2. Chi tiết Chỉnh sửa 15 Test Cases `INCOMPLETE` (Đã rà soát không vượt quá `README.md`)

| ID | Nhãn Audit | Lý do sai / thiếu khi đối chiếu `README.md` & `api_specification.md` | Bản sửa chốt làm Test Oracle cuối cùng |
| :--- | :---: | :--- | :--- |
| `TC_CPN_02` | `INCOMPLETE` | Chỉ kiểm tra `200`/`201` khi gửi biên dưới `min_order_amount = 0`, `discount_value = 1`, chưa đọc lại `GET /api/coupons` để phát hiện lỗi falsy trong JS (`if (!min_order_amount)` hoặc gán default khác `0`). | Bổ sung bước `GET /api/coupons` xác minh bản ghi `DP02_{{ts}}` lưu chính xác `min_order_amount === 0`, `discount_value === 1`, `max_uses_per_user === 1`. |
| `TC_CPN_04` | `INCOMPLETE` | Kiểm tra `code` dài 100 ký tự trả `200`/`201` nhưng thiếu bước đọc lại để chắc chắn `code` không bị cắt cụt (truncation). | Bổ sung bước `GET /api/coupons` xác nhận `coupon.code === expectedLongCode` (đủ đúng độ dài đã gửi). |
| `TC_CPN_09` | `INCOMPLETE` | Gộp 2 phân vùng khác nhau (`code=null` và `code=12345`) bằng "(hoặc)" trong 1 ca gây mơ hồ khi tự động hóa. | Tách thành 2 lần kiểm tra rõ ràng (`09A`: `code=null`, `09B`: `code=12345`) — cả hai đều phải trả `400` vì `code` không phải `string`. |
| `TC_CPN_12` | `INCOMPLETE` | Gộp `type="PERCENT"` (chữ hoa) và `type=null` vào cùng 1 dòng. | Tách 2 biến thể: `type=null` (`12B`) bắt buộc trả `400`; `type="PERCENT"` (`12A`) chấp nhận `400` (enum chữ thường `percent`/`fixed`) hoặc nếu server tự chuẩn hóa về `"percent"` (`200`/`201`) thì phải áp dụng đúng công thức `%` ở `/api/apply-coupon` (ghi nhận kết quả). |
| `TC_CPN_16` | `INCOMPLETE` | Gộp `discount_value="abc"` và `null` bằng dấu `/`. | Tách kiểm tra cả `"abc"` (`16A`) và `null` (`16B`) để đảm bảo backend không ép kiểu `Number(null) === 0` hoặc crash `500` — cả hai đều trả `400`. |
| `TC_CPN_17` | `INCOMPLETE` | `type="percent", discount_value=150`: `FR-17` chỉ quy định `discount_value > 0` (không đặt trần `<= 100`). AI để mở *"chốt ở Audit"* mà chưa có Oracle chuẩn `README.md`. | **Không** khẳng định phải trả `400` vượt quá `README.md`: chấp nhận `400` hoặc `200`/`201` (không `500`). Nếu tạo thành công `200`/`201`, gọi `POST /api/apply-coupon` để **quan sát và ghi nhận** `discount_amount` / `final_amount` (kiểm tra xem `final_amount` có bị âm theo công thức thô `FR-09` hay không → Spec Gap / Business Risk). |
| `TC_CPN_20` | `INCOMPLETE` | Gộp `min_order_amount="abc"` và `null` trong 1 mô tả. | Chạy rõ cả 2 biến thể `"abc"` (`20A`) và `null` (`20B`), đều phải trả `400`, không `500`. |
| `TC_CPN_22` | `INCOMPLETE` | Gộp `expired_at=""` và `null` trong 1 dòng. | Chạy rõ cả 2 biến thể `""` (`22A`) và `null` (`22B`), đều phải trả `400`. |
| `TC_CPN_26` | `INCOMPLETE` | Gộp `max_uses_per_user = 1.5` (số thập phân) với `"abc"` (sai kiểu). Hơn nữa `FR-17` chỉ ghi `>= 1`, không ghi rõ *"số nguyên"* như `FR-06`. | Tách 2 biến thể: `26B` (`"abc"`) bắt buộc trả `400`; `26A` (`1.5`) kiểm tra không `500` và **quan sát/ghi nhận** trên `GET /api/coupons` xem backend từ chối `400`, ép kiểu nguyên hay lưu `1.5` (tránh ép fail vượt chữ `README.md`). |
| `TC_CPN_31` | `INCOMPLETE` | Hardcode `"user_id": 2` khi gọi `POST /api/apply-coupon` và không chỉ rõ dùng JWT của User thường (`FR-09` C4). | Đăng nhập user thường (`test@eshop.com`), lấy `user_id` động và gửi kèm `Authorization: Bearer {{user_token}}` khi kiểm chứng `ST02_{{ts}}` qua `POST /api/apply-coupon`. |
| `TC_CPN_34` | `INCOMPLETE` | `FR-17` chỉ ghi `code (duy nhất)`, không quy định *case-insensitive*. Bộ AI lại khẳng định `400`/`409` là đi xa hơn `README.md`. | Hạ từ kỳ vọng cứng `400`/`409` xuống **kiểm tra hành vi thực tế**: không `500`, chấp nhận `400`/`409` (từ chối trùng) hoặc `200`/`201` (phân biệt hoa/thường), gọi `GET /api/coupons` để ghi nhận DB đang lưu 1 hay 2 bản ghi (`ST05` & `st05`). |
| `TC_CPN_37` | `INCOMPLETE` | Gửi `expired_at="2020-01-01"` nhưng chưa xử lý nhánh nếu API chủ động từ chối `400` ngay ở B1. | Chuẩn hóa 2 nhánh hợp lệ theo `README.md`: **(a)** B1 trả `400` (chặn ngày quá khứ ngay lúc tạo) → Pass; **(b)** B1 cho tạo `200`/`201` (vì `FR-17` không cấm ngày quá khứ như seed `EXPIRED`) → B2 gọi `POST /api/apply-coupon` (kèm JWT + `user_id` động) bắt buộc trả `400` theo `C2` (`FR-09`). |
| `TC_CPN_44` | `INCOMPLETE` | Payload `<script>alert('XSS')</script>` thiếu hậu tố `{{ts}}` (lần chạy 2 sẽ lỗi trùng `code` thay vì test XSS) và chưa chốt tiêu chí trên `GET /api/coupons` (`SEC-04` quy định *escape khi hiển thị*). | Đổi payload thành `code="<script>alert('XSS_{{ts}}')</script>"`, không `500`, và kiểm tra `GET /api/coupons` xem trả nguyên raw `<script>` hay đã sanitize/từ chối để ghi nhận rủi ro Stored XSS (`SEC-04`). |
| `TC_CPN_46` | `INCOMPLETE` | Vi phạm *Single-Fault Assumption*: nhồi SQLi vào cả `type` và `expired_at` trong cùng 1 request, khiến validation `type` có thể chặn sớm làm SQLi ở `expired_at` không chạy tới tầng DB. | Tách thành 2 sub-requests độc lập: `46A` (SQLi ở `type` với `expired_at="2099-12-31"`), `46B` (SQLi ở `expired_at` với `type="percent"`). Cả hai không `500` và không lộ `SQLITE_ERROR`. |
| `TC_CPN_47` | `INCOMPLETE` | Mass Assignment `"id": 1, "is_active": 0`: chỉ check không ghi đè `id=1` (`SAVE10`), thiếu kiểm tra xem `"is_active": 0` có làm coupon mới bị tắt ngầm không. | Bổ sung verify trên `GET /api/coupons`: không ghi đè `SAVE10` (`id=1`), và nếu tạo mới thì phải có `id > 4` đồng thời `is_active === 1` (không nhận `is_active: 0` từ client) hoặc bị từ chối `400`. |

---

## 3. Bảng Audit Đầy đủ 52 Test Cases AI Sinh (`TC_CPN_01` – `TC_CPN_52`)

| ID | Nhóm | Tiêu đề Test Case | Audit Status | Lý do đánh giá & Điều chỉnh |
| :--- | :--- | :--- | :---: | :--- |
| `TC_CPN_01` | Domain Partition | Tạo coupon `percent` hợp lệ với đủ 6 trường | `VALID` | Đúng `FR-17` & `api_specification.md` Mục 6.4. |
| `TC_CPN_02` | Boundary Value | Tạo coupon `fixed` với biên dưới (`discount=1`, `min=0`, `max=1`) | `INCOMPLETE` | Bổ sung `GET /api/coupons` kiểm tra `min_order_amount === 0` không bị lỗi falsy/default. |
| `TC_CPN_03` | Boundary Value | Coupon `percent` = 100% và `max_uses_per_user=5` | `VALID` | Biên 100% và `max_uses_per_user >= 1` hợp lệ theo `FR-17`. |
| `TC_CPN_04` | Domain Partition | `code` dài 100 ký tự | `INCOMPLETE` | `200`/`201` hợp lý theo `README.md`, bổ sung verify `GET /api/coupons` đủ 100 ký tự không cắt cụt. |
| `TC_CPN_05` | Domain Partition | `code` ngắn biên 2 ký tự (`"Z9"`) | `VALID` | Hợp lệ; trong `02-domain-partitions.md` đã ghi kèm `DELETE` sau test (giữ bước dọn sạch ở Postman). |
| `TC_CPN_06` | Domain Partition | Thiếu trường `code` | `VALID` | Thiếu trường bắt buộc theo `FR-17` → `400`. |
| `TC_CPN_07` | Boundary Value | `code` chuỗi rỗng `""` | `VALID` | Chuỗi rỗng không hợp lệ → `400`. |
| `TC_CPN_08` | Domain Partition | `code` chỉ khoảng trắng `"   "` | `VALID` | Chuỗi toàn khoảng trắng không hợp lệ → `400`. |
| `TC_CPN_09` | Domain Partition | `code` là `null` / số (`12345`) | `INCOMPLETE` | Tách rõ 2 biến thể `null` và `12345`, đều yêu cầu `400`. |
| `TC_CPN_10` | Domain Partition | Thiếu trường `type` | `VALID` | Bắt buộc theo `FR-17` → `400`. |
| `TC_CPN_11` | Domain Partition | `type` ngoài tập enum (`"percentage"`) | `VALID` | Đúng `FR-17` chỉ nhận `"percent"` / `"fixed"` → `400`. |
| `TC_CPN_12` | Domain Partition | `type` chữ hoa (`"PERCENT"`) / `null` | `INCOMPLETE` | Tách 2 biến thể: `null` (`400`), `"PERCENT"` (`400` hoặc chuẩn hóa đúng `percent`). |
| `TC_CPN_13` | Domain Partition | Thiếu trường `discount_value` | `VALID` | Bắt buộc theo `FR-17` → `400`. |
| `TC_CPN_14` | Boundary Value | `discount_value = 0` (biên không dương) | `VALID` | Đúng `FR-17` (`discount_value > 0`) → `400`. |
| `TC_CPN_15` | Domain Partition | `discount_value = -10` (số âm) | `VALID` | Giá trị âm vi phạm `> 0` → `400`. |
| `TC_CPN_16` | Domain Partition | `discount_value` sai kiểu (`"abc"` / `null`) | `INCOMPLETE` | Tách rõ 2 biến thể `"abc"` và `null`, đều yêu cầu `400`. |
| `TC_CPN_17` | Boundary Value | `type="percent"` với `discount_value=150` (> 100%) | `INCOMPLETE` | Không ép `400` ngoài `README.md`; chấp nhận `400` hoặc `200`/`201` kèm quan sát hậu quả trên `apply-coupon`. |
| `TC_CPN_18` | Domain Partition | Thiếu trường `min_order_amount` | `VALID` | Trường bắt buộc theo `FR-17` & contract 6.4 → `400`. |
| `TC_CPN_19` | Boundary Value | `min_order_amount = -1` (dưới biên `>= 0`) | `VALID` | Đúng `FR-17` (`>= 0`) → `400`. |
| `TC_CPN_20` | Domain Partition | `min_order_amount` sai kiểu (`"abc"` / `null`) | `INCOMPLETE` | Tách rõ 2 biến thể `"abc"` và `null`, đều yêu cầu `400`. |
| `TC_CPN_21` | Domain Partition | Thiếu trường `expired_at` | `VALID` | Trường bắt buộc theo `FR-17` → `400`. |
| `TC_CPN_22` | Boundary Value | `expired_at` chuỗi rỗng `""` / `null` | `INCOMPLETE` | Tách rõ 2 biến thể `""` và `null`, đều yêu cầu `400`. |
| `TC_CPN_23` | Domain Partition | `expired_at` ngày phi lý (`"2025-13-45"`) | `VALID` | Ngày không tồn tại → `400` *(ghi nhận nếu server không validate format ngày)*. |
| `TC_CPN_24` | Domain Partition | Thiếu trường `max_uses_per_user` | `VALID` | Trường bắt buộc theo `FR-17` → `400`. |
| `TC_CPN_25` | Boundary Value | `max_uses_per_user = 0` (dưới biên `>= 1`) | `VALID` | Đúng `FR-17` (`>= 1`) → `400`. |
| `TC_CPN_26` | Domain Partition | `max_uses_per_user` thập phân `1.5` / `"abc"` | `INCOMPLETE` | Tách riêng: `"abc"` (`400`), `1.5` quan sát hành vi (`400` hoặc lưu DB) vì `FR-17` không ghi rõ *"integer"*. |
| `TC_CPN_27` | Domain Partition | Body JSON rỗng `{}` | `VALID` | Thiếu toàn bộ dữ liệu → `400`. |
| `TC_CPN_28` | Domain Partition | Malformed JSON | `VALID` | Trả `400`, không `500`. |
| `TC_CPN_29` | Domain Partition | Non-object JSON Array `[]` | `VALID` | Trả `400`, không `500`. |
| `TC_CPN_30` | State Transition | Tạo mã mới → kiểm tra trong `GET /api/coupons` | `VALID` | Đầy đủ verify 6 field & `is_active = 1`. |
| `TC_CPN_31` | State Transition | Mã mới tạo dùng được ở `POST /api/apply-coupon` (`FR-09`) | `INCOMPLETE` | Bỏ hardcode `user_id: 2`; dùng JWT & `user_id` động của user thường đã login. |
| `TC_CPN_32` | State Transition | Tạo trùng mã seed `SAVE10` bị từ chối & không ghi đè | `VALID` | Đúng `FR-17` (unique `code`), kiểm chứng cả `SAVE10` còn nguyên. |
| `TC_CPN_33` | State Transition | Tạo lặp 2 lần liên tiếp cùng `code` mới | `VALID` | Kiểm tra tính duy nhất cho mã tạo động. |
| `TC_CPN_34` | State Transition | Tạo trùng khác chữ hoa-thường (`ST05` vs `st05`) | `INCOMPLETE` | Hạ từ ép `400`/`409` xuống kiểm tra hành vi thực tế qua `GET /api/coupons` (`README.md` không nêu case-sensitivity). |
| `TC_CPN_35` | State Transition | Vòng đời CRUD: Tạo → `DELETE` → Apply fail → Tái tạo | `VALID` | Đầy đủ chuyển đổi trạng thái `Active → Deleted → Re-created`. |
| `TC_CPN_36` | State Transition | Request lỗi (`discount=-50`) không giữ rác, lần sau tạo OK | `VALID` | Kiểm chứng tính nguyên tử khi validation thất bại. |
| `TC_CPN_37` | State Transition | Tạo với `expired_at="2020-01-01"` & thử `/api/apply-coupon` | `INCOMPLETE` | Chốt 2 nhánh hợp lệ: B1 `400` (chặn ngày cũ) HOẶC B1 `200`/`201` + B2 bắt buộc `400` (`C2`). |
| `TC_CPN_38` | Security (`SEC-02`) | Không có header `Authorization` | `VALID` | Đúng `SEC-02` → `401`. |
| `TC_CPN_39` | Security (`SEC-02`) | Header `Authorization` sai định dạng | `VALID` | Đúng `SEC-02` → `401`/`403`. |
| `TC_CPN_40` | Security (`SEC-02`) | JWT giả mạo chữ ký | `VALID` | Đúng `SEC-02` → `403`/`401`. |
| `TC_CPN_41` | Security (`SEC-02`) | Unsigned JWT (`alg: "none"`, `role: "admin"`) | `VALID` | Đúng `SEC-02` chống bypass `alg: none`. |
| `TC_CPN_42` | Security (`SEC-03`, `FR-12`) | Leo thang đặc quyền: Seed user (`test@eshop.com`) tạo coupon | `VALID` | Trọng tâm `FR-12` & `SEC-03`, verify cả `GET /api/coupons` không phát sinh mã mới. |
| `TC_CPN_43` | Security (`SEC-03`, `FR-12`) | User mới đăng ký (`role='user'`) tạo & xóa coupon | `VALID` | Chặn `403` cả `POST` và `DELETE`, `SAVE10` nguyên vẹn. |
| `TC_CPN_44` | Security (`SEC-04`) | Stored XSS `<script>alert('XSS')</script>` trong `code` | `INCOMPLETE` | Thêm `{{ts}}` vào payload tránh trùng `code` khi chạy lặp và kiểm tra `GET /api/coupons` (`SEC-04`). |
| `TC_CPN_45` | Security (`SEC-05`) | SQL Injection trong `code` (`DROP TABLE coupons`) | `VALID` | Đúng `SEC-05` *(khi chạy Newman lưu ý thêm `{{ts}}` hoặc dọn để chạy lặp idempotent)*. |
| `TC_CPN_46` | Security (`SEC-05`) | SQL Injection trong `type` & `expired_at` | `INCOMPLETE` | Vi phạm Single-Fault Assumption; tách riêng SQLi cho `type` (`46A`) và `expired_at` (`46B`). |
| `TC_CPN_47` | Security | Mass assignment `"id": 1`, `"is_active": 0` | `INCOMPLETE` | Bổ sung check `is_active === 1` (không bị client truyền `0` tắt ngầm) nếu cho tạo `id > 4`. |
| `TC_CPN_48` | Security | Type/Object Injection (`{"$ne": ""}`) & no stack trace | `VALID` | Đúng bảo mật type check & chống rò thông tin lỗi. |
| `TC_CPN_49` | Schema Validation | Response Schema `POST /api/admin/coupons` thành công | `VALID` | Không mâu thuẫn với Schema 1.1 trong `05-schema-validation.md`. |
| `TC_CPN_50` | Schema Validation | Schema đối tượng Coupon trong `GET /api/coupons` | `VALID` | Đủ 8 thuộc tính khớp cấu trúc bảng `coupons`. |
| `TC_CPN_51` | Schema Validation | Error Response JSON Schema (`401`/`403`/`400`) | `VALID` | Kiểm tra toàn diện lỗi xác thực, phân quyền và validation trả JSON sạch. |
| `TC_CPN_52` | Schema Validation | Tương thích đồng thời `Authorization` (Admin) & `X-Student-Id` | `VALID` | Đáp ứng yêu cầu header HW06. |

---

## 4. Review 5 Test Cases Mở rộng do Sinh viên Tự bổ sung (`human-review.md`) + Gợi ý Mở rộng Thứ 6

| ID | Đánh giá theo `README.md` | Nhận xét & Điều chỉnh cho bước Extend |
| :--- | :---: | :--- |
| `TC_CPN_53` | **`INCOMPLETE` → Chuẩn hóa** | Ý tưởng rất tốt: lấp lỗ hổng BVA biên ngưỡng `>=` của `FR-09` C3 (`300000` vs `299999`). Bổ sung header `Authorization: Bearer {{user_token}}` (`FR-09` C4) & `user_id` động ở `POST /api/apply-coupon`. |
| `TC_CPN_54` | **`INCOMPLETE` → Chuẩn hóa** | Rất sắc bén về biên ngày C2 (*"Ngày hiện tại phải **trước** `expired_at`"*). Giữ kỳ vọng theo sát chữ `README.md` (Mã A `today` bị từ chối, Mã B `tomorrow` / `+2 ngày` áp dụng được), dùng JWT + `user_id` động và ghi nhận sai lệch biên (`<=` vs `<`) hoặc lệch múi giờ nếu Mã A trả `200`. |
| `TC_CPN_55` | **`INCOMPLETE` → Chuẩn hóa** | Phát hiện đúng điểm mờ `README.md` về thời điểm ghi nhận lượt dùng `max_uses_per_user = 1`. Chuẩn hóa chạy bằng **1 user mới đăng ký cô lập** với 2 pha (Pha A: apply 2 lần; Pha B: nếu lần 2 vẫn `200`, thêm giỏ + `POST /api/checkout` rồi apply lại) để xác định chính xác lỗ hổng C5. |
| `TC_CPN_56` | **`INCOMPLETE` → Sửa** | **Phát hiện quan trọng:** `README.md` (`FR-12`) liệt kê `POST/PUT/DELETE /api/coupons`, nhưng `api_specification.md` Mục 6.4 chỉ mở `POST /api/admin/coupons`. Vì vậy trên `POST /api/coupons`: Không token / Token user kỳ vọng bị chặn (`401`/`403`) **hoặc `404 Not Found`** + verify `GET /api/coupons` không tạo bản ghi (cấm `200`/`201`); Token admin chấp nhận `200`/`201` (nếu route alias có tồn tại) **hoặc `404`** (nếu backend chỉ cài `/api/admin/coupons`). |
| `TC_CPN_57` | **`INCOMPLETE` → Chuẩn hóa** | Chính xác cho công thức loại `fixed` (`discount_amount = 100000`, `final_amount = 350000` trên đơn `450000`). Bổ sung `Authorization: Bearer {{user_token}}` & `user_id` động khi gọi `POST /api/apply-coupon`. |
| *(Mục 3.4 `human-review.md`)* → **`TC_CPN_58`** | **`VALID` (Observation Check)** | Đưa rủi ro bạn nêu ở Mục 3.4 thành ca `TC_CPN_58`: tạo mã `fixed` có `discount_value = 600000` áp dụng cho đơn `total_amount = 500000` (`FR-09` không quy định chặn sàn `>= 0`), kiểm tra không `500` và ghi nhận `final_amount` âm `-100000` hay được chặn về `0`. |
