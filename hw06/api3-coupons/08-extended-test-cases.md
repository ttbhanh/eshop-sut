# API 3 (`POST /api/admin/coupons`) — Giai đoạn 3: Mở rộng Test Suite (Extend)

- **API:** `POST http://localhost:3000/api/admin/coupons` (`FR-17` & `FR-12`)
- **Cơ sở mở rộng:** Chuẩn hóa từ 5 test cases tự thiết kế của sinh viên trong `human-review.md` (`TC_CPN_53` → `TC_CPN_57`) cùng 1 ca phát triển từ Mục 3.4 của `human-review.md` (`TC_CPN_58`), sau khi chốt Test Oracle chuẩn theo `README.md` & `api_specification.md` ở `07-audit-review.md`.
- **Tổng số test cases mở rộng:** **6 test cases** (`TC_CPN_53` → `TC_CPN_58`, vượt yêu cầu ≥ 5 test cases/API, tập trung vào biên nghiệm thu `FR-09`, giới hạn lượt dùng, công thức `fixed`, và bảo mật phân quyền route thay thế `FR-12`).

---

## 1. Bảng 6 Test Cases Tự Mở rộng (Sau khi chuẩn hóa theo `README.md`)

| ID | ID gốc | Nhóm kỹ thuật | Tiêu đề Test Case | Tóm tắt Input / Kịch bản | Kết quả kỳ vọng (Sau Audit theo `README.md`) | Phân loại nguyên nhân AI bỏ sót |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC_CPN_53` | `TC_CPN_EXT_01` | Boundary Value / State Transition (`FR-09` C3) | Biên ngưỡng đơn hàng của mã vừa tạo (`>=`) | Admin tạo `BV53_{{ts}}` (`type="percent"`, `discount_value=10`, `min_order_amount=300000`, `expired_at="2099-12-31"`). User đăng nhập (`Authorization: Bearer {{user_token}}`, `user_id` động) gọi `POST /api/apply-coupon` với `total_amount=300000`, sau đó `total_amount=299999`. | `300000` được áp dụng (`200`): `discount_amount=30000`, `final_amount=270000`. `299999` bị từ chối (`400`, vi phạm `total >= min_order_amount`). | *Characteristics of the API* + *Prompt quality* |
| `TC_CPN_54` | `TC_CPN_EXT_02` | Boundary Value / State Transition (`FR-09` C2) | Biên ngày hết hạn: hôm nay (`today`) và ngày mai (`tomorrow`) | Admin tạo 2 mã hợp lệ: Mã A `EX54A_{{ts}}` có `expired_at = today` (`YYYY-MM-DD`), Mã B `EX54B_{{ts}}` có `expired_at = tomorrow` (`+1/+2 ngày`). User (`{{user_token}}`, `user_id` động) gọi `POST /api/apply-coupon` cho cả hai với đơn đủ ngưỡng. | Theo đúng câu chữ `FR-09` C2 (*"Ngày hiện tại phải **trước** `expired_at`"*): Mã B được áp dụng (`200`), Mã A bị từ chối (`400`). *(Nếu Mã A trả `200` → ghi nhận sai lệch biên `<=` vs `<` hoặc lệch múi giờ UTC/`+07:00`)*. | *Model limitations* |
| `TC_CPN_55` | `TC_CPN_EXT_03` | State Transition (`FR-09` C5) | Giới hạn lượt dùng `max_uses_per_user = 1` trên User cô lập | Đăng ký + login **1 user mới cô lập** (`{{user_token}}`, `{{user_id}}`, lịch sử = 0). Admin tạo `LIM55_{{ts}}` với `max_uses_per_user=1`.<br>**Pha A:** User apply lần 1 → apply tiếp lần 2.<br>**Pha B (nếu lần 2 vẫn `200`):** Thêm giỏ + `POST /api/checkout` → apply lại lần nữa. | Lần 1 thành công (`200`). Lần 2 (ngay tại Pha A nếu tính lượt ở apply, hoặc sau Checkout ở Pha B) phải bị từ chối (`400`) theo C5 (`used < max_uses_per_user`). Nếu sau Checkout vẫn dùng được → **Bug `FR-09` C5**. | *Prompt quality* + *Model limitations* |
| `TC_CPN_56` | `TC_CPN_EXT_04` | Security (`FR-12`, `SEC-03`) | Kiểm soát truy cập trên route `POST /api/coupons` (ngoài `/api/admin/coupons`) | Gửi `POST /api/coupons` (body hợp lệ `SEC56_{{ts}}`) lần lượt với: **(A)** Không token; **(B)** Token `test@eshop.com` (`role='user'`); **(C)** Token admin. Sau mỗi bước gọi `GET /api/coupons` kiểm tra bản ghi. | **(A)** & **(B):** Bắt buộc không `200`/`201` (bị chặn `401`/`403` **hoặc `404 Not Found`** nếu route alias không tồn tại) và `GET /api/coupons` không phát sinh `SEC56_{{ts}}`. **(C):** Chấp nhận `200`/`201` (nếu route tồn tại) **hoặc `404`** (nếu backend chỉ cài `/api/admin/coupons` theo `api_specification.md`). Không `500`. | *Characteristics of the API* |
| `TC_CPN_57` | `TC_CPN_EXT_05` | State Transition / Công thức (`FR-09`) | Công thức giảm giá loại `fixed` sau khi tạo | Admin tạo `FX57_{{ts}}` (`type="fixed"`, `discount_value=100000`, `min_order_amount=300000`, `expired_at="2099-12-31"`). User (`{{user_token}}`, `user_id` động) gọi `POST /api/apply-coupon` với `total_amount=450000`. | `200`: `discount_amount = 100000` (giảm cố định, không nhân theo `%`), `final_amount = 350000`. | *Model limitations* |
| `TC_CPN_58` | `TC_CPN_EXT_06` | Boundary / Spec Gap Observation (`human-review.md` Mục 3.4) | Mã `fixed` có `discount_value > total_amount` | Admin tạo `FX58_{{ts}}` (`type="fixed"`, `discount_value=600000`, `min_order_amount=0`, `expired_at="2099-12-31"`). User (`{{user_token}}`, `user_id` động) gọi `POST /api/apply-coupon` với `total_amount=500000`. | Không `500`. Quan sát & ghi nhận `discount_amount` và `final_amount` (`0` nếu có chặn sàn hay `-100000` nếu trừ thẳng theo công thức thô `FR-09` → Spec Gap / Business Risk). | *Model limitations* + *Characteristics of the API* |

---

## 2. Phân tích Chi tiết: Vì sao AI bỏ sót các Test Case này? (Mục 6.3)

1. **`TC_CPN_53` (Biên ngưỡng đơn hàng `>= min_order_amount` tại bước áp dụng):**
   * *Nguyên nhân (`Characteristics of the API` & `Prompt quality`):* `POST /api/admin/coupons` lưu trữ cấu hình (`min_order_amount`), còn logic kiểm tra ngưỡng lại nằm ở `POST /api/apply-coupon`. Ở Bước 3 State Transitions, AI chỉ kiểm chứng một kịch bản tích hợp mẫu (`TC_CPN_31`: `500000 > 300000`) mà không quay lại áp dụng kỹ thuật BVA (`300000` và `299999`) lên cặp endpoint Tạo–Áp dụng do prompt Generate tập trung chính vào validation đầu vào khi tạo.
2. **`TC_CPN_54` (Biên ngày hiện tại `today` vs `tomorrow` theo `FR-09` C2):**
   * *Nguyên nhân (`Model limitations`):* Với ràng buộc ngày hết hạn, AI có xu hướng chọn các giá trị cách biệt xa an toàn (`"2099-12-31"` cho hợp lệ và `"2020-01-01"` cho hết hạn như `TC_CPN_37`) thay vì đặt biên ranh giới động quanh ngày chạy thực tế (`today` vs `tomorrow`), nên bỏ sót lỗi off-by-one giữa so sánh chặt `<` (*"trước `expired_at`"*) và `<=` cũng như sai lệch múi giờ UTC vs local.
3. **`TC_CPN_55` (Vòng đời đếm lượt dùng `max_uses_per_user = 1` và điểm ghi nhận lượt):**
   * *Nguyên nhân (`Prompt quality` & `Model limitations`):* AI đã tách bạch `max_uses_per_user >= 1` là một con số đầu vào hợp lệ khi tạo (`TC_CPN_25`), nhưng không suy luận tiếp đến hành vi thực thi trạng thái `coupon_usage` qua nhiều lượt sử dụng liên tiếp (`apply` lần 1 → `apply` lần 2 / `checkout`) và khoảng trống spec về thời điểm ghi nhận lượt dùng.
4. **`TC_CPN_56` (Kiểm soát phân quyền trên route thay thế `POST /api/coupons`):**
   * *Nguyên nhân (`Characteristics of the API`):* Khi đọc tài liệu, AI lấy endpoint mục tiêu duy nhất `POST /api/admin/coupons` từ `api_specification.md` Mục 6.4 để sinh bộ 52 test cases, nên bỏ sót câu liệt kê ở `README.md` (`FR-12`) có nhắc cả đường dẫn không tiền tố `/admin` (`POST/PUT/DELETE /api/coupons`). Trên thực tế đây là điểm kiểm tra cross-spec quan trọng để phát hiện backdoor/alias route bị quên gắn middleware `requireAdmin`.
5. **`TC_CPN_57` & `TC_CPN_58` (Kiểm chứng công thức `fixed` và trường hợp `fixed > total_amount`):**
   * *Nguyên nhân (`Model limitations` & `Characteristics of the API`):* Dù ở Bước 2 AI có sinh mẫu tạo coupon loại `fixed` (`TC_CPN_02`), đến Bước 3 kiểm chứng hậu điều kiện ở `POST /api/apply-coupon` AI chỉ viết 1 ca (`TC_CPN_31`) dùng `type = "percent"`, nên hoàn toàn bỏ sót cả trường hợp chuẩn (`fixed` không nhân `%`) lẫn tình huống ngoại biên `fixed > total_amount` làm âm tiền thanh toán.

---

## 3. Tổng kết Bộ Test Suite Cuối cùng cho API 3 (`POST /api/admin/coupons`)

* **AI Generated (Bước 1–5):** 52 test cases (`TC_CPN_01` → `TC_CPN_52`)
  * Kết quả Audit: `37 VALID` | `0 INVALID` | `15 INCOMPLETE` (đã rà soát & chốt Oracle theo đúng `README.md` tại `07-audit-review.md`)
* **Human Extended (Mục 6.3, từ `human-review.md`):** 6 test cases (`TC_CPN_53` → `TC_CPN_58`)
* **Tổng test suite sẵn sàng cho giai đoạn Execute:** **58 test cases** (`TC_CPN_01` → `TC_CPN_58`, cộng với tách các biến thể của `TC_CPN_09`, `12`, `16`, `20`, `22`, `26`, `46` khi thực thi tự động trên Postman/Newman).
