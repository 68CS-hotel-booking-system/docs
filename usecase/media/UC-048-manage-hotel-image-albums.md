# UC-048 — Quản lý album ảnh khách sạn

[Mục lục module Media](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-048 |
| Mục tiêu | Nhóm ảnh theo album, đổi thông tin/thứ tự album hoặc bỏ nhóm mà vẫn giữ ảnh. |
| Tác nhân chính | Người quản lý ảnh (xem [quy ước tác nhân](README.md#tác-nhân-và-quyền)). |
| Điều kiện trước | R2 được bật. Có HOTEL_OWNER, tài khoản hoạt động/đã xác minh và là Owner hoặc Manager ACTIVE của hotel, không có ADMIN; không có hồ sơ PENDING; có expectedVersion của hotel cho mỗi thao tác ghi. |
| Kết quả | Tạo/sửa/sắp xếp album hợp lệ; khi xóa album, ảnh được chuyển về không thuộc album và giữ nguyên tệp. |

## Sơ đồ Use Case

![UML UC-048 — Quản lý album ảnh khách sạn](diagrams/UC-048-manage-hotel-image-albums.svg)

[Nguồn PlantUML](diagrams/UC-048-manage-hotel-image-albums.puml)

## Luồng chính

1. Người quản lý xem danh sách và chọn tạo, sửa thông tin, sắp xếp hoặc xóa album.
2. Người quản lý gửi dữ liệu cùng expectedVersion của hotel; hệ thống kiểm quyền, phiên bản và album thuộc đúng hotel.
3. Hệ thống lưu thay đổi; tạo mới đặt album cuối danh sách, sắp xếp gán thứ tự theo danh sách gửi, xóa thì gỡ nhóm ảnh trước khi xóa album.

## Ngoại lệ và ràng buộc

- Tên sau trim từ 1 đến 100 ký tự; mô tả tối đa 2.000. Sửa cần ít nhất tên hoặc mô tả; trường null giữ giá trị cũ, mô tả rỗng xóa mô tả.
- Sắp xếp phải gửi đủ mọi album hiện tại, không trùng ID, không thêm album của hotel khác. Album không thuộc hotel/không tồn tại bị từ chối.
- expectedVersion là phiên bản hotel, không phải phiên bản album; version cũ, hồ sơ PENDING hoặc quyền sai khiến thao tác ghi thất bại. Xóa truyền expectedVersion qua query; các lệnh ghi còn lại truyền trong body.
- Xóa album không xóa ảnh hay file R2; ảnh giữ trong bộ ảnh hotel với albumId=null. Gán ảnh vào album thực hiện khi cập nhật bộ ảnh ở UC-047.

## Tham chiếu

- API: `GET /api/v1/management/hotels/{hotelId}/image-albums`.
- API: `POST /api/v1/management/hotels/{hotelId}/image-albums`.
- API: `PATCH /api/v1/management/hotels/{hotelId}/image-albums/{albumId}`.
- API: `PUT /api/v1/management/hotels/{hotelId}/image-albums/order`.
- API: `DELETE /api/v1/management/hotels/{hotelId}/image-albums/{albumId}?expectedVersion={hotelVersion}`.
- Quy tắc: `MD-03`, `MD-04`, `MD-06`, `HT-06` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `media/api/controller/ManagementHotelImageAlbumController.java`, `media/application/usecase/impl/HotelImageAlbumService.java`, `media/domain/model/HotelImageAlbum.java`, `media/infrastructure/persistence/adapter/JpaHotelImageAlbumRepositoryAdapter.java`, `media/infrastructure/config/HotelImageAlbumConfig.java`, `hotel/infrastructure/integration/HotelMediaDirectoryAdapter.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
