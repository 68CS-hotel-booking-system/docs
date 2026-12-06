# UC-043 — Làm thủ tục trả phòng

[Mục lục module Inventory](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-043 |
| Mục tiêu | Kết thúc việc ở của khách và đưa phòng đã sử dụng về trạng thái chờ dọn. |
| Tác nhân chính | Nhân sự vận hành (xem [quy ước tác nhân](README.md#tác-nhân-và-quyền)). |
| Điều kiện trước | Đã đăng nhập; là Admin, Owner hiện tại hoặc thành viên ACTIVE đúng khách sạn (Manager/Receptionist); dữ liệu thuộc đúng hotel. Booking đang CHECKED_IN. |
| Kết quả | Booking/trạng thái lưu trú và phân công chuyển CHECKED_OUT; các phòng đã dùng chuyển DIRTY. |

## Sơ đồ Use Case

![UML UC-043 — Làm thủ tục trả phòng](diagrams/UC-043-check-out.svg)

[Nguồn PlantUML](diagrams/UC-043-check-out.puml)

## Luồng chính

1. Nhân sự mở booking đang ở và xác nhận trả phòng.
2. Hệ thống kiểm trạng thái, khóa loại phòng liên quan rồi ghi nhận trả các phòng đã gán.
3. Hệ thống chuyển phòng sang DIRTY, đồng bộ trạng thái booking và lưu người/thời điểm thao tác.

## Ngoại lệ và ràng buộc

- Booking chưa nhận phòng hoặc đã trả/hủy/no-show: từ chối; không thực hiện check-out lặp.
- Trả sớm không tự giải phóng các đêm còn lại của kỳ đã đặt để mở bán lại. UC này không tự đổi ngày trả trên booking.
- Không thu thêm phụ phí hoặc tự hoàn tiền trong luồng này; việc thu/hoàn thuộc Payment theo nghiệp vụ riêng.

## Tham chiếu

- API: `POST /api/v1/management/hotels/{hotelId}/bookings/{bookingId}/check-out`.
- Quy tắc: `BK-08`, `IV-09`, `PR-03` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `inventory/api/controller/ManagementStayOperationController.java`, `inventory/application/usecase/impl/CheckOutBookingService.java`, `inventory/infrastructure/integration/BookingStayAdapter.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
