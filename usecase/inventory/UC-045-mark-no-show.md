# UC-045 — Ghi nhận khách không đến

[Mục lục module Inventory](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-045 |
| Mục tiêu | Kết thúc đơn khách không đến nhận và giải phóng các đêm chưa dùng theo quy tắc no-show. |
| Tác nhân chính | Nhân sự vận hành (xem [quy ước tác nhân](README.md#tác-nhân-và-quyền)). |
| Điều kiện trước | Đã đăng nhập; là Admin, Owner hiện tại hoặc thành viên ACTIVE đúng khách sạn (Manager/Receptionist); dữ liệu thuộc đúng hotel. Booking CONFIRMED chưa nhận; đã tới hạn nhận và không còn hẹn đến muộn trong tương lai. |
| Kết quả | Booking/lưu trú NO_SHOW; giải phóng phân công và các reservation chưa dùng từ ngày nghiệp vụ hiện tại, giữ lịch sử. |

## Sơ đồ Use Case

![UML UC-045 — Ghi nhận khách không đến](diagrams/UC-045-mark-no-show.svg)

[Nguồn PlantUML](diagrams/UC-045-mark-no-show.puml)

## Luồng chính

1. Nhân sự xác định khách không đến và gửi yêu cầu no-show kèm lý do nếu có.
2. Hệ thống kiểm hạn nhận/hẹn đến muộn, khóa các loại phòng liên quan.
3. Hệ thống giải phóng phân công và các đêm chưa dùng, ghi NO_SHOW và đồng bộ booking.

## Ngoại lệ và ràng buộc

- Hạn mặc định là 00:00 ngày sau checkIn theo giờ Việt Nam. Chưa tới hạn hoặc now còn trước giờ hẹn đến muộn: từ chối; không tự đánh dấu chỉ vì quá giờ.
- Chỉ CONFIRMED được chuyển mới sang NO_SHOW. Gọi lại booking đã NO_SHOW trả lịch sử và số đêm giải phóng thêm bằng 0.
- Giữ các đêm đã qua; không chuyển phòng sang DIRTY vì khách chưa ở. Không tự hoàn khoản đã thu hoặc thu thêm tiền trong UC này.

## Tham chiếu

- API: `POST /api/v1/management/hotels/{hotelId}/bookings/{bookingId}/no-show`.
- Quy tắc: `BK-10`, `BK-11`, `IV-07`, `PV-04` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `inventory/api/controller/ManagementStayOperationController.java`, `inventory/application/usecase/impl/MarkNoShowService.java`, `inventory/infrastructure/integration/BookingStayAdapter.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
