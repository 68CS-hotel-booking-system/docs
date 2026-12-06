# API module inventory

[Tổng quan API](../../README.md) · [OpenAPI module](openapi.yaml)

| Method | Endpoint | Tài liệu |
| --- | --- | --- |
| GET | `/api/v1/hotels/{hotelId}/availability` | [Tra cứu tình trạng phòng trống và báo giá ước tính](get-hotel-availability.md) |
| GET | `/api/v1/hotels/search` | [Tìm kiếm khách sạn đang bán](search-hotels.md) |
| POST | `/api/v1/management/hotels/{hotelId}/room-blocks` | [Tạo lịch chặn phòng](create-room-block.md) |
| PATCH | `/api/v1/management/hotels/{hotelId}/room-blocks/{blockId}` | [Sửa lịch chặn phòng](update-room-block.md) |
| POST | `/api/v1/management/hotels/{hotelId}/room-blocks/{blockId}/release` | [Giải phóng lịch chặn](release-room-block.md) |
| GET | `/api/v1/management/hotels/{hotelId}/room-blocks` | [Danh sách lịch chặn](list-room-blocks.md) |
| GET | `/api/v1/management/hotels/{hotelId}/room-calendar` | [Lịch phòng](get-room-calendar.md) |
| PUT | `/api/v1/management/hotels/{hotelId}/bookings/{bookingId}/room-assignments` | [Phân công hoặc đổi phòng vật lý cho đơn đặt phòng](assign-rooms.md) |
| POST | `/api/v1/management/hotels/{hotelId}/bookings/{bookingId}/check-in` | [Làm thủ tục nhận phòng (Check-in)](check-in.md) |
| POST | `/api/v1/management/hotels/{hotelId}/bookings/{bookingId}/check-out` | [Làm thủ tục trả phòng (Check-out)](check-out.md) |
| POST | `/api/v1/management/hotels/{hotelId}/bookings/{bookingId}/late-arrival` | [Ghi nhận lịch khách đến nhận phòng muộn](record-late-arrival.md) |
| POST | `/api/v1/management/hotels/{hotelId}/bookings/{bookingId}/no-show` | [Đánh dấu khách không đến nhận phòng (NO_SHOW)](mark-no-show.md) |
| PATCH | `/api/v1/management/hotels/{hotelId}/rooms/{roomId}/readiness` | [Cập nhật trạng thái sẵn sàng buồng phòng (READY / DIRTY)](update-room-readiness.md) |
