# API 2 (`POST /api/checkout`) — Giai đoạn 2: Audit & Human Review

- **API:** `POST http://localhost:3000/api/checkout` (`FR-08`)
- **Nguyên tắc Audit (Test Oracle) theo chuẩn `README.md` (tương tự API 1):**
  1. **`README.md` là nguồn chân lý (Source of Truth)** kết hợp contract request trong `api_specification.md` (Mục 4.3).
  2. **Không tự bịa giới hạn hoặc thuộc tính không có trong `README.md`:**
     - `shipping_address`: không giới hạn độ dài tối thiểu/tối đa.
     - Sản phẩm (`FR-15`): không có thuộc tính tồn kho (`stock`).
  3. **Quy tắc cốt lõi `FR-08`:** *"Tổng tiền thanh toán được tính tự động từ giỏ hàng... Backend phải tự tính lại tổng tiền; không chấp nhận giá trị `total_amount` do client gửi lên."* Mọi trường hợp chỉnh sửa/sai lệch `total_amount` có thể được xử lý bằng **từ chối (`400`) HOẶC bỏ qua giá trị client và tính đúng `4000000` từ giỏ hàng** — và **bắt buộc kiểm chứng bằng `GET /api/orders/my-orders`**, tuyệt đối không được lưu giá trị giả mạo.
  4. **Status thành công:** Vì `api_specification.md` Mục 4.3 không ghi rõ `200` hay `201`, chấp nhận `200` hoặc `201` (`2xx`).

---

## 1. Thống kê Kết quả Audit (46 Test Cases AI Sinh)

| Nhãn Audit | Số lượng | Tỷ lệ | Danh sách ID |
| :--- | :---: | :---: | :--- |
| **`VALID`** | **34** | 73.9% | `TC_CHK_01`, `TC_CHK_03`, `TC_CHK_13`–`39`, `TC_CHK_41`–`42`, `TC_CHK_44`–`46` |
| **`INVALID`** | **0** | 0% | *(Không có case tự bịa max length nhờ đã rút kinh nghiệm từ API 1)* |
| **`INCOMPLETE`** | **12** | 26.1% | `TC_CHK_02`, `TC_CHK_04`, `TC_CHK_05`–`12`, `TC_CHK_40`, `TC_CHK_43` |
| **Tổng cộng** | **46** | **100%** | `TC_CHK_01` → `TC_CHK_46` |

---

## 2. Chi tiết Chỉnh sửa 12 Test Cases `INCOMPLETE`

| ID | Nhãn Audit | Lý do sai / thiếu khi đối chiếu `README.md` & `api_specification.md` | Bản sửa chốt làm Test Oracle cuối cùng |
| :--- | :---: | :--- | :--- |
| `TC_CHK_02` | `INCOMPLETE` | Kỳ vọng *"lưu đúng `8000000` & UTF-8"* nhưng thiếu bước gọi `GET /api/orders/my-orders` để kiểm chứng dữ liệu thực sự đã lưu. | Bổ sung bước gọi `GET /api/orders/my-orders` sau checkout để assert `total_amount === 8000000` và `shipping_address` giữ nguyên tiếng Việt UTF-8. |
| `TC_CHK_04` | `INCOMPLETE` | Kỳ vọng *"không cắt/lưu đủ 300 ký tự"* nhưng chưa có bước đọc lại đơn hàng để kiểm chứng chuỗi 300 ký tự không bị cắt. | Bổ sung bước `GET /api/orders/my-orders` xác minh `shipping_address.length === 300`. |
| `TC_CHK_05` | `INCOMPLETE` | Viết kỳ vọng mơ hồ (*"tự tính `4000000` (`200`) hoặc `400` nếu bắt buộc"*). | Bám sát `README.md` (`FR-08`): Backend phải tự tính lại từ giỏ hàng, không lệ thuộc `total_amount` từ client → chốt kỳ vọng **`200`/`201`** kèm kiểm tra `GET /api/orders/my-orders` có `total_amount === 4000000`. |
| `TC_CHK_06` | `INCOMPLETE` | `total_amount = 0`: cho phép `400` hoặc tự tính `4000000` nhưng thiếu bước gọi `GET /api/orders/my-orders` kiểm chứng khi trả `200`/`201`. | Bổ sung nhánh kiểm chứng: nếu `200`/`201`, bắt buộc gọi `GET /api/orders/my-orders` xác nhận `order.total_amount === 4000000` (cấm lưu `0`). |
| `TC_CHK_07` | `INCOMPLETE` | `total_amount = -1`: thiếu bước `GET /api/orders/my-orders` xác nhận khi server chọn bỏ qua `-1`. | Tương tự `TC_CHK_06`: trả `400` hoặc `200`/`201` kèm `order.total_amount === 4000000` qua `GET /api/orders/my-orders`. |
| `TC_CHK_08` | `INCOMPLETE` | `total_amount = -500000`: chỉ cho phép `400`, mâu thuẫn với cách xử lý cho phép tự tính lại theo `FR-08` như `TC_CHK_06`/`07`, và thiếu bước verify đơn hàng. | Đồng nhất theo `FR-08`: trả `400` **HOẶC** `200`/`201` với `order.total_amount === 4000000` qua `GET /api/orders/my-orders` (cấm lưu `-500000`). |
| `TC_CHK_09` | `INCOMPLETE` | `total_amount = 100.5`: thiếu bước `GET /api/orders/my-orders` khi server tự tính lại. | Bổ sung bước `GET /api/orders/my-orders` xác nhận `order.total_amount === 4000000` (cấm lưu `100.5`). |
| `TC_CHK_10` | `INCOMPLETE` | `total_amount = "abc"` / `null`: thiếu bước `GET /api/orders/my-orders` kiểm chứng giá trị lưu. | Bổ sung bước `GET /api/orders/my-orders` xác nhận `order.total_amount === 4000000` nếu server bỏ qua `total_amount` client. |
| `TC_CHK_11` | `INCOMPLETE` | `total_amount = "4000000"`: thiếu bước verify giá trị lưu dạng số `4000000` qua `GET /api/orders/my-orders`. | Bổ sung bước kiểm tra `typeof order.total_amount === "number"` và `=== 4000000` khi checkout thành công. |
| `TC_CHK_12` | `INCOMPLETE` | `total_amount = 1`: thiếu bước `GET /api/orders/my-orders` xác minh đơn không bị lưu giá `1`. | Bổ sung bước `GET /api/orders/my-orders` kiểm tra `order.total_amount === 4000000` nếu server trả `200`/`201`. |
| `TC_CHK_40` | `INCOMPLETE` | `SEC-04` XSS ở `shipping_address`: `04-security.md` viết chung chung (*"kiểm tra xem API có từ chối/sanitize..."*) chưa có điều kiện assert rõ ràng. | Chốt tiêu chí tại tầng API: không `500`, gọi `GET /api/orders/my-orders` (và `GET /api/admin/orders`) xác minh `shipping_address` không trả raw `<script>` chưa sanitize/reject (`FR-18`). |
| `TC_CHK_43` | `INCOMPLETE` | `05-schema-validation.md` có mâu thuẫn nội tại: JSON Schema chỉ đặt `required: ["message"]` trong khi bảng test case đòi cả `id`/`orderId`, mà `api_specification.md` Mục 4.3 không quy định tên field trả về. | Sửa Schema thành: bắt buộc là JSON object chứa `message` (`string` non-empty), `Content-Type: application/json`, nếu có `id`/`orderId` thì phải là integer ≥ 1, và cấm lộ field nhạy cảm (`password`, `SECRET_KEY`). |

---

## 3. Bảng Audit Đầy đủ 46 Test Cases AI Sinh (`TC_CHK_01` – `TC_CHK_46`)

| ID | Nhóm | Tiêu đề Test Case | Audit Status | Lý do đánh giá & Điều chỉnh |
| :--- | :--- | :--- | :---: | :--- |
| `TC_CHK_01` | Domain Partition | Checkout hợp lệ 1 SP & địa chỉ ASCII | `VALID` | Đúng `FR-08` & `api_specification.md`. |
| `TC_CHK_02` | Domain Partition | Checkout `qty=2` (`8000000`) & địa chỉ UTF-8 | `INCOMPLETE` | Bổ sung `GET /api/orders/my-orders` verify `8000000` & UTF-8. |
| `TC_CHK_03` | Domain Partition | `shipping_address` ngắn `"Q1"` | `VALID` | Đúng nguyên tắc `README.md` không đặt min length. |
| `TC_CHK_04` | Domain Partition | `shipping_address` dài 300 ký tự | `INCOMPLETE` | Bổ sung `GET /api/orders/my-orders` verify đủ 300 ký tự. |
| `TC_CHK_05` | Domain Partition | Thiếu khóa `total_amount` | `INCOMPLETE` | Chốt kỳ vọng `200`/`201` + backend tự tính `4000000` theo `FR-08`. |
| `TC_CHK_06` | Boundary Value | `total_amount = 0` | `INCOMPLETE` | Bổ sung verify `GET /api/orders/my-orders` cấm lưu `0`. |
| `TC_CHK_07` | Boundary Value | `total_amount = -1` | `INCOMPLETE` | Bổ sung verify `GET /api/orders/my-orders` cấm lưu `-1`. |
| `TC_CHK_08` | Domain Partition | `total_amount = -500000` | `INCOMPLETE` | Cho phép `400` hoặc tự tính `4000000` + verify `my-orders`. |
| `TC_CHK_09` | Domain Partition | `total_amount = 100.5` | `INCOMPLETE` | Bổ sung verify `GET /api/orders/my-orders` cấm lưu `100.5`. |
| `TC_CHK_10` | Domain Partition | `total_amount` sai kiểu (`"abc"` / `null`) | `INCOMPLETE` | Bổ sung verify `GET /api/orders/my-orders` nếu `200`/`201`. |
| `TC_CHK_11` | Domain Partition | `total_amount` chuỗi số `"4000000"` | `INCOMPLETE` | Bổ sung kiểm tra `typeof === "number"` ở đơn hàng tạo ra. |
| `TC_CHK_12` | Domain Partition | `total_amount = 1` không khớp giỏ `4000000` | `INCOMPLETE` | Bổ sung verify `GET /api/orders/my-orders` cấm lưu `1`. |
| `TC_CHK_13` | Domain Partition | Thiếu `shipping_address` | `VALID` | Đúng `FR-08` (địa chỉ giao hàng bắt buộc) → `400`. |
| `TC_CHK_14` | Boundary Value | `shipping_address = ""` | `VALID` | Địa chỉ rỗng không hợp lệ → `400`. |
| `TC_CHK_15` | Domain Partition | `shipping_address = "   "` | `VALID` | Chuỗi toàn khoảng trắng không hợp lệ → `400`. |
| `TC_CHK_16` | Domain Partition | `shipping_address = null` | `VALID` | Giá trị `null` không hợp lệ → `400`. |
| `TC_CHK_17` | Domain Partition | `shipping_address` sai kiểu (`12345`) | `VALID` | Sai kiểu `string` → `400`. |
| `TC_CHK_18` | Domain Partition | Body JSON rỗng `{}` | `VALID` | Thiếu dữ liệu bắt buộc → `400`. |
| `TC_CHK_19` | Domain Partition | Malformed JSON | `VALID` | Trả `400`, không `500`. |
| `TC_CHK_20` | Domain Partition | Body JSON là Array `[]` | `VALID` | Trả `400`, không `500`. |
| `TC_CHK_21` | Domain Partition | Body JSON nguyên thủy (`"hello"`/`null`/`123`) | `VALID` | Trả `400`, không `500`. |
| `TC_CHK_22` | State Transition | Checkout khi giỏ hàng trống | `VALID` | Đúng `FR-08`: giỏ trống không thể checkout (`400`). |
| `TC_CHK_23` | State Transition | Checkout tạo đơn `pending` & xóa sạch giỏ | `VALID` | Đúng `FR-08` + `FR-10`, có verify `GET /api/cart` và `my-orders`. |
| `TC_CHK_24` | State Transition | Double Checkout tuần tự ngay sau lần 1 | `VALID` | Giỏ đã xóa ở lần 1 nên lần 2 phải bị từ chối `400`. |
| `TC_CHK_25` | State Transition | Gộp số lượng SP trùng (`FR-07`) vào Checkout | `VALID` | Đúng quy tắc gộp dòng `FR-07` (`1 + 2 = 3`) & tổng tiền `FR-08`. |
| `TC_CHK_26` | State Transition | Hủy đơn `pending` → `canceled` (Final State) | `VALID` | Đúng hoàn toàn State Machine `FR-10`. |
| `TC_CHK_27` | State Transition | Quy tắc hủy `confirmed` (OK) vs `shipping` (cấm) | `VALID` | Đúng hoàn toàn quy tắc hủy theo `FR-10`. |
| `TC_CHK_28` | State Transition | Checkout thất bại giữ nguyên giỏ hàng | `VALID` | Đúng `FR-08` (chỉ xóa giỏ khi thanh toán **thành công**). |
| `TC_CHK_29` | State Transition | Cô lập giỏ hàng giữa User A và User B | `VALID` | Kiểm chứng tách biệt session/cart theo JWT user. |
| `TC_CHK_30` | State Transition | Checkout đơn mới độc lập sau khi hủy đơn cũ | `VALID` | Đảm bảo trạng thái các đơn không ảnh hưởng chéo nhau. |
| `TC_CHK_31` | Security (`SEC-02`) | Không có header `Authorization` | `VALID` | Đúng `FR-08` & `SEC-02` → `401`. |
| `TC_CHK_32` | Security (`SEC-02`) | Header `Authorization` sai định dạng | `VALID` | Đúng `SEC-02` → `401`/`403`. |
| `TC_CHK_33` | Security (`SEC-02`) | JWT giả mạo chữ ký | `VALID` | Đúng `SEC-02` → `403`/`401`. |
| `TC_CHK_34` | Security (`SEC-02`) | JWT với `alg: "none"` | `VALID` | Đúng `SEC-02` chống tấn công unsigned JWT. |
| `TC_CHK_35` | Security (`FR-08`) | Client Price Tampering (`total_amount = 1000`) | `VALID` | Đúng trọng tâm bảo mật `FR-08`, có bước check `my-orders`. |
| `TC_CHK_36` | Security (`FR-08`) | Cart Price Tampering (`price = 1` cho SP `id=5`) | `VALID` | Kiểm chứng tin cậy giá DB thay vì giá client gửi lên giỏ. |
| `TC_CHK_37` | Security (IDOR) | Mass assignment `"user_id": 1` | `VALID` | Có bước verify đơn gắn đúng `user_id` của người gọi (hoặc `400`). |
| `TC_CHK_38` | Security (`FR-10`) | Mass assignment `"status": "delivered"` | `VALID` | Ngăn nhảy cóc state machine & làm giả doanh thu `FR-13`. |
| `TC_CHK_39` | Security (IDOR) | User B xem / hủy đơn vừa tạo của User A | `VALID` | Đúng `FR-11` (chỉ xem/thao tác đơn của chính mình). |
| `TC_CHK_40` | Security (`SEC-04`) | Stored XSS trong `shipping_address` | `INCOMPLETE` | Chốt assert rõ: không `500`, response `/api/orders/my-orders` & `/api/admin/orders` không trả raw `<script>`. |
| `TC_CHK_41` | Security (`SEC-05`) | SQLi trong `shipping_address` (`DROP TABLE orders`) | `VALID` | Đúng `SEC-05`, có bước kiểm tra bảng `orders` nguyên vẹn. |
| `TC_CHK_42` | Security | Type/Object Injection (`$gt`, `$ne`) | `VALID` | Kiểm tra `400`, không `500`, không lộ stack trace. |
| `TC_CHK_43` | Schema Validation | Response Schema `POST /api/checkout` | `INCOMPLETE` | Sửa mâu thuẫn giữa JSON schema (`required: ["message"]`) và bảng TC; bỏ ép cứng field `orderId` chưa có trong spec. |
| `TC_CHK_44` | Schema Validation | Schema đối tượng đơn hàng ở `my-orders` | `VALID` | Khớp cấu trúc bảng `orders` (`database.js`) & `FR-10`, `FR-11`. |
| `TC_CHK_45` | Schema Validation | Error Response JSON Schema (`400`/`401`) | `VALID` | Đảm bảo lỗi trả JSON sạch, không HTML/stack trace. |
| `TC_CHK_46` | Schema Validation | Tương thích `Authorization` & `X-Student-Id` | `VALID` | Đúng yêu cầu HW06. |

---

## 4. Review 5 Test Cases Mở rộng do Sinh viên Tự bổ sung (`extended-testcase.md`)

| ID | Đánh giá theo `README.md` | Nhận xét & Điều chỉnh cho bước Extend |
| :--- | :---: | :--- |
| `TC_CHK_47` | **`VALID`** | Rất tốt (Race condition double-submit song song). Cần chạy bằng script bất đồng bộ (`Promise.all`) ngoài Newman tuần tự khi Execute. |
| `TC_CHK_48` | **`INCOMPLETE` (Spec Implied)** | Ý tưởng rất hay (giá đổi giữa lúc thêm giỏ và lúc checkout). Đúng như ghi chú của bạn: `README.md` không quy định khóa giá nên ghi rõ đây là *inferred consistency check* (giá đơn phải khớp 1 nguồn nhất quán: `new_price` hoặc `4000000`, không lỗi `500`/lai ghép). |
| `TC_CHK_49` | **`INVALID` (phần `stock=0`) → Sửa** | **Phát hiện quan trọng:** `README.md` (`FR-15`) và `api_specification.md` **không có trường tồn kho (`stock`)**. Loại bỏ phần `stock=0` theo chuẩn nguồn chân lý `README.md`; giữ lại phần **Admin xóa sản phẩm (`DELETE /api/products/:id`) sau khi user đã thêm vào giỏ** — đây là kịch bản stale-cart có thật theo `FR-15` + `FR-08`. |
| `TC_CHK_50` | **`VALID`** | Bổ sung biên trên số học (`9007199254740991`, `1e308`, `1e-7`) rất xác đáng. Áp dụng nguyên tắc `FR-08`: trả `400` hoặc bỏ qua & tính `4000000`, không `500`/`NaN`/tràn số. |
| `TC_CHK_51` | **`VALID`** | Rất sắc bén về bảo mật header `X-Student-Id` (kiểm tra IDOR & SQLi qua custom header). |
