# UC-014 — Tạo đơn đặt phòng

[Mục lục module Booking](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-014 |
| Mục tiêu | Đặt một hoặc nhiều loại phòng cùng khách sạn và kỳ ở, chốt giá/điều khoản và giữ phòng để thanh toán. |
| Tác nhân chính | Khách hàng |
| Điều kiện trước | Đăng nhập bằng tài khoản hoạt động, đã xác minh email; hotel/loại phòng nhận đặt, hợp đồng phù hợp còn hiệu lực; kỳ ở, sức chứa, giá và khả năng phân bổ phòng hợp lệ. |
| Kết quả | Có booking PENDING_PAYMENT với hạn giữ, snapshot liên hệ/giá đêm/chính sách hủy/hoa hồng và giữ phòng; có giữ lượt voucher nếu áp mã. Chưa xác nhận đã thanh toán. |
| Trạng thái triển khai | Có xử lý trong source; chưa chạy lại kiểm thử ở lần viết tài liệu này |

## Sơ đồ Use Case

![Sơ đồ UML UC-014 — Tạo đơn đặt phòng](diagrams/UC-014-create-booking.svg)

[Nguồn PlantUML](diagrams/UC-014-create-booking.puml)

## Luồng chính

1. Khách chọn ngày ở, loại phòng, số lượng/người ở; cung cấp liên hệ người đặt/người lưu trú và mã giảm nếu có.
2. Ứng dụng gửi yêu cầu tạo đơn, có thể kèm tổng báo giá đã chấp nhận và Idempotency-Key.
3. Hệ thống tính lại báo giá, kiểm điều kiện và chụp chính sách hủy áp dụng.
4. Trong cùng transaction, hệ thống lưu đơn/giá đêm, giữ lượt voucher nếu có, chụp hợp đồng hoa hồng và giữ đủ phòng liên tục.
5. Hệ thống trả mã đơn, tổng cần trả, trạng thái và hạn thanh toán để khách tiếp tục ở module Payment.

## Ngoại lệ và ràng buộc

- Giá thay đổi so với quotedTotalAmount thì trả PRICE_CHANGED; cần lấy báo giá và xác nhận lại.
- Thiếu phòng xuyên suốt kỳ ở, voucher không còn hợp lệ/lượt hoặc không có hợp đồng phù hợp: không hoàn tất tạo; rollback toàn bộ dữ liệu liên quan.
- Idempotency-Key tùy chọn gồm 1–100 ký tự chữ/số/_/-. Cùng khóa và cùng nội dung trả đơn cũ; đổi nội dung trả IDEMPOTENCY_CONFLICT. Không gửi khóa thì không có bảo đảm chống tạo lặp bằng cơ chế này.
- Kỳ ở [checkIn,checkOut), tối đa 30 đêm; mặc định giữ 15 phút. Giờ dự kiến không tự phát sinh phụ thu; gán số phòng thực tế thuộc Inventory.

## Tham chiếu

- API: `POST /api/v1/bookings`.
- Quy tắc: `PV-01`, `PV-03`, `BK-01`, `BK-02`, `BK-03`, `BK-04`, `IV-02`, `IV-03`, `PR-08` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source backend: `booking/api/controller/BookingController.java`, `booking/api/dto/request/CreateBookingRequest.java`, `booking/application/usecase/impl/CreateBookingService.java`, `booking/infrastructure/config/BookingConfig.java`, `booking/domain/model/Booking.java`, `pricing/domain/service/NightlyPriceResolver.java`.
- Mốc đối chiếu: 05/12/2026, backend HEAD `8489b76`; đường Java tương đối với `src/main/java/com/team/hotelbooking/`.
