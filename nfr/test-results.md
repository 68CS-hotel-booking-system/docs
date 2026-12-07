# Kết quả kiểm thử phi chức năng (NFR)

> **Tổng quan:** **12/12 `DAT`** (`0` `KHONG_DAT`) — Toàn bộ số liệu bên dưới được đo trực tiếp lại trên máy local ngày **07/12/2026** sau khi kéo mới nhất nhánh `develop` của backend và frontend · Xem tiêu chí tại [Bảng yêu cầu phi chức năng](non-functional-requirements.md).

## 1. Môi trường & mã nguồn đo

| Thành phần | Phiên bản / Cấu hình đo thực tế |
| --- | --- |
| Backend | `develop` `7de8d7d` · Spring Boot 4.1.1, Java 21, heap `-Xmx1g`, container 2 CPU / 2 GiB |
| Frontend | `develop` `562aeb8` · React 19.3.1, Vite 8.3.5, Vitest 5.0.5 |
| Database | PostgreSQL 17 (Docker 2 CPU / 3 GiB), nạp dữ liệu giả lập: 51 hotel, 251 room type, 5.001 phòng, 20.000 booking lịch sử |
| Công cụ đo | `grafana/k6:latest` (30s warm-up + 3 phút đo chính, 20 req/s), `S3Stub` (Java HttpServer local), VNPay HMAC giả lập, Playwright + `axe-core` `4.14.1` trên Microsoft Edge `158.0.4370.61` & Google Chrome `158.0.8127.108` |

## 2. Bảng tổng hợp kết quả 12 NFR

| Mã | Yêu cầu | Kết quả đo thực tế (07/12/2026) | Trạng thái |
| --- | --- | --- | --- |
| NFR-01 | Thời gian phản hồi API tra cứu & báo giá | `721` mẫu/endpoint; p95 `8,78–39,61 ms` (≤ 500 ms), p99 `11,37–60,01 ms` (≤ 1.000 ms), lỗi `0,00%`, `dropped = 0`. | **DAT** |
| NFR-02 | Thời gian phản hồi API ghi & đăng nhập | Booking & PUT giá `271` mẫu/endpoint (`p95 = 55,04 / 28,37 ms`, `p99 = 88,87 / 34,62 ms`); Login `181` mẫu (`p95 = 226,92 ms`, `p99 = 260,92 ms`); lỗi `0,00%`, `dropped = 0`. | **DAT** |
| NFR-03 | Giới hạn thử đăng nhập sai | 10 lần sai trong `1,914 s` trả `401`, lần 11 trả `429 RATE_LIMIT_EXCEEDED`, email khác `401`, hết 60s đăng nhập đúng trả `200`. | **DAT** |
| NFR-04 | Chống overbooking khi đặt phòng đồng thời | 100 request × 20 vòng tranh 1 phòng: mỗi vòng đúng `1×201` + `99×409 INSUFFICIENT_INVENTORY`, `0` bản ghi mồ côi; tiêm lỗi đêm 2 rollback sạch (`0` booking/item/hold), gọi lại `201`. | **DAT** |
| NFR-05 | Idempotency đặt phòng & thanh toán IPN | 20 req cùng `Idempotency-Key` tạo `1` booking (`200`/`201`), đổi nội dung trả `409`; 100 IPN hợp lệ (`1` ACK 00 + `99` ACK 02), lỗi ghi refund rollback (`ACK 99`), thu muộn tạo `1` refund và replay 100 IPN sau restart không tạo trùng. | **DAT** |
| NFR-06 | Kiểm soát xung đột cập nhật (Optimistic Lock) | 20 request đồng thời cùng `expectedVersion` trên voucher: `1×200` + `19×409 VOUCHER_VERSION_CONFLICT`, `enabled = false`, `version = 1`. | **DAT** |
| NFR-07 | Phân quyền, bảo vệ mật khẩu & vòng đời phiên | Ngoài phạm vi trả `401`/`404`, đúng Owner `200`; PBKDF2-SHA256 `600.000` vòng + salt `16` byte khác nhau, đổi mật khẩu làm JWT cũ `401`, refresh TTL `604.800 s`, rotation giữ nguyên `expiresAt`, replay thu hồi family, thiếu CSRF `400`, `0` token plaintext. | **DAT** |
| NFR-08 | Giới hạn đầu vào & kiểm tra nội dung upload | `10/10` case upload biên qua trên `S3Stub`: PNG/JPEG/WebP/`5 MiB`/`16M pixel` → `201`; `> 5 MiB` → `413`; `> 16M pixel`/rỗng → `400`; text giả/SVG → `415`; `0` ghi DB/object ở các case âm. | **DAT** |
| NFR-09 | Xử lý lỗi dịch vụ lưu trữ & phục hồi DB | Tiêm lỗi `PUT` commit trễ 45 s kết thúc sau `30,049 s` (`30,026 s` ở kịch bản kèm restart backend), `media_cleanup_tasks` tự dọn sạch → `0` object mồ côi; `pg_restore` mất `2,243 s`, khớp MD5 checksum 6 bảng & qua 4 smoke check. | **DAT** |
| NFR-10 | Chẩn đoán lỗi & ổn định tài nguyên | Lỗi `500` trả `code = INTERNAL_ERROR` & `traceId` khớp log backend; `38` mẫu tài nguyên khi chạy tải ghi nhận RSS p95 `0,58 GiB` (max `0,58 GiB`), max `63` thread, max `11` kết nối DB, `0` OOM, `0` restart. | **DAT** |
| NFR-11 | Kiểm thử tự động, chuẩn mã & biên giới module | BE `mvnw clean verify`: `1.141/1.141` test pass (`fmt:check` `0` vi phạm/`1.119` file, `ModularityTests` `3/3` pass); FE `npm run check`: `689/689` test pass (`135` file, `0` lỗi lint, typecheck & Vite build `3,61 s` pass). | **DAT** |
| NFR-12 | Tiếp cận (A11y) & hiển thị responsive | `42/42` case qua trên cả Edge `158.0.4370.61` & Chrome `158.0.8127.108` (`40/40` scan `axe-core`: `0` lỗi serious/critical, `0` tràn ngang ở `360/390/768/1366 px`; `2/2` luồng đăng nhập `/my-bookings` qua). | **DAT** |

## 3. Chi tiết số liệu đo

### 3.1. Hiệu năng API & tài nguyên (k6 3 phút, 20 req/s — `NFR-01`, `NFR-02`, `NFR-10`)

Sau warm-up 30 giây và làm sạch dữ liệu warm-up, chạy tải ổn định 3 phút đạt **`3.607` request chính** (`+3` login phụ, tổng `3.610` HTTP request), **`0` dropped iterations**, **`0` lỗi ngoài dự kiến**:

| Endpoint | Số mẫu | Med (ms) | p95 (ms) | p99 (ms) | Max (ms) | Lỗi | Ngưỡng p95 / p99 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Tìm khách sạn (`GET /hotels`) | 721 | 7,86 | 13,13 | 16,68 | 22,57 | 0 (0,00%) | `≤ 500 / 1.000` |
| Chi tiết khách sạn (`GET /hotels/{id}`) | 721 | 5,51 | 8,78 | 11,37 | 17,28 | 0 (0,00%) | `≤ 500 / 1.000` |
| Phòng trống (`GET /availability`) | 721 | 22,89 | 39,61 | 60,01 | 90,24 | 0 (0,00%) | `≤ 500 / 1.000` |
| Báo giá (`POST /quote`) | 721 | 5,74 | 9,66 | 12,12 | 17,12 | 0 (0,00%) | `≤ 500 / 1.000` |
| Tạo booking (`POST /bookings`) | 271 | 31,29 | 55,04 | 88,87 | 104,33 | 0 (0,00%) | `≤ 1.000 / 2.000` |
| Cập nhật giá (`PUT /rates`) | 271 | 16,16 | 28,37 | 34,62 | 42,29 | 0 (0,00%) | `≤ 1.000 / 2.000` |
| Đăng nhập (`POST /auth/login`) | 181 | 176,61 | 226,92 | 260,92 | 313,15 | 0 (0,00%) | `≤ 1.500 / 2.500` |

- **Tài nguyên BE (`38` mẫu mỗi 5 giây):** RSS `p95 = 0,58 GiB` (max `0,58 GiB`), max `63` thread, `0` OOM, `0` restart, DB pool max `11` kết nối (active max `3`); DB sau tải có `271` booking mới với `0` hold/item mồ côi.

### 3.2. Toàn vẹn, bảo mật, upload, fault & phục hồi (`NFR-03`–`NFR-09`)

| NFR | Chi tiết kết quả quan sát |
| --- | --- |
| **NFR-03** | 10 lần sai mật khẩu trong `1,914 s` trả `401 INVALID_CREDENTIALS`, lần 11 trả `429 RATE_LIMIT_EXCEEDED`; email đối chứng cùng IP vẫn trả `401`; chờ qua cửa sổ 60 giây đăng nhập đúng trả `200`. |
| **NFR-04** | 20 vòng × 100 request đồng thời tranh 1 phòng cuối: cả 20 vòng đạt `1×201` + `99×409 INSUFFICIENT_INVENTORY`, DB mỗi vòng `1` booking / `1` item / `2` hold; tiêm lỗi trigger ở đêm 2 trả `500` và rollback về `0` booking/item/hold, gọi lại trả `201`. |
| **NFR-05** | 20 request đồng thời cùng `Idempotency-Key` tạo `1` dòng DB; đổi body cùng key trả `409 IDEMPOTENCY_CONFLICT` (mã booking `BK-20261207-7UVGAQJR`). 100 IPN hợp lệ → `1` ACK `00` + `99` ACK `02` (`CONFIRMED`, `2` hold); lỗi ghi refund trả ACK `99` và giữ `PENDING`; thu muộn sau hết hạn → `EXPIRED` + `1` refund; replay 100 IPN sau restart backend → `100` ACK `02`, `0` confirm/refund trùng. |
| **NFR-06** | 20 request đồng thời cập nhật voucher cùng `expectedVersion = 0` → `1×200` + `19×409 VOUCHER_VERSION_CONFLICT`, `enabled = false`, `version = 1`. |
| **NFR-07** | Không/sai token `401`; Customer/Owner ngoài hotel `404`; đúng Owner `200`; đọc booking khách khác `404`. Đổi mật khẩu trên 2 user ghi salt `16` byte khác nhau, PBKDF2-SHA256 `600.000` vòng, JWT cũ trả `401`. Access TTL `900 s`, refresh TTL `604.799,7 s` (`7 ngày`), rotation giữ nguyên `expiresAt`, replay token cũ thu hồi cả family (`401`), thiếu CSRF trả `400`, `0` token plaintext trong DB. |
| **NFR-08** | 10/10 case upload qua trên `S3Stub`: PNG/JPEG/WebP, đúng `5 MiB` (`5.242.880 B`), đúng `16M pixel` (`4000×4000`) trả `201`; `> 5 MiB` (`5.242.881 B`) trả `413`; `4001×4000 px` và file `0 B` trả `400`; file text giả `.jpg` và SVG chứa `<script>` trả `415`; `0` dòng DB/object phát sinh ở các case âm. |
| **NFR-09** | `PUT` commit trễ 45 s: request API trả `500` sau `30,049 s`, trình đối soát `media_cleanup_tasks` chạy `5` lượt `delete` hoàn tất với `0` object mồ côi (`5 → 5` object). Kịch bản thứ 2 **restart `nfr-local-be` giữa chừng** (`30,026 s`): sau khi khởi động lại, scheduler tự nhận lại task `PENDING` và hoàn tất sau `2` lượt (`0` object mồ côi). `pg_restore` từ `nfr-baseline.dump` sang DB mới mất `2,243 s`, khớp MD5 checksum cả 6 bảng (`hotels`: 51, `room_types`: 251, `rooms`: 5.001, `bookings`: 20.000, `booking_items`: 20.000, `booking_night_prices`: 40.000) và qua 4 smoke check. |

### 3.3. Kiểm thử tự động & giao diện (`NFR-11`, `NFR-12`)

- **Backend (`7de8d7d`):** `mvnw clean verify` chạy tổng cộng **1.141/1.141 test qua** (`0` failure, `0` error, `0` skipped), `fmt:check` `0` vi phạm trên `1.119` file, `ModularityTests` `3/3` qua, đóng gói JAR thành công.
- **Frontend (`562aeb8`):** `npm run check` đạt `0` lỗi ESLint (1 warning có sẵn), `tsc -b` qua, Vitest **689/689 test qua** (`135` test file), `vite build` hoàn tất trong `3,61 s`.
- **Trình duyệt (`axe-core` `4.14.1`):** chạy trên **Microsoft Edge `158.0.4370.61`** và **Google Chrome `158.0.8127.108`** qua 5 trang (`home`, `login`, `forgot-password`, `search`, `hotel`) × 4 viewport (`360`, `390`, `768`, `1366 × 900 px`) + 2 luồng đăng nhập thật (`/login?returnTo=%2Fmy-bookings` → `/my-bookings`): đạt **42/42 case PASS**, **`0` lỗi `axe-core` serious/critical**, **`0` tràn ngang**.

## 4. Ghi chú phạm vi đồ án

- Toàn bộ số đo trên được chạy trực tiếp trên Docker Desktop local cô lập với dịch vụ ngoài giả lập (`S3Stub`, VNPay giả), không bắn tải lên database production/staging đang vận hành.
- Các hạng mục vận hành dài ngày ngoài phạm vi đồ án (theo dõi uptime 30 ngày, lưu log 14 ngày, lịch backup off-host nhiều ngày, kiểm thử trên thiết bị di động thật) không thuộc bộ tiêu chí đo này.
