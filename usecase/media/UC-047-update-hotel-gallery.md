# UC-047 — Cập nhật bộ ảnh khách sạn

[Mục lục module Media](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-047 |
| Mục tiêu | Tải ảnh mới khi cần, chọn bộ ảnh, album, thứ tự hiển thị và ảnh bìa của khách sạn. |
| Tác nhân chính | Người quản lý ảnh (xem [quy ước tác nhân](README.md#tác-nhân-và-quyền)). |
| Điều kiện trước | R2 được bật và cấu hình hợp lệ. Tài khoản hoạt động, đã xác minh email, có HOTEL_OWNER và là Owner hiện tại hoặc Manager ACTIVE đúng hotel, không có ADMIN; không có hồ sơ duyệt PENDING; có expectedVersion hiện tại của hotel để lưu bộ ảnh. |
| Kết quả | Ảnh tải thành công ở READY; bộ liên kết ảnh của hotel được thay bằng danh sách đã xác nhận, có thứ tự và tối đa một cover. |

## Sơ đồ Use Case

![UML UC-047 — Cập nhật bộ ảnh khách sạn](diagrams/UC-047-update-hotel-gallery.svg)

[Nguồn PlantUML](diagrams/UC-047-update-hotel-gallery.puml)

## Luồng chính

1. Người quản lý mở bộ ảnh hiện tại và đọc version của hotel; chọn thêm ảnh mới hoặc dùng mediaId đã có.
2. Với ảnh mới, hệ thống kiểm quyền và nội dung tệp, lưu lên R2 rồi trả mediaId READY; bước này chưa tự gắn vào bộ ảnh hotel.
3. Người quản lý gửi toàn bộ danh sách mong muốn cùng albumId tùy chọn, sortOrder, cover và expectedVersion.
4. Hệ thống khóa/kiểm version hotel, quyền chỉnh sửa, ảnh và album đúng phạm vi rồi thay bộ liên kết trong transaction.

## Ngoại lệ và ràng buộc

- Chỉ ảnh JPEG/PNG/WebP có nội dung giải mã hợp lệ; mặc định tối đa 5 MiB và 16.000.000 pixel, có thể đổi bằng cấu hình. Tệp rỗng, quá giới hạn hoặc sai định dạng bị từ chối; không chỉ tin tên tệp/Content-Type client.
- mediaId và sortOrder không trùng; sortOrder từ 0; tối đa một cover, không bắt buộc có cover. Media phải READY, purpose HOTEL_IMAGE và cùng hotel; album nếu có phải thuộc hotel đó.
- PUT là thay toàn bộ danh sách: ảnh không gửi sẽ bị gỡ khỏi bộ ảnh; images=[] gỡ hết liên kết. Gỡ liên kết không xóa tệp R2, metadata media hoặc liên kết ảnh loại phòng.
- Version cũ hoặc hồ sơ PENDING: không lưu bộ ảnh, cần đọc lại dữ liệu. Admin được đọc theo quyền quản lý nhưng bị chặn upload/sửa nội dung; Manager chỉ có phân công mà thiếu HOTEL_OWNER không qua controller. Upload và lưu bộ ảnh là hai thao tác riêng, không coi toàn bộ DB/R2 là một transaction.

## Tham chiếu

- API: `GET /api/v1/management/hotels/{hotelId}/images`.
- API: `POST /api/v1/media`.
- API: `PUT /api/v1/management/hotels/{hotelId}/images`.
- Quy tắc: `MD-01`, `MD-02`, `MD-03`, `MD-04`, `MD-06`, `HT-06` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `media/api/controller/MediaController.java`, `media/api/controller/ManagementHotelImageController.java`, `media/application/usecase/impl/ImageUploadService.java`, `media/application/usecase/impl/ReplaceHotelImagesService.java`, `media/application/usecase/impl/GetHotelImagesService.java`, `media/infrastructure/config/MediaConfig.java`, `media/infrastructure/integration/ImageIoInspector.java`, `media/infrastructure/persistence/adapter/JpaHotelImageRepositoryAdapter.java`, `hotel/infrastructure/integration/HotelMediaDirectoryAdapter.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
