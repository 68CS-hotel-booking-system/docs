# Hiện trạng hỗ trợ NFR

Đối chiếu source cập nhật ngày 07/12/2026: BE `7de8d7d` (PR #50), FE `562aeb8` (PR #47), INFRA `5cf0768`. Mức hỗ trợ dưới đây là nhận định từ file đã đọc, không phải kết quả nghiệm thu/runtime. Đã có [báo cáo đo local Run 01 (06/12/2026)](reports/2026-12-06-local-01/README.md) và [báo cáo kiểm chứng lại Run 02 (07/12/2026)](reports/2026-12-07-local-02/README.md); bảng dưới bổ sung kết quả thực thi mới nhất, tách với mức hỗ trợ source.

Các đường dẫn BE/FE/INFRA là đường tương đối từ ba repository tương ứng. File cấu hình hoặc test chỉ chứng minh có cơ chế/kịch bản, không chứng minh deployment hay lần chạy đã đạt. Không có thay đổi source/infra/FE trong công việc tài liệu NFR này.

## 1. Tổng hợp theo yêu cầu

| NFR | Mục tiêu | Căn cứ | Việc cần kiểm/bổ sung |
| --- | --- | --- | --- |
| [NFR-001](non-functional-requirements.md#nfr-001) | Thời gian phản hồi tra cứu và báo giá | EVD-01, EVD-02 | **CHUA_DU_DIEU_KIEN** — Có số đo 30 phút / từng endpoint; chưa đủ 3 lượt độc lập trên E1. [Báo cáo](reports/2026-12-06-local-01/README.md). |
| [NFR-002](non-functional-requirements.md#nfr-002) | Thời gian phản hồi ghi dữ liệu và đăng nhập | EVD-01, EVD-03 | **CHUA_DU_DIEU_KIEN** — Đã sửa bug trùng mã booking (8 ký tự `SecureRandom` + retry `uq_bookings_booking_code` ở `7de8d7d`); chưa chạy lại 3 lượt E1. [Run 02](reports/2026-12-07-local-02/README.md). |
| [NFR-003](non-functional-requirements.md#nfr-003) | Giới hạn thử đăng nhập sai | EVD-03, EVD-04 | **DAT** *(phạm vi local)* — 10 lần sai trả `401`, lần 11 trả `429 RATE_LIMIT_EXCEEDED`, email khác `401`, phục hồi `200` sau 60 giây; unit test kiểm đồng hồ điều khiển. [Run 02](reports/2026-12-07-local-02/README.md). |
| [NFR-004](non-functional-requirements.md#nfr-004) | Toàn vẹn đặt phòng khi có cạnh tranh | EVD-02 | **DAT** — Phạm vi local: 100 request ×20 vòng, mỗi vòng 1 booking/99 thiếu phòng; lỗi giữa transaction rollback sạch. [Báo cáo](reports/2026-12-06-local-01/README.md). |
| [NFR-005](non-functional-requirements.md#nfr-005) | Không lặp tác động khi gửi lại yêu cầu | EVD-02, EVD-05 | **DAT** — Phạm vi local/provider giả: cùng key chỉ 1 booking, đổi nội dung trả 409; IPN/restart/thu muộn/rollback refund đều qua. [Báo cáo](reports/2026-12-06-local-01/README.md). |
| [NFR-006](non-functional-requirements.md#nfr-006) | Phát hiện cập nhật từ phiên bản cũ | EVD-05, EVD-06 | **CHUA_DU_DIEU_KIEN** — Voucher 20 request: 1 ghi, 19×409, version 1; chưa lập đủ bằng chứng stale version cho 100% endpoint khai báo version. [Báo cáo](reports/2026-12-06-local-01/README.md). |
| [NFR-007](non-functional-requirements.md#nfr-007) | Phân quyền và cách ly phạm vi dữ liệu | EVD-03, EVD-04, EVD-05 | **CHUA_DU_DIEU_KIEN** — Các case chọn lọc 401/404 và đối chứng Owner 200 qua; chưa bao phủ toàn bộ ma trận actor/tài nguyên/thu hồi. [Báo cáo](reports/2026-12-06-local-01/README.md). |
| [NFR-008](non-functional-requirements.md#nfr-008) | Bảo vệ thông tin xác thực và vòng đời phiên | EVD-03, EVD-04 | **CHUA_DU_DIEU_KIEN** — PBKDF2 600.000 vòng/salt 16 byte, TTL, rotation/replay, đổi mật khẩu và CSRF đã kiểm; chưa đủ toàn bộ vòng đời/expiry/account-state theo kế hoạch. [Báo cáo](reports/2026-12-06-local-01/README.md). |
| [NFR-009](non-functional-requirements.md#nfr-009) | Bảo vệ kênh truyền và cookie trên HTTPS | EVD-04, EVD-07 | **CHUA_DU_DIEU_KIEN** — Đo HTTP local; chưa kiểm domain/gateway/certificate/TLS công khai. [Báo cáo](reports/2026-12-06-local-01/README.md). |
| [NFR-010](non-functional-requirements.md#nfr-010) | Giới hạn đầu vào và kiểm nội dung upload | EVD-01, EVD-08 | **CHUA_DU_DIEU_KIEN** — 10/10 case media tại API/service qua với S3 test double; chưa kiểm giới hạn tại gateway triển khai và R2 thật. [Báo cáo](reports/2026-12-06-local-01/README.md). |
| [NFR-011](non-functional-requirements.md#nfr-011) | Khả dụng của dịch vụ web cốt lõi | EVD-07, EVD-09 | **CHUA_DU_DIEU_KIEN** — Chưa có cửa sổ 30 ngày và probe bên ngoài gateway. [Báo cáo](reports/2026-12-06-local-01/README.md). |
| [NFR-012](non-functional-requirements.md#nfr-012) | Sao lưu và phục hồi dữ liệu | EVD-10 | **CHUA_DU_DIEU_KIEN** — pg_restore 2,057 giây; checksum 6 bảng và smoke qua. Chưa đo RPO/RTO đầy đủ, bản sao ngoài máy, 7 ngày backup hoặc R2. [Báo cáo](reports/2026-12-06-local-01/README.md). |
| [NFR-013](non-functional-requirements.md#nfr-013) | Lỗi dịch vụ ngoài và kết quả chưa xác định | EVD-05, EVD-08, EVD-11 | **CHUA_DU_DIEU_KIEN** — Đã bổ sung `media_cleanup_tasks` + trình đối soát bền vững: 0 object mồ côi sau PUT commit trễ 45 s và sau restart (`30,07 s ≤ 45 s`). Còn thiếu diễn tập lỗi VNPay/Google/SMTP và refund gateway. [Run 02](reports/2026-12-07-local-02/README.md). |
| [NFR-014](non-functional-requirements.md#nfr-014) | Chẩn đoán lỗi và bảo vệ dữ liệu trong log | EVD-05, EVD-09 | **CHUA_DU_DIEU_KIEN** — 500 có code/traceId khớp log; chưa kiểm lưu log 14 ngày và toàn bộ điểm phát sinh bí mật. [Báo cáo](reports/2026-12-06-local-01/README.md). |
| [NFR-015](non-functional-requirements.md#nfr-015) | Giám sát và cảnh báo có thể hành động | EVD-09, EVD-12 | **CHUA_DU_DIEU_KIEN** — Chưa có collector/kênh cảnh báo được cấu hình để đo thời gian phát hiện và nhận cảnh báo. [Báo cáo](reports/2026-12-06-local-01/README.md). |
| [NFR-016](non-functional-requirements.md#nfr-016) | Kiến trúc có thể kiểm thử và bảo trì | EVD-13 | **DAT** — Backend verify `1.141/1.141` qua, `fmt:check` 0 lỗi, `ModularityTests` 3/3 qua, CI PR #50 SUCCESS; Frontend `npm run check` `688/688` qua, CI PR #47 SUCCESS. [Run 02](reports/2026-12-07-local-02/README.md). |
| [NFR-017](non-functional-requirements.md#nfr-017) | Triển khai và nâng cấp schema có kiểm chứng | EVD-07, EVD-10, EVD-13 | **CHUA_DU_DIEU_KIEN** — Fresh schema, append-only migration guard và migration mới `V20261206120000000__add_media_cleanup_tasks.sql` qua trên CI; chưa thực hiện release/rollback qua topology triển khai công khai. [Run 02](reports/2026-12-07-local-02/README.md). |
| [NFR-018](non-functional-requirements.md#nfr-018) | Khả năng tiếp cận luồng cốt lõi | EVD-14 | **CHUA_DU_DIEU_KIEN** — Đã sửa tương phản và accessible name: `0` lỗi `axe-core` mức serious/critical trên 20/20 tổ hợp Chromium; còn cần kiểm thủ công bàn phím/screen reader và luồng checkout. [Run 02](reports/2026-12-07-local-02/README.md). |
| [NFR-019](non-functional-requirements.md#nfr-019) | Tương thích trình duyệt và màn hình | EVD-14 | **CHUA_DU_DIEU_KIEN** — Đã sửa tràn ngang trên `360/390 px` (`21/21` case Chromium qua, `0` tràn ngang); còn thiếu Edge/Firefox/Android/iOS thật và zoom 200%. [Run 02](reports/2026-12-07-local-02/README.md). |
| [NFR-020](non-functional-requirements.md#nfr-020) | Ổn định tài nguyên khi vận hành kéo dài | EVD-01, EVD-09, EVD-12 | **CHUA_DU_DIEU_KIEN** — Có RSS/thread/DB/restart trong 30 phút; chưa đủ soak 2 giờ. [Báo cáo](reports/2026-12-06-local-01/README.md). |

## 2. Sổ bằng chứng source lúc biên soạn ban đầu

Các ghi chú “chưa chạy/chưa đo” dưới đây mô tả lần đối chiếu source ban đầu; kết quả đã thực thi sau đó được ghi ở bảng trên và báo cáo theo mã run.

### EVD-01

**Đường tính giá, query và phân trang — CO_CO_CHE**

- Đã thấy: Có NightlyPriceResolver, query inventory/search, giới hạn phân trang 20/100; có test statement-count khi thêm hotel khớp.
- Còn cần: Chưa đo latency/tải/tài nguyên ở E1/D1/L1; không có số p95 đạt được xác nhận trong lần này.
- Căn cứ:
  - BE: `src/main/java/com/team/hotelbooking/shared/web/PaginationSupport.java`.
  - BE: `src/main/java/com/team/hotelbooking/pricing/domain/service/NightlyPriceResolver.java`.
  - BE: `src/test/java/com/team/hotelbooking/HotelSearchIntegrationTests.java`.

### EVD-02

**Transaction booking và cạnh tranh phòng — CO_CO_CHE**

- Đã thấy: Có transaction tạo đơn/giữ phòng, phân bổ liên tục và khóa room type; test InventoryConcurrency có case 20 luồng tranh phòng cuối.
- Còn cần: Chưa chạy lại test hoặc chứng minh kịch bản 100 request ×20 vòng; cần kiểm cả API và failure injection theo TC.
- Căn cứ:
  - BE: `src/main/java/com/team/hotelbooking/booking/infrastructure/config/BookingConfig.java`.
  - BE: `src/main/java/com/team/hotelbooking/inventory/infrastructure/integration/InventoryReservationDirectoryAdapter.java`.
  - BE: `src/test/java/com/team/hotelbooking/InventoryConcurrencyIntegrationTests.java`.

### EVD-03

**Đăng nhập, băm và xoay token — MOT_PHAN**

- Đã thấy: IdentityConfig dùng PBKDF2-SHA256, salt 16 byte, 600.000 vòng; refresh có khóa/rotation/revoke family.
- Còn cần: Có cooldown gửi email, chưa thấy throttle login đáp ứng 10 lần sai/60 giây trong source đã kiểm. Chưa đo hiệu năng băm hoặc chạy đủ ma trận vòng đời.
- Căn cứ:
  - BE: `src/main/java/com/team/hotelbooking/identity/infrastructure/config/IdentityConfig.java`.
  - BE: `src/main/java/com/team/hotelbooking/identity/application/usecase/impl/LoginService.java`.
  - BE: `src/main/java/com/team/hotelbooking/identity/application/usecase/impl/RefreshTokenService.java`.
  - BE: `src/test/java/com/team/hotelbooking/identity/domain/service/PasswordPolicyTests.java`.

### EVD-04

**Quyền và cookie — CO_CO_CHE**

- Đã thấy: Có JWT converter đọc account/roles/auth_version hiện tại, kiểm quyền ở service và cookie/CSRF riêng.
- Còn cần: Không suy diễn toàn bộ 134 endpoint đã vượt kiểm bảo mật; TLS/cookie thực còn phụ thuộc proxy/cấu hình và cần ma trận thử.
- Căn cứ:
  - BE: `src/main/java/com/team/hotelbooking/shared/security/SecurityConfig.java`.
  - BE: `src/main/java/com/team/hotelbooking/identity/infrastructure/security/CurrentUserJwtConverter.java`.
  - BE: `src/main/java/com/team/hotelbooking/identity/api/AuthCookieManager.java`.
  - BE: `src/test/java/com/team/hotelbooking/identity/api/AuthCookieManagerTests.java`.
  - BE: `src/test/java/com/team/hotelbooking/BookingRoleAccessIntegrationTests.java`.

### EVD-05

**Thanh toán, hoàn và replay — MOT_PHAN**

- Đã thấy: VnpayPaymentService kiểm chữ ký/số tiền/trạng thái, khóa booking trước payment; có test concurrent IPN, rollback và tiền về muộn; refund có version/lịch sử.
- Còn cần: Chưa chạy test trong lượt này; gọi refund provider ngoài transaction DB và chưa chứng minh cơ chế đối soát bền vững cho mọi kết quả chưa chốt. Replay IPN không chứng minh refund gateway đúng một lần.
- Căn cứ:
  - BE: `src/main/java/com/team/hotelbooking/payment/application/service/VnpayPaymentService.java`.
  - BE: `src/main/java/com/team/hotelbooking/payment/infrastructure/config/RefundConfig.java`.
  - BE: `src/main/java/com/team/hotelbooking/payment/application/usecase/impl/RefundService.java`.
  - BE: `src/test/java/com/team/hotelbooking/VnpayPaymentIntegrationTests.java`.

### EVD-06

**Cập nhật theo version — CO_CO_CHE**

- Đã thấy: Một số API dùng expectedVersion; refund có UPDATE kèm version, voucher kiểm version dưới cơ chế repository.
- Còn cần: Phải đối chiếu từng endpoint; PUT rates hiện không có expectedVersion nên nằm ngoài phạm vi bảo đảm này.
- Căn cứ:
  - BE: `src/main/java/com/team/hotelbooking/pricing/voucher/application/usecase/impl/VoucherService.java`.
  - BE: `src/main/java/com/team/hotelbooking/payment/infrastructure/persistence/repository/RefundJpaRepository.java`.
  - BE: `src/main/java/com/team/hotelbooking/pricing/api/dto/request/SetRoomRatesRequest.java`.
  - BE: `src/test/java/com/team/hotelbooking/VoucherIntegrationTests.java`.

### EVD-07

**Gateway HTTPS và cấu hình deploy — MOT_PHAN**

- Đã thấy: Nginx staging cấu hình redirect HTTP, TLS 1.2/1.3 và forwarded proto; Compose có restart policy.
- Còn cần: Chưa kiểm certificate/domain đang chạy hoặc cờ cookie thực; AUTH_COOKIE_SECURE trong Compose có giá trị dự phòng false. Không có kết luận HA/availability từ file cấu hình.
- Căn cứ:
  - INFRA: `nginx/staging.edge.conf`.
  - INFRA: `compose/backend.yaml`.
  - INFRA: `compose/postgres.yaml`.

### EVD-08

**Giới hạn ảnh và R2 — MOT_PHAN**

- Đã thấy: MediaController/ImageIoInspector giới hạn 5 MiB, 16 triệu pixel và JPEG/PNG/WebP; R2 SDK có attempt timeout 10 giây và call timeout 30 giây.
- Còn cần: Cần kiểm giới hạn toàn chuỗi gateway/multipart/service, ảnh biên và cleanup; chưa upload hoặc diễn tập lỗi R2 trong lần này.
- Căn cứ:
  - BE: `src/main/java/com/team/hotelbooking/media/api/controller/MediaController.java`.
  - BE: `src/main/java/com/team/hotelbooking/media/infrastructure/integration/ImageIoInspector.java`.
  - BE: `src/main/java/com/team/hotelbooking/media/infrastructure/config/R2Config.java`.

### EVD-09

**Health, trace và log — MOT_PHAN**

- Đã thấy: Actuator chỉ expose health và ẩn chi tiết; mail health bị tắt. ProblemDetail có code/traceId; log container xoay 10m ×3 file. Infra health-check đi qua gateway và kiểm frontend/backend.
- Còn cần: Không có chứng cứ retention 14 ngày, availability 30 ngày hoặc độ phủ trace/secret toàn chuỗi. Health không kiểm chứng được toàn bộ VNPay/R2/SMTP.
- Căn cứ:
  - BE: `src/main/resources/application.yaml`.
  - BE: `src/main/java/com/team/hotelbooking/shared/web/ProblemDetailFactory.java`.
  - BE: `src/main/java/com/team/hotelbooking/shared/web/GlobalExceptionHandler.java`.
  - INFRA: `scripts/health-check.sh`.
  - INFRA: `compose/backend.yaml`.

### EVD-10

**Sao lưu và phục hồi — CAN_BO_SUNG**

- Đã thấy: Compose khai báo volume dữ liệu PostgreSQL; có cấu trúc triển khai bằng image/cấu hình môi trường.
- Còn cần: Chưa thấy chuỗi backup định kỳ/off-host/R2 và runbook restore đủ mục tiêu trong cây infra đã kiểm; chưa có bản phục hồi chứng minh RPO/RTO.
- Căn cứ:
  - INFRA: `compose/postgres.yaml`.
  - INFRA: `scripts/snapshot-release.sh`.

### EVD-11

**Timeout dịch vụ ngoài — MOT_PHAN**

- Đã thấy: VNPay connect 3 giây, QR request 5 giây, refund request 10 giây; Google connect/read 3 giây; SMTP có timeout trong application.yaml. R2 theo EVD-08.
- Còn cần: Timeout từng dependency không chứng minh deadline đầu-cuối 45 giây; phải kiểm retry/cleanup và lỗi sau khi gateway đã nhận lệnh.
- Căn cứ:
  - BE: `src/main/java/com/team/hotelbooking/payment/infrastructure/integration/VnpayGatewayAdapter.java`.
  - BE: `src/main/java/com/team/hotelbooking/identity/infrastructure/integration/GoogleIdTokens.java`.
  - BE: `src/main/resources/application.yaml`.

### EVD-12

**Metrics, cảnh báo và ngân sách tài nguyên — CAN_BO_SUNG**

- Đã thấy: Có health và log rotation trong file đã kiểm.
- Còn cần: Chưa thấy cấu hình collector/alert đầy đủ, số liệu pool/heap/RSS, hoặc limit CPU/RAM E1 ở Compose backend. Không có chứng cứ alert 5 phút hay soak 2 giờ.
- Căn cứ:
  - BE: `src/main/resources/application.yaml`.
  - INFRA: `compose/backend.yaml`.

### EVD-13

**CI, module và migration — MOT_PHAN**

- Đã thấy: CI backend có clean verify, migration guard bất biến/thứ tự, fresh PostgreSQL smoke và image đã kiểm; có ModularityTests và test upgrade chuyên biệt. Infra có deploy/health/snapshot theo digest.
- Còn cần: Không chạy CI/build/deploy trong lượt này; cần kiểm upgrade từ baseline DB thực và diễn tập chiến lược phục hồi. Có test upgrade một số chuỗi chưa chứng minh mọi baseline vận hành được hỗ trợ.
- Căn cứ:
  - BE: `.github/workflows/ci.yml`.
  - BE: `src/test/java/com/team/hotelbooking/ModularityTests.java`.
  - BE: `src/test/java/com/team/hotelbooking/LegacyCommissionMigrationUpgradeTests.java`.
  - BE: `src/test/java/com/team/hotelbooking/RefundMigrationUpgradeTests.java`.
  - INFRA: `scripts/deploy.sh`.
  - INFRA: `scripts/remote-deploy.sh`.
  - INFRA: `scripts/snapshot-release.sh`.

### EVD-14

**Frontend và trải nghiệm truy cập — CHUA_DANH_GIA**

- Đã thấy: package.json có lint/typecheck/Vitest/build và script npm run check; dùng Node 24 theo engines.
- Còn cần: Chưa kiểm UI/browser/screen reader hoặc thực thi npm run check trong lượt này; cấu trúc thư viện không chứng minh accessibility/compatibility.
- Căn cứ:
  - FE: `package.json`.

## 3. Ưu tiên thực hiện

1. Chạy lại test luồng tiền/phòng/quyền, kiểm version và secret; xác định lỗi nghiệp vụ trước đo tốc độ.
2. Hoàn thiện giới hạn thử đăng nhập, đối soát kết quả gateway chưa rõ, backup/restore và các khoảng trống Must theo bằng chứng thực.
3. Chuẩn bị E1/D1/bộ tải, đo percentile và soak; bổ sung metrics/alerting để giải thích kết quả.
4. Thu thập uptime đủ cửa sổ và chạy ma trận accessibility/browser; ghi ngoại lệ Should còn mở.

Danh sách này là hướng tổ chức triển khai/kiểm chứng tiếp theo. Chưa có thay đổi triển khai hoặc kết quả đo mới được thực hiện trong lần soạn tài liệu này.
