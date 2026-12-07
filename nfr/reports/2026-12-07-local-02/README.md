# Báo cáo đo NFR — Run 02 (07/12/2026)

**Run:** `2026-12-07-local-02` · **Phạm vi:** kiểm chứng lại sau khi sửa các lỗi từ [Run 01](../2026-12-06-local-01/README.md) (CI/unit/integration, login throttle NFR-003, mã đặt phòng NFR-002, đối soát upload lỗi/commit trễ NFR-013, và browser/axe-core NFR-018/019).

Kết quả: **2 NFR đạt trong phạm vi kiểm chứng Run 02 (`NFR-003`, `NFR-016`), 0 không đạt (`KHONG_DAT` giảm từ 5 về 0), 18 chưa đủ điều kiện nghiệm thu đầy đủ**. Ngưỡng yêu cầu giữ nguyên. Run 02 không chạy lại tải L1 3×30 phút, soak 2 giờ, TLS công khai, availability 30 ngày hay backup off-host.

## 1. Phiên bản mã nguồn và môi trường

| Thành phần | Giá trị thực |
| --- | --- |
| Backend | `develop` HEAD `7de8d7d` (Merge [PR #50](https://github.com/68CS-hotel-booking-system/backend-api/pull/50) từ `fix/nfr-run-02-fixes`: `cff61b7`, `ccf1b36`, `5abd258`); Spring Boot 4.1.1; Java 21.0.12.1; heap `-Xmx1g` |
| Frontend | `develop` HEAD `562aeb8` (Merge [PR #47](https://github.com/68CS-hotel-booking-system/frontend/pull/47) từ `fix/nfr-run-02-fixes`: `bf969cb`); React 19.3.1, Vite 8.3.5, Vitest 5.0.5 |
| Infrastructure | `main` `5cf0768` (nhánh audit `eab85d9`) |
| DB | PostgreSQL 17 trên Docker Desktop (container cô lập `nfr-run02-pg`, DB `nfr`, không dùng DB vận hành); nạp đầy đủ migration gồm `V20261206120000000__add_media_cleanup_tasks.sql` |
| Object Storage | Test double HTTP giao thức S3 chạy local (`S3Stub`, cổng `18084`), không gọi Cloudflare R2 thật |
| Browser / axe | Playwright Chromium `153.0.8010.12`, `axe-core` `4.14.1`, headless, viewport `360/390/768/1366 × 900 px` |
| CI GitHub Actions | `Backend checks` **SUCCESS** trên PR #50; `Frontend checks` **SUCCESS** trên PR #47 |

## 2. Các sửa lỗi đã triển khai giữa Run 01 và Run 02

1. **NFR-002 (Bug trùng mã booking):** Nâng hậu tố `bookingCode` lên 8 ký tự ngẫu nhiên từ `SecureRandom` (`BK-yyyyMMdd-XXXXXXXX`, đúng 20 ký tự vừa `VARCHAR(20)`) và bổ sung retry tối đa 5 lần ở transaction mới khi va chạm `uq_bookings_booking_code` (giữ nguyên ràng buộc DB và xử lý `Idempotency-Key`). Thêm unit test ép trùng mã 2 lần liên tiếp.
2. **NFR-003 (Login throttle — Must):** Bổ sung `SlidingWindowLoginAttemptThrottle` giới hạn tối đa 10 lần đăng nhập sai trong 60 giây cho mỗi cặp `(clientIp, normalizedEmail)`, trả `429 RATE_LIMIT_EXCEEDED` từ lần thứ 11, tự phục hồi sau 60 giây, xóa bộ đếm khi đăng nhập đúng, không phân biệt email tồn tại/không tồn tại, và bật `server.forward-headers-strategy: native`.
3. **NFR-013 (Đối soát upload chưa xác định — Must):** Thêm migration `V20261206120000000__add_media_cleanup_tasks.sql` tạo bảng `media_cleanup_tasks`; khi upload storage lỗi/timeout, `ImageUploadService` xếp task bền vững thay vì gọi `DELETE` đồng bộ 1 lần rồi ghi `DELETED` ngay; `ReconcileMediaCleanupService` + `MediaCleanupScheduler` quét lặp qua cửa sổ ân hạn (`grace-window: 38s`, chu kỳ `5s`) và tự nhận lại `PENDING` mồ côi sau crash/restart rồi mới chốt `DELETED` / `COMPLETED`.
4. **NFR-016 (CI / Test — Must):** Đồng bộ `frontend/develop` (đã sửa `AppLayout.test.tsx` ở `d1693c8`) và bổ sung test hồi quy cho NFR-002/003/013 ở backend.
5. **NFR-018 & NFR-019 (A11y & Responsive — Should):** Nâng tương phản `.auth-modal-brand-badge` và `.auth-switch-btn` lên ≥ 4,5:1; loại bỏ `label-content-name-mismatch` ở header/mobile brand, bộ lọc điểm đến/ngày và nút sắp xếp; bật `flex-wrap: wrap` + `max-width: 100%` cho `.ref-pagination .ant-pagination` và gutter mobile dưới `639 px`.

## 3. Kết quả kiểm chứng tự động (CI & Local)

| Bộ kiểm tra | Lệnh / Pipeline | Kết quả |
| --- | --- | --- |
| Backend local verify | `mvnw clean verify` (Java 21 + Testcontainers PostgreSQL 17) | **1.141/1.141 test qua**, 0 failure/error/skipped; `fmt:check` 0 vi phạm trên `1.119` file; `ModularityTests` 3/3 qua; đóng gói JAR thành công |
| Backend GitHub CI | `Backend checks` (PR #50) | **SUCCESS** (append-only migration guard, format, test, Docker image fresh PostgreSQL smoke) |
| Frontend local check | `npm run check` (`lint` + `typecheck` + `test` + `build`) | **0 lỗi lint** (1 warning có sẵn), typecheck qua, **688/688 test qua** (`134` test file), Vite build qua (`13,33 s`) |
| Frontend GitHub CI | `Frontend checks` (PR #47) | **SUCCESS** |

## 4. Kết quả probe thực tế trên stack Run 02

### 4.1. Bảo mật đăng nhập, phiên và mã đặt phòng (`NFR-003`, `NFR-002`, `NFR-005`, `NFR-008`)

| Phép thử | Kết quả thực |
| --- | --- |
| **NFR-003** — 11 lần sai mật khẩu trong `1,588 s` cùng cặp IP/email | Lần 1–10 trả `401 INVALID_CREDENTIALS`; **lần 11 trả `429 RATE_LIMIT_EXCEEDED`** (`5 ms`) |
| **NFR-003** — Email đối chứng cùng IP khi đang bị chặn | Trả `401 INVALID_CREDENTIALS` (không bị chặn chéo) |
| **NFR-003** — Phục hồi sau khi cửa sổ 60 giây hết hạn | Đăng nhập đúng sau 61 giây trả **`200`** (không khóa vĩnh viễn) |
| **NFR-002 / NFR-005** — Tạo booking & xung đột Idempotency-Key | Trả `201`, mã `BK-20261206-HNJA3LBS` (`20` ký tự); gửi lại đổi nội dung cùng key trả `409 IDEMPOTENCY_CONFLICT`, đúng `1` dòng DB |
| **NFR-008** — PBKDF2 / muối / vòng đời phiên / CSRF | PBKDF2-SHA256 `600.000` vòng, salt `16` byte khác nhau; đổi mật khẩu làm JWT cũ trả `401`; refresh TTL `604.800 s`, rotation giữ nguyên `expiresAt`, thiếu CSRF trả `400`, `0` token plaintext |

Bằng chứng: [security-results.json](evidence/security-results.json) · [security-recheck-run02.mjs](evidence/security-recheck-run02.mjs)

### 4.2. Kiểm tra upload và lỗi dịch vụ ngoài chưa xác định (`NFR-010`, `NFR-013`)

- **10/10 case upload biên (`NFR-010`):** PNG/JPEG/WebP hợp lệ (`201`), đúng `5 MiB` (`201`), vượt `5 MiB` (`413 PAYLOAD_TOO_LARGE`), đúng `16M pixel` (`201`), vượt `16M pixel` (`400`), rỗng (`400`), text giả ảnh (`415`), SVG (`415`); các case âm không thêm hàng DB hoặc object trên kho.
- **Fault injection `PUT` commit trễ 45 giây (`NFR-013`):**
  - Request API trả lỗi `500` sau **`30.070 ms`** (đạt giới hạn `≤ 45.000 ms`).
  - `S3Stub` ghi nhận 3 `put-start` và 3 `put-commit` trễ lần lượt sau 45 giây.
  - Trình đối soát bền vững chạy 5 lượt `delete` xuyên suốt cửa sổ ân hạn; lượt thứ 5 chạy **sau** `put-commit` cuối cùng, xóa sạch object trễ rồi mới cập nhật `media_objects.status = DELETED` và `media_cleanup_tasks.status = COMPLETED`.
  - Kiểm chứng thêm kịch bản **restart backend giữa chừng**: bản ghi `b90de866-80d2-4b1b-89f9-211b454060fb` tồn qua restart được tự động dọn sạch ngay sau khi backend khởi động lại.
  - Kết quả cuối: `objectsBefore = 10`, `objectsAfterDelayedCommit = 10`, **`deletedMetadataWithRemainingObjects = 0`**, **`observedUnknownOutcomeReconciled = true`**.

Bằng chứng: [media-results.json](evidence/media-results.json) · [media-probes-run02.cjs](evidence/media-probes-run02.cjs) · [S3Stub.java](evidence/S3Stub.java)

### 4.3. Trình duyệt, tương phản và responsive (`NFR-018`, `NFR-019`)

- **20/20 tổ hợp** (5 trang `home`, `login`, `forgot-password`, `search`, `hotel` × 4 viewport `360`, `390`, `768`, `1366 × 900 px` trên Playwright Chromium `153.0.8010.12`):
  - **`0` lỗi `axe-core` mức serious/critical** (Run 01 từng có 36/40 tổ hợp lỗi).
  - **`0` tràn ngang** (`scrollWidth === innerWidth` ở cả `360 px` và `390 px`; Run 01 từng tràn `446/461 px`).
- **Luồng đăng nhập thật** (`/login?returnTo=%2Fmy-bookings` → `/my-bookings`): **PASS** (`21/21` case qua).
- **Giới hạn phạm vi:** Run 02 mới chạy trên Chromium headless; chưa chạy Edge/Firefox/Android/iOS thật, zoom trình duyệt 200% và kiểm thủ công bàn phím/screen reader toàn bộ luồng checkout.

Bằng chứng: [browser-results.json](evidence/browser-results.json) · [browser-probes-run02.cjs](evidence/browser-probes-run02.cjs)

## 5. Trạng thái tổng hợp 20 NFR sau Run 02

Quy ước giữ nguyên: `DAT` chỉ áp dụng trong đúng phạm vi đã kiểm chứng ở commit hiện tại; không tự kéo kết quả commit cũ thành `DAT` khi chưa đo lại hoặc thiếu môi trường nghiệm thu.

| NFR | Run 01 | Run 02 | Bằng chứng / phần còn thiếu |
| --- | --- | --- | --- |
| NFR-001 | CHUA_DU_DIEU_KIEN | CHUA_DU_DIEU_KIEN | Chưa chạy 3 lượt L1 độc lập trên môi trường E1 tách máy sinh tải. |
| NFR-002 | CHUA_DU_DIEU_KIEN | CHUA_DU_DIEU_KIEN | Đã sửa bug trùng mã booking (8 ký tự `SecureRandom` + retry `uq_bookings_booking_code`) và xác minh live/unit; chưa chạy 3 lượt L1 trên E1. |
| NFR-003 | KHONG_DAT | **DAT** | Phạm vi local: 10 lần sai `401`, lần 11 trả `429 RATE_LIMIT_EXCEEDED`, cặp khác `401`, phục hồi `200` sau 60 giây; unit test kiểm đồng hồ điều khiển cho cả email tồn tại/không tồn tại. |
| NFR-004 | DAT *(Run 01)* | CHUA_DU_DIEU_KIEN | Suite tích hợp cạnh tranh trong `1.141` test qua trên `7de8d7d`; chưa chạy lại kịch bản 100 request × 20 vòng trên commit mới (đã đạt ở Run 01). |
| NFR-005 | DAT *(Run 01)* | CHUA_DU_DIEU_KIEN | Case idempotency booking (201/409/1 dòng DB) qua trên `7de8d7d`; chưa chạy lại kịch bản 100 IPN/restart trên commit mới (đã đạt ở Run 01). |
| NFR-006 | CHUA_DU_DIEU_KIEN | CHUA_DU_DIEU_KIEN | Chưa lập đủ bằng chứng stale version cho 100% endpoint khai báo `expectedVersion`. |
| NFR-007 | CHUA_DU_DIEU_KIEN | CHUA_DU_DIEU_KIEN | Chưa bao phủ toàn bộ ma trận actor/tài nguyên/thu hồi trên commit mới. |
| NFR-008 | CHUA_DU_DIEU_KIEN | CHUA_DU_DIEU_KIEN | PBKDF2 600.000 vòng/16B salt, đổi mật khẩu làm cũ JWT 401, TTL/rotation/CSRF đều qua trên `7de8d7d`; chưa kiểm đủ toàn bộ vòng đời/account-state theo kế hoạch. |
| NFR-009 | CHUA_DU_DIEU_KIEN | CHUA_DU_DIEU_KIEN | Chưa kiểm domain/gateway/certificate/TLS và cookie `Secure` trên HTTPS công khai. |
| NFR-010 | CHUA_DU_DIEU_KIEN | CHUA_DU_DIEU_KIEN | 10/10 case biên upload qua trên `7de8d7d` với `S3Stub`; chưa kiểm lớp gateway triển khai và R2 thật. |
| NFR-011 | CHUA_DU_DIEU_KIEN | CHUA_DU_DIEU_KIEN | Chưa có cửa sổ 30 ngày và probe ngoài gateway. |
| NFR-012 | CHUA_DU_DIEU_KIEN | CHUA_DU_DIEU_KIEN | Chưa đo RPO/RTO đầu-cuối, backup ngoài host, 7 bản ngày và khôi phục R2. |
| NFR-013 | KHONG_DAT | CHUA_DU_DIEU_KIEN | **Đã khắc phục lỗi Run 01 trên S3 test double:** request kết thúc `30,07 s ≤ 45 s`, 0 object mồ côi sau `PUT` commit trễ 45 s và sau restart. Còn thiếu diễn tập lỗi VNPay/Google/SMTP và refund gateway. |
| NFR-014 | CHUA_DU_DIEU_KIEN | CHUA_DU_DIEU_KIEN | Chưa kiểm retention log 14 ngày và quét bí mật toàn chuỗi triển khai. |
| NFR-015 | CHUA_DU_DIEU_KIEN | CHUA_DU_DIEU_KIEN | Chưa cấu hình collector/alerting để đo thời gian cảnh báo ≤ 5 phút. |
| NFR-016 | KHONG_DAT | **DAT** | BE `mvnw clean verify` (`1.141/1.141` pass, 0 lỗi format, `ModularityTests` 3/3 pass) & CI PR #50 **SUCCESS**; FE `npm run check` (`688/688` pass, 0 lỗi lint/typecheck, build pass) & CI PR #47 **SUCCESS**. |
| NFR-017 | CHUA_DU_DIEU_KIEN | CHUA_DU_DIEU_KIEN | Migration mới `V20261206120000000__add_media_cleanup_tasks.sql` qua append-only guard và fresh PostgreSQL smoke trên CI; chưa diễn tập release/rollback trên topology công khai. |
| NFR-018 | KHONG_DAT | CHUA_DU_DIEU_KIEN | **Đã khắc phục toàn bộ lỗi tự động Run 01:** 0 lỗi `axe-core` serious/critical trên 20/20 tổ hợp Chromium; còn cần kiểm thủ công bàn phím/screen reader và các trạng thái checkout. |
| NFR-019 | KHONG_DAT | CHUA_DU_DIEU_KIEN | **Đã khắc phục tràn ngang 360/390 px:** 21/21 case Chromium qua (`scrollWidth === innerWidth`); còn thiếu Edge/Firefox/Android/iOS thật và zoom 200%. |
| NFR-020 | CHUA_DU_DIEU_KIEN | CHUA_DU_DIEU_KIEN | Chưa chạy soak 2 giờ trên môi trường E1. |

## 6. Việc cần thực hiện cho lần nghiệm thu đầy đủ tiếp theo

1. Chạy lại bộ tải L1 (3×30 phút từ cùng snapshot D1) và soak 2 giờ trên môi trường E1 tách máy sinh tải (`NFR-001`, `NFR-002`, `NFR-020`), đồng thời chạy lại concurrency 100×20 vòng và IPN 100× trên commit mới (`NFR-004`, `NFR-005`).
2. Diễn tập fault injection cho VNPay/Google/SMTP/refund gateway (`NFR-013`), hoàn thiện ma trận quyền & stale-version (`NFR-006`, `NFR-007`, `NFR-008`).
3. Kiểm chứng môi trường triển khai công khai: TLS/cookie (`NFR-009`), gateway upload & R2 (`NFR-010`), backup off-host & RTO/RPO (`NFR-012`), log retention 14 ngày (`NFR-014`), alerting ≤ 5 phút (`NFR-015`), release/rollback (`NFR-017`) và availability 30 ngày (`NFR-011`).
4. Mở rộng kiểm thử trình duyệt (Edge/Firefox/mobile thật, zoom 200%) và kiểm thủ công bàn phím/screen reader (`NFR-018`, `NFR-019`).

Danh mục artifact và checksum: [manifest.json](manifest.json) · [results.json](results.json).
