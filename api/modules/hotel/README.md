# API module hotel

[Tổng quan API](../../README.md) · [OpenAPI module](openapi.yaml)

| Method | Endpoint | Tài liệu |
| --- | --- | --- |
| POST | `/api/v1/management/hotels` | [create Hotel](create-hotel.md) |
| PATCH | `/api/v1/management/hotels/{hotelId}/approve` | [Duyệt hồ sơ PENDING của khách sạn (API tương thích)](approve-hotel.md) |
| POST | `/api/v1/admin/hotels/{hotelId}/lock` | [Khóa bán khách sạn](lock-hotel.md) |
| POST | `/api/v1/admin/hotels/{hotelId}/unlock` | [Gỡ khóa bán khách sạn](unlock-hotel.md) |
| GET | `/api/v1/amenities` | [list Amenities](list-amenities.md) |
| GET | `/api/v1/cities` | [list Cities](list-cities.md) |
| GET | `/api/v1/management/hotels/{hotelId}/publish-readiness` | [Tra cứu — management/hotels/{hotelId}/publish-readiness](get-management-hotels-by-hotel-id-publish-readiness.md) |
| POST | `/api/v1/management/hotels/{hotelId}/review-requests` | [Owner gửi snapshot khách sạn DRAFT để xét duyệt](post-management-hotels-by-hotel-id-review-requests.md) |
| GET | `/api/v1/admin/hotel-review-requests` | [Admin liệt kê hồ sơ, mới nhất trước, lọc trạng thái và khách sạn](get-admin-hotel-review-requests.md) |
| GET | `/api/v1/hotel-review-requests/{requestId}` | [Admin hoặc Owner của khách sạn đọc hồ sơ đã gửi](get-hotel-review-requests-by-request-id.md) |
| GET | `/api/v1/management/hotels/{hotelId}/review-requests` | [Owner hoặc Admin xem lịch sử hồ sơ của khách sạn, mới nhất trước](list-management.md) |
| POST | `/api/v1/admin/hotel-review-requests/{requestId}/approve` | [Admin duyệt hồ sơ PENDING và mở bán khách sạn trong cùng transaction](approve.md) |
| POST | `/api/v1/admin/hotel-review-requests/{requestId}/reject` | [Admin từ chối hồ sơ PENDING, bắt buộc lý do](reject.md) |
| GET | `/api/v1/management/staff-hotels` | [Khách sạn có thể phân công nhân sự](list-staff-hotels.md) |
| GET | `/api/v1/management/hotels/{hotelId}/members` | [Danh sách nhân sự khách sạn](list-members.md) |
| POST | `/api/v1/management/hotels/{hotelId}/members` | [Phân công nhân sự](add-member.md) |
| PATCH | `/api/v1/management/hotels/{hotelId}/members/{memberId}` | [Cập nhật trạng thái phân công](update-member-status.md) |
| GET | `/api/v1/me/workplaces` | [Danh sách nơi làm việc](list-workplaces.md) |
| PUT | `/api/v1/management/hotels/{hotelId}/amenities` | [replace Hotel Amenities](replace-hotel-amenities.md) |
| PUT | `/api/v1/management/hotels/{hotelId}/room-types/{roomTypeId}/amenities` | [replace Room Type Amenities](replace-room-type-amenities.md) |
| GET | `/api/v1/management/hotels` | [Danh sách khách sạn trong phạm vi quản lý](get-management-hotels.md) |
| GET | `/api/v1/management/hotels/{hotelId}` | [get Hotel](get-management-hotels-by-hotel-id.md) |
| PATCH | `/api/v1/management/hotels/{hotelId}` | [Sửa thông tin khách sạn](update-hotel.md) |
| POST | `/api/v1/management/hotels/{hotelId}/suspend` | [Tạm ngừng bán khách sạn (ACTIVE → SUSPENDED)](suspend-hotel.md) |
| POST | `/api/v1/management/hotels/{hotelId}/resume` | [Mở bán lại khách sạn (SUSPENDED → ACTIVE)](resume-hotel.md) |
| PUT | `/api/v1/management/hotels/{hotelId}/rooms/{roomId}/amenities` | [Thay danh sách tiện ích có sẵn gắn trực tiếp vào phòng; giữ nguyên tiện ích riêng và tiện ích hạng phòng](put-management-hotels-by-hotel-id-rooms-by-room-id-amenities.md) |
| GET | `/api/v1/management/hotels/{hotelId}/rooms` | [Danh sách phòng vật lý quản lý, có phân trang và lọc roomTypeId](list-rooms.md) |
| POST | `/api/v1/management/hotels/{hotelId}/rooms` | [Tạo mới phòng vật lý cho khách sạn](create-room.md) |
| PATCH | `/api/v1/management/hotels/{hotelId}/rooms/{roomId}` | [Cập nhật thông tin hoặc ngừng sử dụng phòng vật lý](update-room.md) |
| GET | `/api/v1/management/hotels/{hotelId}/room-types/{roomTypeId}/amenities` | [Đọc tiện ích hạng phòng để quản lý, không yêu cầu khách sạn ACTIVE hay hạng phòng đang bán](get-management-hotels-by-hotel-id-room-types-by-room-type-id-amenities.md) |
| GET | `/api/v1/management/hotels/{hotelId}/room-types` | [Danh sách loại phòng quản lý, gồm cả loại ngừng bán](get-management-hotels-by-hotel-id-room-types.md) |
| POST | `/api/v1/management/hotels/{hotelId}/room-types` | [Tạo mới loại phòng cho khách sạn](create-room-type.md) |
| PATCH | `/api/v1/management/hotels/{hotelId}/room-types/{roomTypeId}` | [Cập nhật thông tin hoặc ngừng bán loại phòng](update-room-type.md) |
| GET | `/api/v1/management/hotels/{hotelId}/amenities` | [Đọc tiện ích quản lý của khách sạn hoặc phòng vật lý, kể cả khi còn DRAFT](get-management-hotels-by-hotel-id-amenities.md) |
| GET | `/api/v1/management/hotels/{hotelId}/rooms/{roomId}/amenities` | [Đọc tiện ích quản lý của khách sạn hoặc phòng vật lý, kể cả khi còn DRAFT](get-management-hotels-by-hotel-id-rooms-by-room-id-amenities.md) |
| POST | `/api/v1/management/hotels/{hotelId}/amenities` | [Tạo và gắn ngay tiện ích riêng, không thêm vào danh mục chung](post-management-hotels-by-hotel-id-amenities.md) |
| POST | `/api/v1/management/hotels/{hotelId}/rooms/{roomId}/amenities` | [Tạo và gắn ngay tiện ích riêng, không thêm vào danh mục chung](post-management-hotels-by-hotel-id-rooms-by-room-id-amenities.md) |
| PATCH | `/api/v1/management/hotels/{hotelId}/amenities/{amenityId}` | [Sửa tên/mô tả hoặc gắn lại tiện ích riêng theo phiên bản đã đọc](patch-management-hotels-by-hotel-id-amenities-by-amenity-id.md) |
| PATCH | `/api/v1/management/hotels/{hotelId}/rooms/{roomId}/amenities/{amenityId}` | [Sửa tên/mô tả hoặc gắn lại tiện ích riêng theo phiên bản đã đọc](patch-management-hotels-by-hotel-id-rooms-by-room-id-amenities-by-amenity-id.md) |
| DELETE | `/api/v1/management/hotels/{hotelId}/amenities/{amenityId}` | [Tháo tiện ích riêng; giữ bản ghi để có thể gắn lại bằng PATCH attached=true](delete-management-hotels-by-hotel-id-amenities-by-amenity-id.md) |
| DELETE | `/api/v1/management/hotels/{hotelId}/rooms/{roomId}/amenities/{amenityId}` | [Tháo tiện ích riêng; giữ bản ghi để có thể gắn lại bằng PATCH attached=true](delete-management-hotels-by-hotel-id-rooms-by-room-id-amenities-by-amenity-id.md) |
| GET | `/api/v1/hotels/{hotelId}` | [get Hotel](get-hotels-by-hotel-id.md) |
| GET | `/api/v1/hotels/{hotelId}/room-types` | [list Room Types](get-hotels-by-hotel-id-room-types.md) |
| GET | `/api/v1/hotels` | [list Hotels](get-hotels.md) |
