# API 2 (`POST /api/checkout`) — Bước 3: Chuyển đổi Trạng thái (State Transitions)

- **Endpoint chính:** `POST http://localhost:3000/api/checkout`
- **Endpoints phối hợp:** `POST /api/cart`, `GET /api/cart`, `GET /api/orders/my-orders`, `GET /api/orders/:id`, `PUT /api/orders/:id/cancel`, `PUT /api/admin/orders/:id/status`
- **Headers chung:** `Content-Type: application/json`, `Authorization: Bearer <token>`, `X-Student-Id: 23120183`
- **Tham chiếu:** `README.md` (`FR-07`, `FR-08`, `FR-10`, `FR-11`) và `api_specification.md` (Mục 4 & 6.2)

---

## 1. Mô hình Chuyển đổi Trạng thái liên quan đến `POST /api/checkout`

| Trạng thái trước (Pre-state) | Hành động (Event) | Điều kiện (Guard) | Trạng thái sau (Post-state) & Hành vi kỳ vọng |
| :--- | :--- | :--- | :--- |
| `Cart = Empty` | `POST /api/checkout` | Giỏ hàng không có sản phẩm | Giữ nguyên `Cart = Empty`: Từ chối (`400`), **không** tạo bản ghi trong `orders`. |
| `Cart = Populated` | `POST /api/checkout` | Dữ liệu hợp lệ (`shipping_address` hợp lệ, đã đăng nhập) | `Cart = Empty` (xóa sạch giỏ hàng) **VÀ** tạo `Order` mới ở trạng thái khởi tạo **`pending`** (`FR-10`). |
| `Cart = Populated` | `POST /api/checkout` | Payload lỗi (`shipping_address` rỗng) | Giữ nguyên `Cart = Populated`: Từ chối (`400`), **không** xóa giỏ hàng và **không** tạo đơn. |
| `Post-Checkout (Cart Cleared)` | `POST /api/checkout` (lặp lại) | Chưa thêm hàng mới sau khi checkout | Giữ nguyên `Cart = Empty`: Từ chối (`400`), không tạo đơn hàng thứ 2 trùng lặp. |
| `Order = pending` | `PUT /api/orders/:id/cancel` | Chủ đơn hàng thực hiện (`FR-10`) | Chuyển sang **`canceled`** (trạng thái kết thúc); không cho hủy/chuyển tiếp nữa. |
| `Order = confirmed` → `shipping` | `PUT /api/orders/:id/cancel` | Đơn đã sang `shipping` (`FR-10`) | Giữ nguyên `shipping`: **User không được hủy** khi đã `shipping` (`400`/`403`). |

---

## 2. Danh sách Test Cases Nhóm State Transitions (`TC_CHK_ST_01` – `TC_CHK_ST_09`)

| ID | Chuyển đổi trạng thái | Tiêu đề Test Case | Các bước thực hiện | Kết quả kỳ vọng (Expected) |
| :--- | :--- | :--- | :--- | :--- |
| `TC_CHK_ST_01` | `Empty Cart` → `Rejected` | Checkout khi giỏ hàng đang trống | **B1:** Đăng nhập user mới có `GET /api/cart` rỗng.<br>**B2:** Gửi `POST /api/checkout` với `{"total_amount":4000000,"shipping_address":"123 Le Loi"}`.<br>**B3:** Kiểm tra `GET /api/orders/my-orders` | **B2:** Bị từ chối (`400`), báo giỏ hàng trống.<br>**B3:** Không có đơn hàng nào được tạo thêm. |
| `TC_CHK_ST_02` | `Populated Cart` → `Order (pending)` + `Cart Cleared` | Checkout thành công tạo đơn ở trạng thái `pending` và xóa sạch giỏ hàng (`FR-08`) | **B1:** `POST /api/cart` thêm SP `id=5` (`price: 4000000, qty: 1`).<br>**B2:** `POST /api/checkout` hợp lệ.<br>**B3:** Gọi `GET /api/cart`.<br>**B4:** Gọi `GET /api/orders/my-orders` / `GET /api/orders/:id` | **B2:** `200`/`201`.<br>**B3:** Giỏ hàng rỗng (`[]`, length = 0).<br>**B4:** Đơn hàng mới có `status = "pending"`, `total_amount = 4000000`, đúng `shipping_address`. |
| `TC_CHK_ST_03` | `Cart Cleared` → `Double Checkout Rejected` | Gọi `POST /api/checkout` lần 2 liên tiếp ngay sau khi thanh toán thành công | **B1:** Hoàn tất checkout lần 1 như `TC_CHK_ST_02`.<br>**B2:** Gửi tiếp `POST /api/checkout` lần 2 mà không thêm hàng mới | **B2:** Bị từ chối (`400`) vì giỏ hàng đã bị xóa sau lần 1; số lượng đơn hàng trong `my-orders` không tăng lên 2. |
| `TC_CHK_ST_04` | `Same-Item Accumulation (FR-07)` → `Checkout` | Thêm trùng sản phẩm để cộng dồn số lượng và kiểm tra tổng tiền Checkout | **B1:** `POST /api/cart` thêm SP `id=5` (`price: 4000000, qty: 1`).<br>**B2:** `POST /api/cart` thêm tiếp SP `id=5` (`qty: 2`) và SP `id=4` (`price: 6000000, qty: 1`).<br>**B3:** Gọi `GET /api/cart` và `POST /api/checkout` | Tổng giỏ hàng phải gộp đúng `3 × 4000000 + 6000000 = 18000000`; đơn hàng tạo ra có `total_amount = 18000000` và giỏ hàng bị xóa sau đó. |
| `TC_CHK_ST_05` | `Order (pending)` → `canceled` → `Final State` | Đơn hàng mới tạo ở `pending` cho phép user hủy và khóa trạng thái kết thúc `canceled` (`FR-10`) | **B1:** Checkout tạo đơn `orderId` (`status = "pending"`).<br>**B2:** User gọi `PUT /api/orders/{{orderId}}/cancel`.<br>**B3:** Kiểm tra `GET /api/orders/{{orderId}}`.<br>**B4:** Admin thử chuyển tiếp sang `confirmed` (`PUT /api/admin/orders/{{orderId}}/status`) | **B2:** `200`, hủy thành công.<br>**B3:** `status === "canceled"`.<br>**B4:** Bị từ chối (`400`) vì `canceled` là trạng thái kết thúc theo `FR-10`. |
| `TC_CHK_ST_06` | `pending` → `confirmed` → `shipping` (`FR-10` Cancel Rule) | User chỉ được hủy khi `confirmed`, bị cấm hủy khi đơn đã sang `shipping` | **B1:** Checkout tạo đơn A (`pending`), Admin chuyển `confirmed`, User hủy `PUT /api/orders/:id/cancel`.<br>**B2:** Checkout tạo đơn B (`pending`), Admin chuyển `confirmed` → `shipping`, User gọi `PUT /api/orders/:id/cancel` | **B1:** Đơn A hủy thành công (`200`).<br>**B2:** Đơn B bị từ chối hủy (`400`/`403`) vì đã ở trạng thái `shipping` (`FR-10`). |
| `TC_CHK_ST_07` | `Populated Cart` → `Failed Checkout` → `Cart Intact` | Checkout thất bại do input lỗi không được làm mất giỏ hàng hiện tại | **B1:** `POST /api/cart` thêm SP `id=5` (`4000000`).<br>**B2:** Gửi `POST /api/checkout` với `shipping_address: ""` (lỗi).<br>**B3:** Gọi `GET /api/cart`.<br>**B4:** Gửi lại `POST /api/checkout` với địa chỉ hợp lệ | **B2:** `400`.<br>**B3:** Giỏ hàng vẫn còn nguyên sản phẩm `id=5`.<br>**B4:** Checkout hợp lệ lần 2 thành công. |
| `TC_CHK_ST_08` | `Cross-User Isolation` | Giỏ hàng của User A không thể bị thanh toán bởi User B | **B1:** User A thêm SP vào giỏ của A.<br>**B2:** User B (giỏ trống) gọi `POST /api/checkout`.<br>**B3:** User A gọi `GET /api/cart` | **B2:** User B bị từ chối (`400` vì giỏ B trống).<br>**B3:** Giỏ hàng của User A vẫn còn nguyên. |
| `TC_CHK_ST_09` | `Order Canceled` → `New Cart` → `New Order (pending)` | Sau khi hủy đơn cũ, tạo giỏ và checkout lại phải tạo đơn mới độc lập | **B1:** Checkout tạo Đơn 1 và hủy (`status="canceled"`).<br>**B2:** Thêm hàng mới vào giỏ và checkout tạo Đơn 2 | Đơn 2 mang `id` mới, `status="pending"`, không làm thay đổi trạng thái `"canceled"` của Đơn 1. |
