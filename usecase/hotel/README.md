# Hotel — Các Use Case trọng tâm

> Bộ chọn lọc 9 Use Case quan trọng theo yêu cầu, nối tiếp Auth/Booking từ UC-029 đến UC-037. Đối chiếu source backend `features/guest-reviews`, HEAD `8489b76`, ngày 05/12/2026.

## Phạm vi

Tập trung vào tra cứu khách sạn công khai, tạo/sửa hồ sơ, gửi/xét duyệt mở bán, trạng thái bán, loại phòng, phòng vật lý và nhân sự. Các thao tác CRUD cùng một mục tiêu được mô tả trong một UC; đây là bộ trọng tâm, không phải danh sách mọi endpoint của Hotel.

Tiện ích, tra cứu nơi làm việc, lịch sử hồ sơ và màn hình quản trị phụ chưa tách UC riêng. Ảnh/album thuộc Media; giá ngày/báo giá thuộc Pricing; lịch chặn/khả dụng/vận hành lưu trú thuộc Inventory; booking/khiếu nại/đánh giá thuộc Booking; hợp đồng/thu/hoàn thuộc Payment.

## Sơ đồ tổng

![UML Use Case trọng tâm module Hotel](diagrams/hotel-overview.svg)

[Mở SVG đầy đủ](diagrams/hotel-overview.svg) · [Nguồn PlantUML](diagrams/hotel-overview.puml)

## Danh sách Use Case

| Mã | Use Case | Tác nhân chính |
| --- | --- | --- |
| [UC-029](UC-029-browse-hotels.md) | Tra cứu và xem thông tin khách sạn | Người xem |
| [UC-030](UC-030-create-hotel.md) | Tạo hồ sơ khách sạn | Chủ khách sạn, Quản trị viên |
| [UC-031](UC-031-update-hotel.md) | Cập nhật thông tin và chính sách khách sạn | Chủ khách sạn, Quản lý khách sạn |
| [UC-032](UC-032-submit-hotel-review.md) | Gửi hồ sơ khách sạn để xét duyệt | Chủ khách sạn |
| [UC-033](UC-033-review-hotel-publication.md) | Xét duyệt hồ sơ mở bán khách sạn | Quản trị viên |
| [UC-034](UC-034-manage-hotel-sales-status.md) | Quản lý trạng thái mở bán khách sạn | Chủ khách sạn, Quản lý khách sạn, Quản trị viên |
| [UC-035](UC-035-manage-room-types.md) | Thiết lập danh mục loại phòng | Chủ khách sạn, Quản lý khách sạn |
| [UC-036](UC-036-manage-physical-rooms.md) | Thiết lập danh mục phòng vật lý | Chủ khách sạn, Quản lý khách sạn |
| [UC-037](UC-037-manage-hotel-members.md) | Phân công và thu hồi nhân sự khách sạn | Chủ khách sạn, Quản lý khách sạn |

## Quyền và quy ước

- Người xem ở UC-029 có thể chưa đăng nhập. Các thao tác quản lý yêu cầu tài khoản hợp lệ và đúng phạm vi hotel; Owner/Manager là quan hệ với từng khách sạn.
- Liên kết actor–UC thể hiện khả năng tham gia khi đáp ứng điều kiện, không cấp toàn bộ thao tác cho mọi vai trò được vẽ. Ví dụ UC-034: Owner/Manager chỉ tạm ngừng/mở lại, Admin mới khóa/gỡ khóa.
- UC-035/036: Owner/Manager được cập nhật nội dung theo phạm vi; tạo mới còn yêu cầu HOTEL_OWNER ở cả controller và service. Manager chỉ có phân công chưa đủ để tạo. Admin bị requireEditableHotel từ chối ghi nội dung dù đi qua lớp quyền URL tạo mới.
- UC-036 chỉ đặc tả danh mục và kỳ hoạt động. Admin có nhánh cập nhật riêng readiness-only ở API hiện tại nhưng nhánh vận hành đó không được mở rộng thành quyền sửa nội dung; trạng thái buồng phòng sẽ được mô tả ở Inventory.
- Có hồ sơ PENDING thì các luồng sửa nội dung liên quan bị khóa. Đủ điều kiện hồ sơ, ACTIVE và có thể nhận booking là các điều kiện khác nhau: việc nhận đơn còn xét hợp đồng, giá và khả dụng.
- Chỉ Owner hiện tại không có ADMIN gửi hồ sơ. Chỉ Admin quyết định duyệt/từ chối. Admin không quản lý nhân sự; Manager chỉ quản lý Receptionist.
- Sơ đồ UML dùng tác nhân ngoài ranh giới, hình elip cho mục tiêu và đường liên kết không mũi tên; không diễn giải thành thứ tự xử lý. Đăng nhập là điều kiện trước, không thêm include vào mọi UC.
- SVG nhúng trong Markdown; .puml là nguồn để chỉnh sửa và xuất lại.

## Căn cứ và kiểm chứng

- [Business rules](../../business/module-scope-and-rules-draft.md) · [ERD](../../database/erd.md) · [Từ điển dữ liệu](../../database/data-dictionary.md) · [Auth](../auth/README.md) · [Booking](../booking/README.md).
- Các quyền đã đối chiếu controller, service, HotelManagementAccess và cấu hình bean hiện tại. Bộ tài liệu bám source, không lấy mô tả Swagger cũ làm bằng chứng độc lập.
- Các UC đã có xử lý trong source; lượt này chỉ kiểm tài liệu và sơ đồ, chưa chạy lại API/test backend hoặc chứng nhận môi trường triển khai.

Xuất lại sơ đồ bằng Java và PlantUML:

```powershell
java -jar <duong-dan-plantuml.jar> -charset UTF-8 -tsvg -nometadata "diagrams/*.puml"
```
