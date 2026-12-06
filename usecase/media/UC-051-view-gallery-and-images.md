# UC-051 — Xem bộ ảnh và truy cập ảnh

[Mục lục module Media](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-051 |
| Mục tiêu | Xem bộ ảnh khách sạn/loại phòng và lấy URL ảnh được phép truy cập. |
| Tác nhân chính | Người xem ảnh (xem [quy ước tác nhân](README.md#tác-nhân-và-quyền)). |
| Điều kiện trước | Ảnh phải READY. Xem công khai: hotel ACTIVE; ảnh loại phòng còn yêu cầu loại phòng ACTIVE. Xem ảnh hotel chưa công khai cần đăng nhập và qua quyền đọc quản lý hotel; avatar chỉ dành cho chính chủ hiện hành. API access/ảnh loại phòng yêu cầu bật R2. |
| Kết quả | Trả metadata bộ ảnh hoặc URL tải có expiresAt theo quyền; không công khai bucket/object key làm đường dẫn truy cập cố định. |

## Sơ đồ Use Case

![UML UC-051 — Xem bộ ảnh và truy cập ảnh](diagrams/UC-051-view-gallery-and-images.svg)

[Nguồn PlantUML](diagrams/UC-051-view-gallery-and-images.puml)

## Luồng chính

1. Người xem mở gallery hotel hoặc danh sách ảnh loại phòng; nhân sự có quyền có thể lấy mediaId từ danh sách quản lý.
2. Hệ thống kiểm điều kiện công khai/phạm vi và trả các ảnh READY cùng metadata phù hợp.
3. Client dùng mediaId gọi access; hệ thống kiểm lại trạng thái/quyền và trả URL ký có thời hạn, mặc định 5 phút, để tải ảnh.

## Ngoại lệ và ràng buộc

- Hotel không ACTIVE: gallery công khai trả không tìm thấy; loại phòng chưa ACTIVE: danh sách công khai bị từ chối. Điều kiện công khai ở đây dựa trạng thái, không tự yêu cầu hợp đồng bán còn hiệu lực.
- Gallery hotel trả thứ tự, cover và albumId; chỉ trả album có ảnh READY nằm trong bộ ảnh. Có thể trả danh sách rỗng; gallery không tự gom mọi ảnh của room_type_images.
- Ảnh hotel được xem công khai khi đã gắn vào hotel ACTIVE hoặc loại phòng ACTIVE của hotel ACTIVE. Ảnh chưa có liên kết công khai cần quyền quản lý; biết UUID hoặc đã từng upload không tự đủ quyền. PENDING/DELETED hoặc media không tồn tại không được cấp URL.
- URL có TTL cấu hình (mặc định PT5M), hết hạn thì gọi access lại; lưu mediaId để tham chiếu lâu dài. Avatar chỉ cấp URL mới cho chính chủ hiện hành theo UC-050. Gallery công khai có cấu hình riêng, không bị tắt theo điều kiện R2 của các controller upload/access.

## Tham chiếu

- API: `GET /api/v1/hotels/{hotelId}/gallery`.
- API: `GET /api/v1/hotels/{hotelId}/room-types/{roomTypeId}/images`.
- API: `GET /api/v1/media/{mediaId}/access`.
- Quy tắc: `MD-02`, `MD-03`, `MD-04`, `MD-06` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `media/api/controller/PublicHotelGalleryController.java`, `media/api/controller/RoomTypeImageController.java`, `media/api/controller/MediaController.java`, `media/application/usecase/impl/GetPublicHotelGalleryService.java`, `media/application/usecase/impl/RoomTypeImagesService.java`, `media/application/usecase/impl/GetMediaAccessService.java`, `media/infrastructure/config/PublicHotelGalleryConfig.java`, `media/infrastructure/config/MediaConfig.java`, `media/infrastructure/persistence/adapter/JpaHotelImageRepositoryAdapter.java`, `hotel/infrastructure/integration/HotelMediaDirectoryAdapter.java`, `shared/security/SecurityConfig.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
