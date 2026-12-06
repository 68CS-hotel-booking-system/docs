# UC-042 — Làm thủ tục nhận phòng

[Mục lục module Inventory](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-042 |
| Mục tiêu | Xác nhận khách đến và bàn giao toàn bộ phòng đã gán của booking. |
| Tác nhân chính | Nhân sự vận hành (xem [quy ước tác nhân](README.md#tác-nhân-và-quyền)). |
| Điều kiện trước | Đã đăng nhập; là Admin, Owner hiện tại hoặc thành viên ACTIVE đúng khách sạn (Manager/Receptionist); dữ liệu thuộc đúng hotel. Booking CONFIRMED, đã gán đủ phòng đúng từng hạng mục, tất cả phòng READY và còn trong thời gian được nhận. |
| Kết quả | Booking và vận hành lưu trú chuyển CHECKED_IN; phân công CHECKED_IN, lưu người và thời điểm nhận. |

## Sơ đồ Use Case

![UML UC-042 — Làm thủ tục nhận phòng](diagrams/UC-042-check-in.svg)

[Nguồn PlantUML](diagrams/UC-042-check-in.puml)

## Luồng chính

1. Nhân sự mở booking đã xác nhận và kiểm tra việc gán phòng/trạng thái buồng phòng.
2. Hệ thống kiểm kỳ nhận, hạn no-show/thông báo đến muộn và đủ số lượng phòng READY.
3. Hệ thống ghi CHECKED_IN cho phân công, trạng thái lưu trú và booking trong transaction rồi trả kết quả.

## Ngoại lệ và ràng buộc

- Ngày hiện tại phải từ checkIn đến trước checkOut. Quá hạn nhận tiêu chuẩn chỉ được nhận nếu có hẹn đến muộn và now còn trước thời điểm hẹn.
- Chưa gán đủ phòng, phòng DIRTY, trạng thái khác CONFIRMED hoặc ngoài hotel: từ chối. Gọi lại sau khi đã nhận không được coi là check-in mới.
- Backend hiện kiểm ngày/kỳ nhận, chưa có điều kiện bắt chờ đúng 14:00 trong ngày checkIn. Không tự thu phụ phí nhận sớm trong thao tác này.

## Tham chiếu

- API: `POST /api/v1/management/hotels/{hotelId}/bookings/{bookingId}/check-in`.
- Quy tắc: `BK-06`, `BK-07`, `IV-09`, `PR-03` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `inventory/api/controller/ManagementStayOperationController.java`, `inventory/application/usecase/impl/CheckInBookingService.java`, `inventory/infrastructure/integration/BookingStayAdapter.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
