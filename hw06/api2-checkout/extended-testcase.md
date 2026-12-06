## Bảng Tổng hợp 5 Test Cases Bổ sung

| ID mới | ID gốc | Nhóm kỹ thuật | Tiêu đề Test Case | Tóm tắt Input / Bước thực hiện | Kết quả kỳ vọng (Theo Spec & SRS) | Audit Status *(Chờ Review)* |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC_CHK_47` | `TC_CHK_ST_10` | State Transition (Race Condition) | Hai request Checkout đồng thời (double-submit) | Giỏ có SP `4000000` → gửi 2 `POST /api/checkout` song song (cùng token, cùng body) → `GET /api/orders/my-orders` & `GET /api/cart` | Chỉ **1** request thành công (`200`/`201`), request còn lại `400`; `my-orders` có đúng 1 đơn mới, giỏ rỗng | `PENDING` |
| `TC_CHK_48` | `TC_CHK_ST_11` | State Transition (Toàn vẹn dữ liệu) | Giá SP thay đổi sau khi thêm vào giỏ, trước khi Checkout | Thêm SP `id=5` vào giỏ → Admin `PUT /api/products/5` đổi giá → User checkout → kiểm tra `my-orders` | `total_amount` khớp **một** nguồn giá nhất quán (giá hiện tại trong DB hoặc giá lúc thêm giỏ, theo spec); không tính lai hai giá | `PENDING` |
| `TC_CHK_49` | `TC_CHK_ST_12` | State Transition / Domain Partition | Checkout khi SP trong giỏ đã bị xóa hoặc hết hàng | Thêm SP vào giỏ → Admin xóa SP (hoặc `stock=0`) → User checkout → `GET /api/cart` | `400` kèm JSON lỗi rõ ràng, không `500`; không tạo đơn có dòng hàng mồ côi; giỏ không bị xóa khi checkout lỗi | `PENDING` |
| `TC_CHK_50` | `TC_CHK_DP_22` | Boundary Value | `total_amount` ở biên số học cực lớn / đặc biệt | Giỏ `4000000`; lần lượt gửi `total_amount` = `9007199254740991`, `1e308`, `1e-7` | `400` hoặc bỏ qua & lưu `4000000`; không `500`, không lưu giá trị client gửi, không tràn số / `NaN` | `PENDING` |
| `TC_CHK_51` | `TC_CHK_SEC_13` | Security (Header) | `X-Student-Id` sai / thiếu không được ảnh hưởng quyền & kết quả Checkout | (a) `X-Student-Id: 99999999` + JWT hợp lệ; (b) bỏ header `X-Student-Id`; (c) giá trị `' OR 1=1 --` | Kết quả không phụ thuộc header này (`user_id` lấy từ JWT, không đổi); không `500`, không lộ lỗi SQL | `PENDING` |

---

## Chi tiết & Lý do Bổ sung

### `TC_CHK_47` — Double-submit đồng thời
- **Tiền điều kiện:** User đăng nhập, giỏ có SP tổng `4000000`.
- **Khoảng trống:** `TC_CHK_24` chỉ kiểm tra checkout **tuần tự**. Race condition (bấm 2 lần, retry mạng) có thể tạo đơn trùng nếu việc tạo đơn và xóa giỏ không nằm trong cùng một transaction.
- **Ghi chú thực thi:** Cần công cụ gửi song song (`Promise.all` trong Newman, k6, hoặc Python `asyncio`). Kết quả có thể không tái hiện ổn định, nên chạy lặp nhiều lần.

### `TC_CHK_48` — Giá thay đổi giữa giỏ và checkout
- **Tiền điều kiện:** Có tài khoản Admin và API sửa sản phẩm.
- **Khoảng trống:** Mục 6.4 của file phân tích nêu rủi ro tương tác chéo giữa giỏ hàng và bảng `products`; chưa TC nào kiểm tra việc giá đổi giữa hai bước.
- **Ghi chú Audit:** `README.md` không nêu rõ hành vi này. Nếu spec im lặng, ghi là **"kỳ vọng suy luận"** thay vì khẳng định, và ghi nhận hành vi thực tế vào báo cáo.

### `TC_CHK_49` — SP trong giỏ không còn hợp lệ
- **Tiền điều kiện:** Có tài khoản Admin và API xóa SP / cập nhật tồn kho.
- **Khoảng trống:** Chưa có TC cho dữ liệu giỏ hàng "cũ" (stale) tham chiếu SP không còn tồn tại; đây là nguồn lỗi `500` phổ biến do join trả về `null`.
- **Ghi chú Audit:** Đối chiếu quy tắc tồn kho trong `README.md` trước khi chốt kết quả kỳ vọng.

### `TC_CHK_50` — Biên trên & số dạng khoa học
- **Khoảng trống:** `TC_CHK_06` – `TC_CHK_12` mới phủ biên dưới (`0`, `-1`), số thập phân và sai kiểu. Biên **trên** và số dạng khoa học chưa được kiểm tra.
- **Ghi chú:** Có thể tách thành 3 sub-case (`MAX_SAFE_INTEGER`, `1e308`, `1e-7`) khi thực thi.

### `TC_CHK_51` — Header `X-Student-Id` bất thường
- **Khoảng trống:** `TC_CHK_46` chỉ kiểm tra trường hợp header **đúng**. Chưa kiểm tra header này có bị dùng làm định danh hoặc đưa vào truy vấn hay không (rủi ro IDOR và injection qua header).
