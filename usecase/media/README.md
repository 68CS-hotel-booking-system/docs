# Media — Các Use Case trọng tâm

> Bộ chọn lọc 5 Use Case quan trọng, nối tiếp Inventory từ UC-047 đến UC-051. Đối chiếu backend HEAD `8489b76`, ngày 05/12/2026.

## Phạm vi

Tập trung vào bộ ảnh khách sạn, album, ảnh loại phòng, avatar và xem ảnh theo quyền. Tải ảnh, chọn ảnh bìa và thay bộ ảnh được mô tả cùng mục tiêu cập nhật bộ ảnh; các CRUD album cũng được gom thành một UC.

Hotel quản lý hồ sơ/trạng thái công khai và quyền với từng khách sạn; Media quản lý tệp, metadata, liên kết ảnh và URL truy cập. Không tách mỗi endpoint thành một UC và không bổ sung chức năng chưa có trong source.

## Sơ đồ tổng

![UML Use Case trọng tâm module Media](diagrams/media-overview.svg)

[Mở SVG đầy đủ](diagrams/media-overview.svg) · [Nguồn PlantUML](diagrams/media-overview.puml)

## Danh sách Use Case

| Mã | Use Case | Tác nhân chính |
| --- | --- | --- |
| [UC-047](UC-047-update-hotel-gallery.md) | Cập nhật bộ ảnh khách sạn | Người quản lý ảnh |
| [UC-048](UC-048-manage-hotel-image-albums.md) | Quản lý album ảnh khách sạn | Người quản lý ảnh |
| [UC-049](UC-049-attach-room-type-image.md) | Gắn ảnh cho loại phòng | Người quản lý ảnh |
| [UC-050](UC-050-update-user-avatar.md) | Cập nhật ảnh đại diện | Người dùng |
| [UC-051](UC-051-view-gallery-and-images.md) | Xem bộ ảnh và truy cập ảnh | Người xem ảnh |

## Tác nhân và quyền

- **Người quản lý ảnh**: tên nhóm tác nhân UML, không phải vai trò mới trong database; tài khoản phải đạt quyền URL và quan hệ với hotel tương ứng từng thao tác trong bảng dưới.
- **Người dùng**: người đã đăng nhập cập nhật avatar của chính mình; không cần HOTEL_OWNER.
- **Người xem ảnh**: khách chưa đăng nhập xem ảnh công khai, hoặc tài khoản được cấp quyền xem ảnh riêng. Liên kết actor–UC không cấp quyền xem mọi ảnh.

| Thao tác | Điều kiện quyền hiện tại |
| --- | --- |
| Upload ảnh hotel, gắn ảnh loại phòng | Controller yêu cầu HOTEL_OWNER (upload còn khai báo ADMIN nhưng service chặn Admin). Service dùng quyền đọc quản lý hotel, chặn ADMIN và hồ sơ PENDING; không áp riêng kiểm tra quyền sửa Owner/Manager. |
| Thay bộ ảnh, tạo/sửa/sắp xếp/xóa album | Có HOTEL_OWNER; là Owner hoặc Manager ACTIVE đúng hotel; không có ADMIN, không có hồ sơ PENDING; gửi expectedVersion của hotel. |
| Xem danh sách ảnh/album quản lý | Controller yêu cầu ADMIN hoặc HOTEL_OWNER, sau đó kiểm quyền đọc quản lý hotel. |
| Xem ảnh hotel chưa công khai qua access | Đăng nhập và có quyền đọc quản lý hotel: Admin, Owner hoặc thành viên ACTIVE (Manager/Receptionist); tài khoản hoạt động, đã xác minh theo GetManagementHotelService. |
| Xem ảnh công khai / avatar | Ảnh hotel/loại phòng có liên kết công khai hợp lệ; avatar chỉ chính chủ với ảnh hiện hành. |

Phân công Manager/Receptionist nằm trong hotel_members, không tự cấp authority HOTEL_OWNER. Vì vậy chỉ có phân công chưa đủ để dùng API upload/gắn ảnh hoặc danh sách quản lý. Ngược lại, một thành viên có thêm HOTEL_OWNER có thể qua nhánh upload/gắn theo quyền đọc hiện tại; không suy diễn quyền đó thành quyền thay toàn bộ bộ ảnh hay album.

## Quy ước nghiệp vụ

- Upload thành công trả mediaId READY nhưng chưa tự gắn ảnh vào hotel/loại phòng. Cập nhật bộ ảnh là thay toàn bộ danh sách, không phải thêm dần; gỡ liên kết không đồng nghĩa xóa tệp R2.
- expectedVersion của bộ ảnh/album là version của hotel. Sau lệnh ghi, đọc lại hotel trước lần ghi tiếp theo; không lấy version của media hay album thay thế.
- Ảnh gốc nằm ở R2, metadata/liên kết nằm trong database. Định dạng thực được kiểm qua giải mã; giới hạn mặc định 5 MiB và 16.000.000 pixel có thể thay đổi theo cấu hình.
- Các controller upload, avatar, access, quản lý ảnh/album và ảnh loại phòng chỉ được tạo khi storage.r2.enabled=true. PublicHotelGalleryController/PublicHotelGalleryConfig có cấu hình riêng, không có điều kiện bật R2 đó.
- Lưu mediaId để tham chiếu; URL truy cập được ký với thời hạn, mặc định media.access.ttl=PT5M. Không coi việc đổi liên kết/quyền là thu hồi tức thì URL đã phát.
- Không đặc tả endpoint xóa media, xóa avatar, gỡ/sắp xếp/đặt cover ảnh loại phòng vì chưa có trong controller hiện tại. Cleanup khi upload lỗi là xử lý hỗ trợ, không phải UC quản lý tệp riêng.
- UML dùng actor ngoài ranh giới hệ thống, elip cho mục tiêu, liên kết không mũi tên. Sơ đồ không biểu diễn thứ tự xử lý; đăng nhập là điều kiện trước. SVG nhúng trong Markdown; .puml giữ nguồn chỉnh sửa.

## Căn cứ và kiểm chứng

- [Business rules](../../business/module-scope-and-rules-draft.md) · [ERD](../../database/erd.md) · [Từ điển dữ liệu](../../database/data-dictionary.md).
- Module liên quan: [Auth](../auth/README.md), [Hotel](../hotel/README.md), [Inventory](../inventory/README.md).
- Đối chiếu controller, use case, MediaConfig/HotelImageAlbumConfig/PublicHotelGalleryConfig, ImageIoInspector, repository và HotelMediaDirectoryAdapter/GetManagementHotelService/HotelManagementAccess. Quyền được đọc xuyên cả controller và service.
- Các UC có xử lý trong source hiện tại. Lượt này kiểm tài liệu, liên kết và kết xuất sơ đồ; chưa chạy lại API/test backend hoặc xác nhận upload R2 trên môi trường triển khai.

Xuất lại sơ đồ bằng Java và PlantUML:

```powershell
java -jar <duong-dan-plantuml.jar> -charset UTF-8 -tsvg -nometadata "diagrams/*.puml"
```
