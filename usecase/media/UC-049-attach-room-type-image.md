# UC-049 — Gắn ảnh cho loại phòng

[Mục lục module Media](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-049 |
| Mục tiêu | Liên kết ảnh đã tải với một loại phòng để khách xem đúng ảnh của hạng phòng. |
| Tác nhân chính | Người quản lý ảnh (xem [quy ước tác nhân](README.md#tác-nhân-và-quyền)). |
| Điều kiện trước | R2 được bật; tài khoản hoạt động/đã xác minh có HOTEL_OWNER, không có ADMIN, có quyền đọc quản lý hotel; không có hồ sơ PENDING. Loại phòng thuộc hotel, media là ảnh HOTEL_IMAGE READY của cùng hotel. |
| Kết quả | Có liên kết room_type_images cho loại phòng và ảnh đã chọn; gắn lại cùng ảnh trả liên kết hiện có. |

## Sơ đồ Use Case

![UML UC-049 — Gắn ảnh cho loại phòng](diagrams/UC-049-attach-room-type-image.svg)

[Nguồn PlantUML](diagrams/UC-049-attach-room-type-image.puml)

## Luồng chính

1. Người quản lý chọn loại phòng và mediaId đã tải bằng API upload ảnh hotel; xem các liên kết quản lý khi cần.
2. Hệ thống kiểm quyền, khóa hotel/loại phòng và kiểm media đúng hotel, đúng mục đích, READY.
3. Hệ thống trả liên kết có sẵn hoặc tạo liên kết mới; ảnh được hiển thị công khai khi hotel và loại phòng đáp ứng điều kiện công khai.

## Ngoại lệ và ràng buộc

- Biết mediaId chưa đủ quyền; sai hotel/mục đích, media chưa READY hoặc loại phòng không tồn tại thì từ chối. Không bắt buộc ảnh đã thuộc bộ ảnh hotel mới được gắn cho loại phòng.
- Controller gắn ảnh chỉ chấp nhận HOTEL_OWNER; Admin bị chặn ghi. Service hiện dùng quyền đọc quản lý hotel cộng kiểm ADMIN/PENDING, chưa yêu cầu riêng quyền sửa Owner/Manager; vì vậy thành viên có thêm HOTEL_OWNER có thể qua nhánh này khi đủ điều kiện.
- Gắn ảnh không dùng expectedVersion của hotel; service khóa bản ghi khi ghi. Không tự tải lại tệp hoặc nhân bản media khi gắn lại.
- Luồng hiện tại chỉ có gắn và xem ảnh loại phòng; chưa có endpoint gỡ ảnh, sắp xếp hoặc đặt cover riêng cho loại phòng. Không suy diễn cover/thứ tự hotel thành cấu hình của room_type_images.

## Tham chiếu

- API: `POST /api/v1/media`.
- API: `GET /api/v1/management/hotels/{hotelId}/room-types/{roomTypeId}/images`.
- API: `POST /api/v1/management/hotels/{hotelId}/room-types/{roomTypeId}/images`.
- Quy tắc: `MD-02`, `MD-03`, `MD-04`, `MD-06` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `media/api/controller/MediaController.java`, `media/api/controller/RoomTypeImageController.java`, `media/application/usecase/impl/RoomTypeImagesService.java`, `hotel/infrastructure/integration/HotelMediaDirectoryAdapter.java`, `media/infrastructure/config/MediaConfig.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
