# Inventory — Các Use Case trọng tâm

> Bộ chọn lọc 9 Use Case quan trọng, nối tiếp Auth/Booking/Hotel từ UC-038 đến UC-046. Đối chiếu backend HEAD `8489b76`, ngày 05/12/2026.

## Phạm vi

Tập trung vào tra cứu khả dụng, xem lịch, quản lý lịch chặn và vận hành lưu trú: gán phòng, nhận/trả phòng, đến muộn, no-show, trạng thái buồng phòng. Các thao tác cùng mục tiêu được gom vào một UC; không tách mỗi endpoint/CRUD thành một tài liệu.

Tạo và hủy booking thuộc Booking; giá/báo giá thuộc Pricing; thanh toán/hoàn tiền thuộc Payment; thiết lập loại phòng, phòng vật lý và kỳ khai thác thuộc Hotel. Dữ liệu cùng được sử dụng để kiểm khả dụng và thực hiện lưu trú.

## Sơ đồ tổng

![UML Use Case trọng tâm module Inventory](diagrams/inventory-overview.svg)

[Mở SVG đầy đủ](diagrams/inventory-overview.svg) · [Nguồn PlantUML](diagrams/inventory-overview.puml)

## Danh sách Use Case

| Mã | Use Case | Tác nhân chính |
| --- | --- | --- |
| [UC-038](UC-038-search-room-availability.md) | Tìm phòng và kiểm tra khả dụng | Người tìm phòng |
| [UC-039](UC-039-view-room-calendar.md) | Xem lịch phòng và lịch chặn | Nhân sự vận hành |
| [UC-040](UC-040-manage-room-blocks.md) | Quản lý lịch chặn phòng | Người quản lý lịch chặn |
| [UC-041](UC-041-assign-physical-rooms.md) | Gán phòng vật lý cho booking | Nhân sự vận hành |
| [UC-042](UC-042-check-in.md) | Làm thủ tục nhận phòng | Nhân sự vận hành |
| [UC-043](UC-043-check-out.md) | Làm thủ tục trả phòng | Nhân sự vận hành |
| [UC-044](UC-044-record-late-arrival.md) | Ghi nhận khách đến muộn | Nhân sự vận hành |
| [UC-045](UC-045-mark-no-show.md) | Ghi nhận khách không đến | Nhân sự vận hành |
| [UC-046](UC-046-update-room-readiness.md) | Cập nhật trạng thái buồng phòng | Nhân sự vận hành |

## Tác nhân và quyền

- **Người tìm phòng**: khách chưa đăng nhập hoặc người dùng đã đăng nhập thực hiện tra cứu công khai.
- **Nhân sự vận hành**: tên nhóm tác nhân UML cho Admin, Owner hiện tại và Manager/Receptionist có phân công ACTIVE tại hotel. Đây không phải một vai trò mới trong database. API quản lý yêu cầu đăng nhập; service kiểm hotel tồn tại, sau đó cho Admin hoặc kiểm quan hệ quản lý hotel.
- **Người quản lý lịch chặn**: nhóm nhân sự vận hành đồng thời có authority ADMIN/HOTEL_OWNER/HOTEL_MANAGER ở controller. Chỉ phân công Manager trong hotel_members chưa tự có authority HOTEL_MANAGER. Receptionist không mặc định được ghi lịch chặn; tài khoản vẫn phải thỏa cả quyền URL lẫn phạm vi hotel.
- Các actor biểu diễn người tương tác với hệ thống. Khách lưu trú có thể cung cấp thông tin cho nhân sự, nhưng không được vẽ là người trực tiếp gọi API check-in/out hoặc thông báo đến muộn.

## Quy ước nghiệp vụ

- Kỳ lưu trú [checkIn, checkOut) loại trừ ngày trả; lịch chặn và lịch xem phòng [startDate, endDate] gồm cả hai đầu. Ngày nghiệp vụ theo Asia/Ho_Chi_Minh.
- Cần phương án phòng liên tục cả kỳ ở; không chỉ lấy số trống từng đêm hoặc tự chuyển khách giữa phòng để ghép kỳ.
- READY/DIRTY mô tả khả năng bàn giao thực tế, không thay lịch trống tương lai hoặc lịch chặn. Gán phòng không giữ tồn thêm lần nữa.
- Giữ chỗ HELD, xác nhận CONFIRMED, giải phóng reservation và job xử lý booking hết hạn là xử lý hỗ trợ các UC Booking/Payment. Không vẽ module nội bộ, database hoặc scheduler thành tác nhân người dùng độc lập của bộ này.
- Các sơ đồ dùng UML: actor ngoài ranh giới hệ thống, hình elip cho mục tiêu và liên kết không mũi tên. Sơ đồ không thể hiện thứ tự xử lý; đăng nhập là điều kiện trước, không include vào mọi UC.
- SVG được nhúng trong Markdown để đọc trên GitHub; .puml là nguồn chỉnh sửa. Các nhánh và giới hạn hiện tại nằm trong mô tả ngắn gọn của từng UC.

## Căn cứ và kiểm chứng

- [Business rules](../../business/module-scope-and-rules-draft.md) · [ERD](../../database/erd.md) · [Từ điển dữ liệu](../../database/data-dictionary.md).
- Module liên quan: [Auth](../auth/README.md), [Booking](../booking/README.md), [Hotel](../hotel/README.md).
- Đối chiếu controller, service, InventoryConfig, HotelCatalogAdapter, HotelDirectoryAdapter và BookingStayAdapter. Không lấy mô tả Swagger cũ làm bằng chứng độc lập.
- Các UC có xử lý trong source hiện tại. Lượt này kiểm nội dung, liên kết và kết xuất sơ đồ; chưa chạy lại API/test backend hoặc xác nhận trên môi trường triển khai.

Xuất lại sơ đồ bằng Java và PlantUML:

```powershell
java -jar <duong-dan-plantuml.jar> -charset UTF-8 -tsvg -nometadata "diagrams/*.puml"
```
