# API 2 (`POST /api/checkout`) — Giai đoạn 3: Mở rộng Test Suite (Extend)

- **API:** `POST http://localhost:3000/api/checkout` (`FR-08`)
- **Cơ sở mở rộng:** Chuẩn hóa từ 5 test cases tự thiết kế của sinh viên trong `extended-testcase.md` (`TC_CHK_47` → `TC_CHK_51`), sau khi rà soát loại bỏ giả định `stock=0` không có trong `README.md` ở `TC_CHK_49`.
- **Tổng số test cases mở rộng:** **5 test cases** (`TC_CHK_47` → `TC_CHK_51`, đạt yêu cầu ≥ 5 test cases/API, tập trung mạnh vào State Transitions & Security).

---

## 1. Bảng 5 Test Cases Tự Mở rộng (Sau khi chuẩn hóa theo `README.md`)

| ID | ID gốc | Nhóm kỹ thuật | Tiêu đề Test Case | Tóm tắt Input / Kịch bản | Kết quả kỳ vọng (Sau Audit theo `README.md`) | Phân loại nguyên nhân AI bỏ sót |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC_CHK_47` | `TC_CHK_ST_10` | State Transition (Race Condition) | Hai request Checkout đồng thời (double-submit) | Giỏ có SP `4000000` → bắn song song 2 request `POST /api/checkout` (`Promise.all`) → kiểm tra `my-orders` & `GET /api/cart` | Chỉ **1** request thành công (`200`/`201`), request còn lại bị chặn (`400`); `my-orders` chỉ tăng đúng **1** đơn mới, giỏ rỗng. | *Model limitations* |
| `TC_CHK_48` | `TC_CHK_ST_11` | State Transition (Data Consistency) | Giá SP thay đổi sau khi thêm vào giỏ, trước khi Checkout | Thêm SP `id=5` (`4000000`) vào giỏ → Admin `PUT /api/products/5` đổi giá mới (`5000000`) → User checkout → kiểm tra `my-orders` | *(Inferred consistency)*: `total_amount` khớp **1** nguồn nhất quán (`5000000` giá DB hiện tại hoặc `4000000` giá lúc thêm giỏ), không `500`, không tính sai tổng. | *Characteristics of the API* + *Prompt quality* |
| `TC_CHK_49` | `TC_CHK_ST_12` | State Transition (Stale Cart Reference) | Checkout khi SP trong giỏ đã bị Admin xóa (`DELETE /api/products/:id`) *(đã bỏ `stock=0` vì `FR-15` không có tồn kho)* | Thêm SP mới tạo vào giỏ → Admin gọi `DELETE /api/products/:id` → User checkout → `GET /api/cart` | Trả `400` báo sản phẩm không còn tồn tại (**không `500`** do null reference), không tạo đơn hàng mồ côi, giữ nguyên giỏ hoặc thông báo rõ ràng. | *Characteristics of the API* + *Model limitations* |
| `TC_CHK_50` | `TC_CHK_DP_22` | Boundary Value (Numeric Upper/Scientific) | `total_amount` ở biên số học cực lớn & ký pháp khoa học | Giỏ `4000000`; lần lượt gửi `9007199254740991`, `1e308`, `1e-7` | `400` hoặc bỏ qua & tự tính `4000000` qua `my-orders`; không `500`, không tràn số/`NaN`/lưu giá trị client gửi. | *Model limitations* |
| `TC_CHK_51` | `TC_CHK_SEC_13` | Security (Custom Header Injection / IDOR) | Header `X-Student-Id` sai / thiếu / chứa SQLi | (a) `X-Student-Id: 99999999` + JWT User; (b) bỏ header `X-Student-Id`; (c) `X-Student-Id: ' OR 1=1 --` | Kết quả checkout hoàn toàn không phụ thuộc header này (`user_id` lấy từ JWT); không `500`, không lộ lỗi SQL. | *Prompt quality* + *Characteristics of the API* |

---

## 2. Phân tích Chi tiết: Vì sao AI bỏ sót các Test Case này? (Mục 6.3)

1. **`TC_CHK_47` (Race condition khi double-submit đồng thời):**
   * *Nguyên nhân (`Model limitations`):* AI khi thiết kế State Transitions ở Bước 3 mặc định tư duy theo chuỗi thời gian tuần tự (`request 1 xong → request 2 mới gửi` như `TC_CHK_24`), thường bỏ sót lỗi concurrency/TOCTOU khi 2 request đến song song trước khi giỏ hàng kịp xóa.
2. **`TC_CHK_48` (Giá sản phẩm thay đổi giữa lúc thêm giỏ và lúc checkout):**
   * *Nguyên nhân (`Characteristics of the API` & `Prompt quality`):* Luồng nghiệp vụ chuẩn của `FR-08` trong đặc tả mô tả đơn giản từ giỏ tới thanh toán mà không đề cập sự kiện Admin sửa giá (`FR-15`) xen ngang giữa phiên, và prompt Bước 3 chỉ tập trung vào trạng thái giỏ/đơn nên AI không xét tương tác chéo với Admin Product CRUD.
3. **`TC_CHK_49` (Sản phẩm trong giỏ đã bị Admin xóa trước khi checkout):**
   * *Nguyên nhân (`Characteristics of the API` & `Model limitations`):* Tương tự `TC_CHK_48`, đây là trạng thái tham chiếu hỏng (dangling reference) phát sinh từ tương tác giữa Pool B (Cart/Checkout) và Pool C (Admin `DELETE /api/products/:id`), vượt ngoài phạm vi trạng thái cục bộ của riêng endpoint `/api/checkout` mà AI mô hình hóa.
4. **`TC_CHK_50` (Biên số học lớn `MAX_SAFE_INTEGER`, `1e308`, `1e-7`):**
   * *Nguyên nhân (`Model limitations`):* Với trường tiền tệ `total_amount`, AI thường chỉ lấy biên dưới (`0`, `-1`) và một số thực đơn giản (`100.5`), bỏ sót các biên tràn số IEEE 754 / JSON number trong JavaScript (`Number.MAX_SAFE_INTEGER`, `1e308`, `1e-7`).
5. **`TC_CHK_51` (Kiểm thử bảo mật ngược lên custom header `X-Student-Id`):**
   * *Nguyên nhân (`Prompt quality` & `Characteristics of the API`):* Trong toàn bộ quy trình Generate, AI xem `X-Student-Id: 23120183` như một cấu hình tĩnh bắt buộc của bài tập (`TC_CHK_46` chỉ test trường hợp hợp lệ) chứ không đặt giả thuyết phòng thủ xem server có vô tình dùng header đó cho định danh hay nối chuỗi SQL hay không.

---

## 3. Tổng kết Bộ Test Suite Cuối cùng cho API 2 (`POST /api/checkout`)

* **AI Generated (Bước 1–5):** 46 test cases (`TC_CHK_01` → `TC_CHK_46`)
  * Kết quả Audit: `34 VALID` | `0 INVALID` | `12 INCOMPLETE` (đã hiệu chỉnh dứt khoát tại `07-audit-review.md`)
* **Human Extended (Mục 6.3):** 5 test cases (`TC_CHK_47` → `TC_CHK_51`, gồm 3 State Transitions, 1 BVA, 1 Security)
* **Tổng test suite sẵn sàng cho giai đoạn Execute:** **51 test cases** (`TC_CHK_01` → `TC_CHK_51`, với `TC_CHK_50` tách 3 biến thể số học khi chạy Postman/Newman và `TC_CHK_47` chạy kèm script kiểm tra concurrency song song).
