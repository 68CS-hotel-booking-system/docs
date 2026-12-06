# API module pricing

[Tổng quan API](../../README.md) · [OpenAPI module](openapi.yaml)

| Method | Endpoint | Tài liệu |
| --- | --- | --- |
| GET | `/api/v1/management/hotels/{hotelId}/room-types/{roomTypeId}/rates` | [Tra cứu giá phòng chi tiết theo dải ngày](get-room-rates.md) |
| PUT | `/api/v1/management/hotels/{hotelId}/room-types/{roomTypeId}/rates` | [Đặt giá phòng một ngày hoặc khoảng ngày](set-room-rates.md) |
| POST | `/api/v1/hotels/{hotelId}/quote` | [Báo giá lưu trú chi tiết trước khi đặt phòng](calculate-stay-quote.md) |
| GET | `/api/v1/management/hotels/{hotelId}/vouchers` | [Danh sách — management/hotels/{hotelId}/vouchers](get-management-hotels-by-hotel-id-vouchers.md) |
| POST | `/api/v1/management/hotels/{hotelId}/vouchers` | [Tạo — management/hotels/{hotelId}/vouchers](post-management-hotels-by-hotel-id-vouchers.md) |
| PATCH | `/api/v1/management/hotels/{hotelId}/vouchers/{voucherId}` | [Bật/tắt — management/hotels/{hotelId}/vouchers/{voucherId}](patch-management-hotels-by-hotel-id-vouchers-by-voucher-id.md) |
