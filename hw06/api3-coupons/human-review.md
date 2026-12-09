## 1. Khoảng trống so với bộ 52 test case hiện có

- `FR-09` (C2, C3, C5) mới được phủ sơ lược: chỉ có `TC_CPN_31` (apply 20%, không có biên) và `TC_CPN_37` (hết hạn năm 2020).
- `FR-12` liệt kê cả `POST/PUT/DELETE /api/coupons` (route không có `/admin`), nhưng suite chỉ test `/api/admin/coupons`.
- Công thức loại `fixed` của `FR-09` chưa được kiểm chứng (`TC_CPN_31` chỉ kiểm `percent`).

---

## 2. Bảng 5 Test Case bổ sung

| ID mới | Nhóm kỹ thuật | Tiêu đề Test Case | Tóm tắt Input / Bước thực hiện | Kết quả kỳ vọng (Theo README) | Căn cứ | Audit Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC_CPN_53` | Boundary Value / State Transition | Biên ngưỡng đơn hàng của mã vừa tạo (`>=`) | Admin tạo `BV53_{{ts}}`: `type="percent"`, `discount_value=10`, `min_order_amount=300000`, `expired_at="2099-12-31"`. User apply với `total=300000`, sau đó `total=299999`. | `300000` được áp dụng: `discount_amount=30000`, `final_amount=270000`. `299999` bị từ chối (`400`). | `FR-09` C3: tổng đơn `>=` `min_order_amount` | `PENDING` |
| `TC_CPN_54` | Boundary Value / State Transition | Biên ngày hết hạn: hôm nay và ngày mai | Admin tạo 2 mã hợp lệ: mã A `expired_at` = ngày hiện tại, mã B `expired_at` = ngày mai. User apply cả hai với đơn đủ ngưỡng. | Mã A bị từ chối. Mã B được áp dụng. | `FR-09` C2: ngày hiện tại phải **trước** `expired_at` (so sánh chặt) | `PENDING` |
| `TC_CPN_55` | State Transition | Giới hạn lượt dùng `max_uses_per_user=1` | Admin tạo mã có `max_uses_per_user=1`. User dùng mã lần 1 (apply, và checkout nếu lượt chỉ được ghi nhận khi đặt hàng). Dùng lần 2. | Lần 1 thành công. Lần 2 bị từ chối vì số lần đã dùng không còn `< max_uses_per_user`. | `FR-09` C5; `FR-17` (`max_uses_per_user >= 1`) | `PENDING` |
| `TC_CPN_56` | Security (`SEC-03`, `FR-12`) | Phân quyền trên route thay thế `/api/coupons` | `POST /api/coupons` (body hợp lệ) lần lượt với: không token, token `test@eshop.com`, token admin. Sau đó `GET /api/coupons` kiểm tra bản ghi. | Không token: `401`. Token user: `403`, không tạo bản ghi. Token admin: được phép tạo. | `FR-12`: `POST/PUT/DELETE /api/coupons` yêu cầu JWT và `role='admin'`; `SEC-03` | `PENDING` |
| `TC_CPN_57` | State Transition / Công thức | Công thức loại `fixed` sau khi tạo | Admin tạo `FX57_{{ts}}`: `type="fixed"`, `discount_value=100000`, `min_order_amount=300000`. User apply với `total=450000`. | `discount_amount=100000` (không nhân theo %), `final_amount=350000`. | `FR-09`: `fixed` thì `discount_amount = discount_value` | `PENDING` |

---

## 3. Lưu ý cho bước Audit

1. **`TC_CPN_55`:** README không nói rõ lượt dùng được ghi nhận lúc apply hay lúc checkout. Cần xác nhận hành vi thực tế để chốt bước thực hiện.
2. **`TC_CPN_54`:** nếu `expired_at` được lưu dạng ngày (`YYYY-MM-DD`), mã hết hạn "hôm nay" có thể bị coi là còn hạn đến hết ngày. Hành vi này lệch câu chữ README ("trước `expired_at`") và là ứng viên phát hiện lỗi.
3. **Kỳ vọng của test hiện có đi xa hơn README:**
   - `TC_CPN_34` (từ chối mã trùng khác hoa/thường): README chỉ ghi `code` "duy nhất".
   - `TC_CPN_17` (`percent > 100`): README không đặt trần 100.
   - Nên hạ thành "kiểm tra hành vi, ghi nhận kết quả" thay vì khẳng định `400`.
4. **Rủi ro ngoài phạm vi 5 test này:** README không quy định `final_amount` khi `fixed` lớn hơn tổng đơn; có thể thêm test quan sát hành vi này.