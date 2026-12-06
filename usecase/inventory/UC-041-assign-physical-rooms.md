# UC-041 — Gán phòng vật lý cho booking

[Mục lục module Inventory](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-041 |
| Mục tiêu | Chọn phòng cụ thể cho toàn bộ hạng mục của booking, hoặc thay phương án trước khi nhận phòng. |
| Tác nhân chính | Nhân sự vận hành (xem [quy ước tác nhân](README.md#tác-nhân-và-quyền)). |
| Điều kiện trước | Đã đăng nhập; là Admin, Owner hiện tại hoặc thành viên ACTIVE đúng khách sạn (Manager/Receptionist); dữ liệu thuộc đúng hotel. Booking ở trạng thái CONFIRMED; có danh sách đầy đủ bookingItemId và roomIds. |
| Kết quả | Lưu phương án ASSIGNED; giữ lịch sử phân công thay thế bằng RELEASED, không giữ tồn thêm lần nữa. |

## Sơ đồ Use Case

![UML UC-041 — Gán phòng vật lý cho booking](diagrams/UC-041-assign-physical-rooms.svg)

[Nguồn PlantUML](diagrams/UC-041-assign-physical-rooms.puml)

## Luồng chính

1. Nhân sự chọn đủ phòng cho từng hạng mục; nếu đã có phân công thì nhập lý do thay đổi.
2. Hệ thống kiểm đúng loại/số lượng, phòng không trùng và có thể phục vụ cả kỳ, không bị chặn hoặc gán chồng.
3. Hệ thống cập nhật phân công và kiểm các đơn giữ/đã xác nhận khác vẫn có phương án liên tục; thất bại thì rollback.

## Ngoại lệ và ràng buộc

- Gửi đầy đủ mọi hạng mục, đúng chính xác quantity; không lặp hạng mục hoặc dùng cùng phòng cho hai suất. Phòng sai hotel/loại/kỳ khai thác bị từ chối.
- Chỉ CONFIRMED được gán/đổi; không đổi sau CHECKED_IN bằng UC này. Đã có phân công thì request cần lý do, kể cả gửi lại cùng lựa chọn.
- Gán phòng chưa yêu cầu READY; tất cả phòng phải READY khi check-in. Đây là cụ thể hóa năng lực đã giữ, không trừ khả dụng lần hai.

## Tham chiếu

- API: `PUT /api/v1/management/hotels/{hotelId}/bookings/{bookingId}/room-assignments`.
- Quy tắc: `BK-06`, `IV-02`, `IV-04`, `IV-08`, `IV-09` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `inventory/api/controller/ManagementStayOperationController.java`, `inventory/application/usecase/impl/AssignRoomsService.java`, `inventory/infrastructure/config/InventoryConfig.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
