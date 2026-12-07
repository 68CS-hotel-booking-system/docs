# Bảng yêu cầu phi chức năng (NFR)

> Mốc đối chiếu & đo thực tế: **07/12/2026** · Backend `develop` `7de8d7d` · Frontend `develop` `562aeb8` · Xem số đo chi tiết tại [Kết quả kiểm thử NFR](test-results.md).

## Phạm vi đánh giá

- Bộ tiêu chí thiết kế gọn theo chuẩn **ISO/IEC 25010** cho phạm vi **đồ án sinh viên**, chỉ giữ các yêu cầu **đo trực tiếp được ngay** trên Docker local, CI và dịch vụ giả lập (`S3Stub`, VNPay giả).
- **Ưu tiên:** `Must` (bắt buộc nghiệm thu) · `Should` (mục tiêu ưu tiên).
- **Trạng thái:** `DAT` (đạt mọi tiêu chí trong phạm vi đo) · `KHONG_DAT` (có tiêu chí không đạt).

## Danh sách 12 NFR

| Mã | Nhóm | Yêu cầu | Ưu tiên | Tiêu chí nghiệm thu | Cách kiểm chứng | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- |
| NFR-01 | Hiệu năng | Thời gian phản hồi API tra cứu & báo giá | Should | Chạy tải k6 3 phút (20 req/s, `dropped = 0`): mỗi endpoint đọc ≥ 150 mẫu, `p95 ≤ 500 ms`, `p99 ≤ 1.000 ms`, tỷ lệ lỗi `< 1%`. | Đo `http_req_duration` k6 theo từng endpoint trên fixture 51 hotel / 5.001 phòng / 20.000 booking lịch sử. | **DAT** |
| NFR-02 | Hiệu năng | Thời gian phản hồi API ghi & đăng nhập | Should | Chạy tải k6 3 phút (20 req/s, `dropped = 0`): tạo booking & `PUT` giá ≥ 150 mẫu (`p95 ≤ 1.000 ms`, `p99 ≤ 2.000 ms`); đăng nhập ≥ 150 mẫu (`p95 ≤ 1.500 ms`, `p99 ≤ 2.500 ms`); lỗi `< 1%`. | Đo k6 tách nhóm write/auth, đối chiếu bản ghi DB sau chạy tải. | **DAT** |
| NFR-03 | Bảo mật | Giới hạn thử đăng nhập sai | Must | Tối đa 10 lần sai trong 60 giây cùng cặp `(IP, email)` trả `401`; từ lần 11 trả `429 RATE_LIMIT_EXCEEDED`; không chặn chéo email khác; hết 60 giây đăng nhập đúng trả `200`. | Gửi 11 lần sai liên tiếp, thử email đối chứng và kiểm tra phục hồi sau 60 giây. | **DAT** |
| NFR-04 | Toàn vẹn | Chống overbooking khi đặt phòng đồng thời | Must | 100 request × 20 vòng tranh 1 phòng cuối: mỗi vòng đúng `1` booking thành công + `99` trả `409 INSUFFICIENT_INVENTORY`, `0` bản ghi mồ côi; lỗi giữa transaction rollback sạch. | Barrier concurrency 100 luồng × 20 vòng trên PostgreSQL + tiêm lỗi giữa transaction. | **DAT** |
| NFR-05 | Toàn vẹn | Idempotency đặt phòng & thanh toán IPN | Must | Trùng `Idempotency-Key` (20 req) tạo đúng `1` booking, đổi nội dung trả `409`; phát lại 100 IPN hợp lệ / thu muộn / lỗi ghi refund / sau restart không xác nhận hay hoàn trùng. | Kiểm `Idempotency-Key` và phát lại 100 IPN đồng thời + sau restart + trigger lỗi ghi refund. | **DAT** |
| NFR-06 | Toàn vẹn | Kiểm soát xung đột cập nhật (Optimistic Lock) | Must | 20 request đồng thời cùng `expectedVersion` (voucher): đúng `1×200` + `19×409 VOUCHER_VERSION_CONFLICT`, `version` tăng đúng 1. | Đọc version trước, gửi 20 request đồng thời và đối chiếu trạng thái DB. | **DAT** |
| NFR-07 | Bảo mật | Phân quyền, bảo vệ mật khẩu & vòng đời phiên | Must | Ngoài phạm vi trả `401`/`404`; `0` mật khẩu/token plaintext; PBKDF2-SHA256 `600.000` vòng + salt `16` byte; đổi mật khẩu hủy JWT cũ; refresh rotation + replay thu hồi family + kiểm CSRF. | Gọi API theo role/token sai phạm vi, kiểm hash DB, rotation, replay refresh token và header CSRF. | **DAT** |
| NFR-08 | Bảo mật | Giới hạn đầu vào & kiểm tra nội dung upload | Must | Từ chối đúng mã dữ liệu sai biên (`> 5 MiB` → `413`, sai định dạng/SVG → `415`, `> 16M pixel`/rỗng → `400`), `0` bản ghi DB/object lỗi; JPEG/PNG/WebP hợp lệ trả `201`. | Chạy 10 case upload biên (hợp lệ, `5 MiB`, `> 5 MiB`, `16M px`, `> 16M px`, rỗng, giả định dạng) với `S3Stub`. | **DAT** |
| NFR-09 | Tin cậy | Xử lý lỗi dịch vụ lưu trữ & phục hồi DB | Must | Upload lỗi/timeout kết thúc `≤ 45 s`, tự dọn object mồ côi kể cả sau restart backend; `pg_restore` thành công `≤ 60 s`, khớp MD5 checksum 6 bảng & qua smoke test. | Tiêm lỗi `PUT` commit trễ 45 s trên `S3Stub` (thường & kèm restart backend); chạy `pg_restore` sang DB mới. | **DAT** |
| NFR-10 | Khả quan sát | Chẩn đoán lỗi & ổn định tài nguyên | Should | Lỗi `500` trả `code`/`traceId` đối chiếu được với log server; trong lượt tải 3 phút (20 req/s) đạt `0` OOM, `0` restart, RSS backend `p95 ≤ 1,5 GiB` (giới hạn 2 GiB). | Đối chiếu `traceId` với `docker logs`; lấy mẫu RSS/thread/DB connection mỗi 5 giây trong suốt lượt tải. | **DAT** |
| NFR-11 | Bảo trì | Kiểm thử tự động, chuẩn mã & biên giới module | Must | `0` lỗi build, format, lint, typecheck và unit/integration test trên BE & FE; `ModularityTests` `0` vi phạm. | Chạy BE `mvnw clean verify` (`fmt:check`, `ModularityTests`) và FE `npm run check`. | **DAT** |
| NFR-12 | Trải nghiệm | Tiếp cận (A11y) & hiển thị responsive | Should | Quét `axe-core` `0` lỗi serious/critical và `0` tràn ngang (`scrollWidth === innerWidth`) trên 5 trang chính × 4 viewport (`360/390/768/1366 px`) trên Chrome & Edge; luồng đăng nhập hoạt động đúng. | Chạy Playwright trên Chrome & Edge + `axe-core` (40 tổ hợp scan + 2 luồng đăng nhập `/my-bookings`). | **DAT** |

## Tài liệu tham chiếu

- **Kết quả đo thực tế chi tiết:** [test-results.md](test-results.md)
- **Chuẩn tham khảo:** ISO/IEC 25010:2023, OWASP ASVS 5.0.0, WCAG 2.2, k6 metrics & thresholds.
