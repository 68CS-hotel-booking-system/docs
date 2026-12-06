# UC-018 — Xem danh sách đơn của khách sạn

[Mục lục module Booking](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-018 |
| Mục tiêu | Tra cứu các booking thuộc đúng khách sạn được phép vận hành. |
| Tác nhân chính | Chủ khách sạn, Quản lý khách sạn, Lễ tân, Quản trị viên |
| Điều kiện trước | Tài khoản hoạt động, đã xác minh; Admin hoặc Owner của hotel, hoặc có phân công vận hành ACTIVE tại hotel đó. |
| Kết quả | Trả danh sách đơn của hotel được phép, có phân trang/lọc trạng thái; không cấp thêm quyền hủy, hoàn tiền hoặc tài chính. |
| Trạng thái triển khai | Có xử lý trong source; chưa chạy lại kiểm thử ở lần viết tài liệu này |

## Sơ đồ Use Case

![Sơ đồ UML UC-018 — Xem danh sách đơn của khách sạn](diagrams/UC-018-list-hotel-bookings.svg)

[Nguồn PlantUML](diagrams/UC-018-list-hotel-bookings.puml)

## Luồng chính

1. Người vận hành chọn khách sạn, trạng thái đơn và trang cần xem.
2. Hệ thống kiểm tài khoản, vai trò/sở hữu/phân công và hotel đích.
3. Hệ thống truy vấn booking theo hotelId được phép và bộ lọc.
4. Hệ thống trả các đơn phù hợp.

## Ngoại lệ và ràng buộc

- Không có quyền theo hotel hoặc hotel không tồn tại: từ chối theo mã phạm vi tương ứng; chỉ có HOTEL_OWNER không mở quyền hotel của người khác.
- Phân công bị thu hồi mất quyền vận hành khi kiểm lại dữ liệu hiện tại.
- Bộ lọc/phân trang sai thì trả lỗi; không có kết quả thì trả danh sách rỗng. Quyền đọc của Manager/Receptionist không bao gồm báo cáo, khiếu nại hoặc doanh thu.

## Tham chiếu

- API: `GET /api/v1/management/hotels/{hotelId}/bookings`.
- Quy tắc: `PV-07` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source backend: `booking/api/controller/ManagementBookingController.java`, `booking/application/usecase/impl/ListManagementBookingsService.java`, `booking/infrastructure/integration/BookingHotelAdapter.java`.
- Mốc đối chiếu: 05/12/2026, backend HEAD `8489b76`; đường Java tương đối với `src/main/java/com/team/hotelbooking/`.
