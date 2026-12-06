# UC-015 — Xem danh sách đơn của tôi

[Mục lục module Booking](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-015 |
| Mục tiêu | Tra cứu các đơn do tài khoản hiện tại đặt, có phân trang và lọc trạng thái. |
| Tác nhân chính | Khách hàng |
| Điều kiện trước | Có phiên xác thực hợp lệ và tài khoản đang hoạt động. |
| Kết quả | Trả danh sách đơn trong phạm vi customer hiện tại; không cập nhật trạng thái hoặc giá đơn. |
| Trạng thái triển khai | Có xử lý trong source; chưa chạy lại kiểm thử ở lần viết tài liệu này |

## Sơ đồ Use Case

![Sơ đồ UML UC-015 — Xem danh sách đơn của tôi](diagrams/UC-015-list-my-bookings.svg)

[Nguồn PlantUML](diagrams/UC-015-list-my-bookings.puml)

## Luồng chính

1. Khách mở Đặt phòng của tôi, chọn trạng thái hoặc trang cần xem.
2. Hệ thống lấy customerId từ danh tính đăng nhập và kiểm điều kiện tài khoản.
3. Hệ thống truy vấn đơn của customer, áp bộ lọc trạng thái và phân trang.
4. Hệ thống trả tóm tắt các đơn phù hợp để khách chọn xem chi tiết.

## Ngoại lệ và ràng buộc

- Trạng thái lọc không hợp lệ hoặc vượt giới hạn phân trang: trả lỗi dữ liệu.
- Không có đơn phù hợp: trả danh sách rỗng.
- Phạm vi theo người đặt, không mở rộng bằng email/tên người lưu trú hay customerId client tự gửi.

## Tham chiếu

- API: `GET /api/v1/bookings`.
- Quy tắc: `PV-08` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source backend: `booking/api/controller/BookingController.java`, `booking/application/usecase/impl/ListCustomerBookingsService.java`, `booking/infrastructure/persistence/adapter/JpaBookingRepositoryAdapter.java`.
- Mốc đối chiếu: 05/12/2026, backend HEAD `8489b76`; đường Java tương đối với `src/main/java/com/team/hotelbooking/`.
