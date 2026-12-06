# UC-044 — Ghi nhận khách đến muộn

[Mục lục module Inventory](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-044 |
| Mục tiêu | Lưu giờ khách dự kiến đến muộn để giữ hiệu lực nhận phòng trong giới hạn kỳ đã đặt. |
| Tác nhân chính | Nhân sự vận hành (xem [quy ước tác nhân](README.md#tác-nhân-và-quyền)). |
| Điều kiện trước | Đã đăng nhập; là Admin, Owner hiện tại hoặc thành viên ACTIVE đúng khách sạn (Manager/Receptionist); dữ liệu thuộc đúng hotel. Booking CONFIRMED; expectedArrivalAt sau now và trước 00:00 ngày checkOut theo giờ Việt Nam. |
| Kết quả | Lưu thời điểm/ghi chú đến muộn; booking giữ CONFIRMED, ngày ở và giá không đổi. |

## Sơ đồ Use Case

![UML UC-044 — Ghi nhận khách đến muộn](diagrams/UC-044-record-late-arrival.svg)

[Nguồn PlantUML](diagrams/UC-044-record-late-arrival.puml)

## Luồng chính

1. Nhân sự tiếp nhận thông báo của khách, nhập thời điểm dự kiến đến và ghi chú.
2. Hệ thống kiểm quyền, trạng thái và giới hạn thời điểm so với now/ngày trả.
3. Hệ thống lưu thông báo; check-in và no-show sau đó xét thời điểm hẹn còn hiệu lực.

## Ngoại lệ và ràng buộc

- Không ghi cho booking đã CHECKED_IN/CHECKED_OUT/NO_SHOW hoặc không còn CONFIRMED.
- Thời điểm bằng/trước now hoặc từ 00:00 ngày checkOut trở đi: từ chối. Hẹn còn hiệu lực khi now còn trước expectedArrivalAt.
- Thao tác do nhân sự thực hiện; không phải endpoint khách tự thông báo. Không gia hạn checkOut, tính lại giá hoặc bảo đảm nhận phòng sau thời điểm hẹn.

## Tham chiếu

- API: `POST /api/v1/management/hotels/{hotelId}/bookings/{bookingId}/late-arrival`.
- Quy tắc: `BK-09`, `BK-10`, `PV-04` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `inventory/api/controller/ManagementStayOperationController.java`, `inventory/application/usecase/impl/RecordLateArrivalService.java`, `inventory/infrastructure/integration/BookingStayAdapter.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
