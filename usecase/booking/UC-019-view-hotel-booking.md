# UC-019 — Xem chi tiết đơn trong phạm vi khách sạn

[Mục lục module Booking](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-019 |
| Mục tiêu | Xem chi tiết booking để phục vụ vận hành tại khách sạn được phân quyền. |
| Tác nhân chính | Chủ khách sạn, Quản lý khách sạn, Lễ tân, Quản trị viên |
| Điều kiện trước | Đủ quyền vận hành như UC-018; booking thuộc đúng hotel trong đường dẫn. |
| Kết quả | Trả dữ liệu chi tiết booking trong phạm vi được phép; không tự chuyển trạng thái hoặc gán phòng. |
| Trạng thái triển khai | Có xử lý trong source; chưa chạy lại kiểm thử ở lần viết tài liệu này |

## Sơ đồ Use Case

![Sơ đồ UML UC-019 — Xem chi tiết đơn trong phạm vi khách sạn](diagrams/UC-019-view-hotel-booking.svg)

[Nguồn PlantUML](diagrams/UC-019-view-hotel-booking.puml)

## Luồng chính

1. Người vận hành chọn booking từ danh sách khách sạn.
2. Hệ thống kiểm quyền vận hành hiện tại tại hotel.
3. Hệ thống tìm booking bằng bookingId và hotelId, rồi trả chi tiết đã lưu.
4. Người vận hành xem thông tin và chọn nghiệp vụ tiếp theo thuộc đúng module/quyền.

## Ngoại lệ và ràng buộc

- Booking không tồn tại hoặc không thuộc hotel: BOOKING_NOT_FOUND.
- Không đủ quyền/tài khoản hoặc phân công không còn hiệu lực: từ chối.
- Gán phòng, check-in/out, đến muộn và NO_SHOW được thực hiện bởi Inventory, không phát sinh từ thao tác xem.

## Tham chiếu

- API: `GET /api/v1/management/hotels/{hotelId}/bookings/{bookingId}`.
- Quy tắc: `PV-07`, `PV-08` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source backend: `booking/api/controller/ManagementBookingController.java`, `booking/application/usecase/impl/GetManagementBookingDetailService.java`, `booking/application/usecase/impl/ListManagementBookingsService.java`.
- Mốc đối chiếu: 05/12/2026, backend HEAD `8489b76`; đường Java tương đối với `src/main/java/com/team/hotelbooking/`.
