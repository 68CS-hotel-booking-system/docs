# API module media

[Tổng quan API](../../README.md) · [OpenAPI module](openapi.yaml)

| Method | Endpoint | Tài liệu |
| --- | --- | --- |
| GET | `/api/v1/management/hotels/{hotelId}/image-albums` | [Danh sách — management/hotels/{hotelId}/image-albums](get-management-hotels-by-hotel-id-image-albums.md) |
| POST | `/api/v1/management/hotels/{hotelId}/image-albums` | [Tạo — management/hotels/{hotelId}/image-albums](post-management-hotels-by-hotel-id-image-albums.md) |
| PATCH | `/api/v1/management/hotels/{hotelId}/image-albums/{albumId}` | [Cập nhật — management/hotels/{hotelId}/image-albums/{albumId}](patch-management-hotels-by-hotel-id-image-albums-by-album-id.md) |
| PUT | `/api/v1/management/hotels/{hotelId}/image-albums/order` | [Sắp xếp album](reorder.md) |
| DELETE | `/api/v1/management/hotels/{hotelId}/image-albums/{albumId}` | [Xóa — management/hotels/{hotelId}/image-albums/{albumId}](delete-management-hotels-by-hotel-id-image-albums-by-album-id.md) |
| GET | `/api/v1/management/hotels/{hotelId}/images` | [Danh sách — management/hotels/{hotelId}/images](get-management-hotels-by-hotel-id-images.md) |
| PUT | `/api/v1/management/hotels/{hotelId}/images` | [Thay danh sách — management/hotels/{hotelId}/images](put-management-hotels-by-hotel-id-images.md) |
| POST | `/api/v1/media` | [Tải ảnh hotel](upload.md) |
| PUT | `/api/v1/users/me/avatar` | [Cập nhật avatar](upload-avatar.md) |
| GET | `/api/v1/users/me/avatar` | [Avatar hiện tại](get-avatar.md) |
| GET | `/api/v1/media/{mediaId}/access` | [Lấy URL ảnh — media/{mediaId}/access](get-media-by-media-id-access.md) |
| GET | `/api/v1/hotels/{hotelId}/gallery` | [Tra cứu — hotels/{hotelId}/gallery](get-hotels-by-hotel-id-gallery.md) |
| POST | `/api/v1/management/hotels/{hotelId}/room-types/{roomTypeId}/images` | [Gắn ảnh — management/hotels/{hotelId}/room-types/{roomTypeId}/images](post-management-hotels-by-hotel-id-room-types-by-room-type-id-images.md) |
| GET | `/api/v1/management/hotels/{hotelId}/room-types/{roomTypeId}/images` | [Danh sách quản lý](list-management.md) |
| GET | `/api/v1/hotels/{hotelId}/room-types/{roomTypeId}/images` | [Ảnh loại phòng công khai](list-public.md) |
