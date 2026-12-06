# UC-016 — Xem chi tiết đơn của tôi

[Mục lục module Booking](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-016 |
| Mục tiêu | Xem trạng thái, kỳ ở, thông tin liên hệ và số tiền đã chốt của một đơn do mình đặt. |
| Tác nhân chính | Khách hàng |
| Điều kiện trước | Đăng nhập bằng tài khoản đang hoạt động và sở hữu booking cần xem. |
| Kết quả | Trả chi tiết booking từ dữ liệu/snapshot đã lưu; không tính lại lịch sử theo giá hoặc cấu hình hotel mới. |
| Trạng thái triển khai | Có xử lý trong source; chưa chạy lại kiểm thử ở lần viết tài liệu này |

## Sơ đồ Use Case

![Sơ đồ UML UC-016 — Xem chi tiết đơn của tôi](diagrams/UC-016-view-my-booking.svg)

[Nguồn PlantUML](diagrams/UC-016-view-my-booking.puml)

## Luồng chính

1. Khách chọn một đơn trong danh sách hoặc mở liên kết chi tiết.
2. Hệ thống kiểm tài khoản và tìm booking theo bookingId cùng customerId đăng nhập.
3. Hệ thống trả liên hệ người đặt/người ở, hạng mục, giá đêm, tổng tiền, thời gian và trạng thái đã lưu.
4. Ứng dụng hiển thị các hành động tiếp theo theo trạng thái và quyền tương ứng.

## Ngoại lệ và ràng buộc

- Đơn không tồn tại hoặc thuộc người khác: trả BOOKING_NOT_FOUND như cùng trường hợp không tìm thấy.
- Tài khoản không hoạt động/phiên không hợp lệ: từ chối.
- Đọc chi tiết không tự xác nhận thanh toán, gia hạn giữ phòng hoặc sửa booking. Điều kiện hủy lấy từ UC-017.

## Tham chiếu

- API: `GET /api/v1/bookings/{bookingId}`.
- Quy tắc: `PV-08` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source backend: `booking/api/controller/BookingController.java`, `booking/application/usecase/impl/GetCustomerBookingDetailService.java`, `booking/application/result/BookingDetailResult.java`.
- Mốc đối chiếu: 05/12/2026, backend HEAD `8489b76`; đường Java tương đối với `src/main/java/com/team/hotelbooking/`.
