# Tổng hợp Master Newman Run (Toàn Suite 3 API) & Danh mục Tính năng Postman

- **Student ID:** `23120183`
- **Master Collection:** [`hw06/postman/eshop-hw06-23120183.postman_collection.json`](../postman/eshop-hw06-23120183.postman_collection.json)
- **Environment:** [`hw06/postman/eshop-local.postman_environment.json`](../postman/eshop-local.postman_environment.json)
- **Master HTML Report:** [`hw06/reports/newman-master-report.html`](./newman-master-report.html)
- **Summary Dashboard Evidence:** [`hw06/evidence/04-newman-master-summary.jpg`](../evidence/04-newman-master-summary.jpg)
- **Target SUT:** `http://localhost:3000` (`backend/server.js`, DB khởi tạo sạch trước lượt chạy)

---

## 1. Kết quả Thực thi Tổng hợp Toàn Suite (Master Collection: API 1 + API 2 + API 3)

| Hạng mục đo lường | Thực thi | Thất bại | Ghi chú |
| :--- | :---: | :---: | :--- |
| **Iterations** | **1** | **0** | Chạy tuần tự toàn bộ 3 API trên cùng phiên server sạch |
| **Requests (HTTP Items)** | **449** | **0** | Không có lỗi mạng hay lỗi kết nối (`84` API 1 + `250` API 2 + `115` API 3) |
| **Pre-request Scripts** | **450** | **0** | Tự động gắn header `X-Student-Id: 23120183` & timestamp `run_ts` |
| **Test Scripts** | **795** | **0** | `0` lỗi cú pháp hay runtime exception trong script kiểm thử |
| **Assertions** | **796** | **119** | **677 assertions PASS** (`85.1%`) \| **119 assertions FAIL** (bắt lỗi thật của SUT) |

### Phân bổ theo 165 Logical Test Cases:
- **Master Newman (chạy gộp 3 API một lượt):**
  - **API 1 (`POST /api/register`):** `56` TCs (`17 PASS` / `39 FAIL`, `40` assertions fail)
  - **API 2 (`POST /api/checkout`):** `50` TCs chạy trong Newman (`21 PASS` / `29 FAIL`, `33` assertions fail); kết hợp `TC_CHK_47` chạy song song (`Promise.all`) qua [`hw06/scripts/run-api2-special-tests.js`](../scripts/run-api2-special-tests.js) → tổng API 2 là **`51` TCs (`21 PASS` / `30 FAIL`)**
  - **API 3 (`POST /api/admin/coupons`):** `58` TCs (`24 PASS` / `34 FAIL`, `46` assertions fail)
- **Tổng kết hợp nhất cuối cùng (Master Newman + Special Concurrency Script):** **`165 TCs` → `62 PASS` | `103 FAIL` | `25 Bugs` (`#1`–`#25`)**.
- **Bộ Data-Driven CSV (`3` collections + `3` CSV files):**
  - API 1 (`api1-register-data.csv`): `8` iterations (`2 PASS` / `6 FAIL`) → [`newman-api1-datadriven-report.html`](./newman-api1-datadriven-report.html)
  - API 2 (`api2-checkout-data.csv`): `6` iterations (`2 PASS` / `4 FAIL`) → [`newman-api2-datadriven-report.html`](./newman-api2-datadriven-report.html)
  - API 3 (`api3-coupons-data.csv`): `8` iterations (`2 PASS` / `6 FAIL`) → [`newman-api3-datadriven-report.html`](./newman-api3-datadriven-report.html)

---

## 2. Danh sách Tính năng Postman Đã Áp dụng (Mục 6 & 14)

| STT | Tính năng Postman / Newman | Cách áp dụng thực tế trong bài làm | File / Bằng chứng minh họa |
| :---: | :--- | :--- | :--- |
| 1 | **Collections (v2.1) & Nested Folders** | Tổ chức 1 Master Collection chứa 3 thư mục API, bên trong chia rõ các thư mục kỹ thuật (`00 Setup`, `01 Domain/BVA`, `02 State Transitions`, `03 Security`, `04 Schema`, `05 Human Extended`). | `eshop-hw06-23120183.postman_collection.json` |
| 2 | **Environments** | Tách cấu hình môi trường chạy (`base_url`, `student_id`, `admin_email`, `admin_password`, `test_email`, `test_password`) khỏi kịch bản test để tái sử dụng giữa local và CI/CD. | `eshop-local.postman_environment.json` |
| 3 | **Multi-scope Variables** | Sử dụng đồng bộ **Environment variables**, **Collection variables** (`run_ts`, `reg_token`, `chk_token`, `cpn_admin_token`, `cpn_today`, `cpn_tomorrow`, IDs...) và **Iteration Data variables**. | Toàn bộ scripts trong Master & DD collections |
| 4 | **Global & Request Pre-request Scripts** | Script ở cấp Collection tự động chạy trước mọi request để gắn header **`X-Student-Id: 23120183`** (`pm.request.headers.upsert`), khởi tạo `run_ts`, tạo chuỗi 100 ký tự (`TC_CPN_04`) và build body JSON động từ CSV. | [`01-prerequest-console-postman.jpg`](../evidence/01-prerequest-console-postman.jpg) |
| 5 | **Test Scripts & Request Chaining** | Dùng `pm.test()` và `pm.expect()` kiểm tra HTTP status, JSON schema, SQLi/XSS; lưu ID/JWT từ response bước trước vào `pm.collectionVariables` cho bước sau (`Register → Login → Cart → Checkout → Orders`, `Create Coupon → GET → Apply → DELETE`). | `api2-checkout-builder.js`, `api3-coupons-builder.js` |
| 6 | **Data-Driven Testing (CSV Runner)** | Tách 3 bộ Collection Data-Driven chạy vòng lặp (`newman run -d ...csv`) với `pm.iterationData.get(...)` cho các ca biên và phân vùng tiêu biểu của cả 3 API. | `hw06/postman/data/api1-3-*.csv`, `eshop-data-driven-api1/2/3.postman_collection.json` |
| 7 | **Collection-as-Code Builders** | Dùng module Node.js (`generate-collection.js`, `api2-checkout-builder.js`, `api3-coupons-builder.js`) sinh Collection v2.1 nhất quán, tránh lỗi sai cú pháp JSON thủ công. | `hw06/postman/generate-collection.js` |
| 8 | **Newman CLI + Multiple Reporters (`cli`, `htmlextra`, `json`)** | Chạy tự động trên `http://localhost:3000`, xuất báo cáo HTML trực quan (`newman-reporter-htmlextra`) làm bằng chứng bug và xuất JSON để trích xuất số liệu chính xác. | `hw06/reports/newman-*-report.html` |
