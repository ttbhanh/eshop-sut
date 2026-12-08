# Báo cáo Tích hợp CI/CD (GitHub Actions + Newman)

- **Student ID:** `23120183`
- **Repository:** https://github.com/faker26052005-lgtm/eshop-sut-hw06
- **Workflow File:** [`.github/workflows/api-tests.yml`](../../.github/workflows/api-tests.yml)
- **CI Test Collection:** [`hw06/postman/eshop-ci-suite.postman_collection.json`](../postman/eshop-ci-suite.postman_collection.json) (sinh từ [`generate-ci-suite.js`](../postman/generate-ci-suite.js))
- **Environment File:** [`hw06/postman/eshop-local.postman_environment.json`](../postman/eshop-local.postman_environment.json)

---

## 1. Cấu hình Pipeline (`.github/workflows/api-tests.yml`)

Pipeline chạy trên runner `ubuntu-latest` mỗi khi có `push` lên nhánh `main` (hoặc kích hoạt thủ công qua `workflow_dispatch`), thực hiện tuần tự:

1. **Checkout & Runtime:** `actions/checkout@v4` + `actions/setup-node@v4` (`node-version: '20'`).
2. **Cài đặt SUT & Newman:** `npm install --prefix backend --no-audit --no-fund` và `npm install -g newman newman-reporter-htmlextra`.
3. **Khởi động SUT Backend trên `localhost:3000`:** Chạy `nohup node backend/server.js > backend/server.log 2>&1 &`, polling `http://localhost:3000/api/products` tới khi sẵn sàng `200 OK`.
4. **Thực thi Newman CI Regression Suite:** Chạy collection cổng CI bao phủ **cả 3 API** (`API 1`, `API 2`, `API 3`), tự động đính kèm header **`X-Student-Id: 23120183`** qua Collection Pre-request Script, xuất báo cáo HTML bằng `-r "cli,htmlextra"`.
5. **Thu thập Log & HTML Artifact:** In log `backend/server.log` khi lỗi (`if: failure()`) và luôn upload `newman-ci-report.html` (`if: always()`) qua `actions/upload-artifact@v4`.

### Lý do tách `eshop-ci-suite.postman_collection.json` song song bộ Master `165` TCs
- Bộ Master [`eshop-hw06-23120183.postman_collection.json`](../postman/eshop-hw06-23120183.postman_collection.json) (`449` requests, `796` assertions / `119` failed) dùng để kiểm thử phát hiện toàn bộ **25 bugs** cố hữu trên SUT gốc (`backend/server.js` được giữ nguyên vẹn không sửa code của giảng viên).
- Do đó, để xây dựng cổng kiểm tra CI minh họa chuẩn 2 trạng thái **All-Passing** và **1-Failing** theo yêu cầu đề bài mà vẫn kiểm tra xuyên suốt cả 3 API, ta sử dụng `eshop-ci-suite.postman_collection.json`.

---

## 2. Hai Sample Commits & Kết quả Chạy Thực tế trên GitHub Actions

| Lượt chạy | Commit Mẫu & Nội dung Thay đổi | Trạng thái CI | Số liệu Thực thi Newman | Link GitHub Commit & Actions Run |
| :--- | :--- | :---: | :--- | :--- |
| **Sample Commit 1 (`All-Passing`)** | `11da621`: Thiết lập workflow `.github/workflows/api-tests.yml` + bộ kiểm thử CI ổn định phủ cả 3 API (`TC_REG_01/02/03/10/47`, `TC_CHK_02/31/43`, `TC_CPN_01/02/35/38/54/57`). | **PASSED ✅** (`exit code 0`, `18s`) | `25` requests \| `25` pre-request scripts \| `50` test scripts \| **`50/50` assertions PASS (`0` failed)** | **Commit:** [11da621](https://github.com/faker26052005-lgtm/eshop-sut-hw06/commit/11da621)<br>**Actions Run #1:** [runs/48087810394](https://github.com/faker26052005-lgtm/eshop-sut-hw06/actions/runs/48087810394) |
| **Sample Commit 2 (`1 Test Failing`)** | `71b6703`: Bổ sung đúng **1 test case** bắt lỗi thật của SUT từ phần Extend API 3 (`TC_CPN_53 [Step 2]`: kiểm tra ngưỡng `total_amount = 300000 >= min_order_amount 300000` theo `FR-09` C3 → mong đợi `200`, SUT dùng `>` nên trả `400`). | **FAILED ❌** (`exit code 1`, `21s`) | `27` requests \| `27` pre-request scripts \| `54` test scripts \| **`54` assertions / đúng `1` failed** (`TC_CPN_53 [Step 2]`) | **Commit:** [71b6703](https://github.com/faker26052005-lgtm/eshop-sut-hw06/commit/71b6703)<br>**Actions Run #2:** [runs/48088924932](https://github.com/faker26052005-lgtm/eshop-sut-hw06/actions/runs/48088924932) |

*(Sau khi lưu xong bằng chứng hai sample commits trên trong lịch sử Actions, `eshop-ci-suite.postman_collection.json` được khôi phục về cấu hình All-Passing ở commit báo cáo tiếp theo để giữ nhánh `main` ở trạng thái xanh sạch).*

---

## 3. Ảnh Chụp Màn Hình Bằng Chứng GitHub Actions

### 3.1 Sample Commit 1 (`11da621`) — All API Test Cases Passing (`50/50` passed, `0` failed)
![GitHub Actions Run #1 All Passing](../evidence/cicd/01-ci-all-pass.png)

### 3.2 Sample Commit 2 (`71b6703`) — Exactly One Test Case Failing (`54` assertions, `1` failed: `TC_CPN_53 [Step 2]`)
![GitHub Actions Run #2 One Failing](../evidence/cicd/02-ci-one-fail.png)
