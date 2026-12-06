# API module booking

[Tổng quan API](../../README.md) · [OpenAPI module](openapi.yaml)

| Method | Endpoint | Tài liệu |
| --- | --- | --- |
| GET | `/api/v1/bookings/{bookingId}/cancellation` | [quote](get-bookings-by-booking-id-cancellation.md) |
| POST | `/api/v1/bookings/{bookingId}/cancel` | [cancel](cancel.md) |
| POST | `/api/v1/bookings` | [Tạo đơn đặt phòng, lưu giá/phụ thu và thông tin người đặt/người ở](create-booking.md) |
| GET | `/api/v1/bookings` | [Xem danh sách đơn đặt phòng của khách hàng](list-bookings.md) |
| GET | `/api/v1/bookings/{bookingId}` | [Xem chi tiết đơn đặt phòng của khách hàng](get-booking-detail.md) |
| GET | `/api/v1/management/customers` | [Danh sách — management/customers](get-management-customers.md) |
| GET | `/api/v1/management/hotels/{hotelId}/bookings` | [Xem danh sách đơn đặt phòng của khách sạn](list-hotel-bookings.md) |
| GET | `/api/v1/management/hotels/{hotelId}/bookings/{bookingId}` | [Xem chi tiết đơn đặt phòng của khách sạn](get-hotel-booking-detail.md) |
| GET | `/api/v1/management/reports/operations` | [get Operations Report](get-operations-report.md) |
| POST | `/api/v1/bookings/{bookingId}/complaints` | [Gửi khiếu nại cho đơn đặt phòng của mình](submit-complaint.md) |
| GET | `/api/v1/management/complaints` | [Danh sách khiếu nại trong phạm vi quản lý, mới nhất trước](get-management-complaints.md) |
| GET | `/api/v1/management/complaints/{complaintId}` | [Chi tiết khiếu nại, liên hệ người đặt và lịch sử phản hồi](get-management-complaints-by-complaint-id.md) |
| POST | `/api/v1/management/complaints/{complaintId}/actions` | [Tiếp nhận xử lý, phản hồi, giải quyết hoặc từ chối khiếu nại](post-management-complaints-by-complaint-id-actions.md) |
| GET | `/api/v1/me/complaints` | [Danh sách khiếu nại của tôi](list-my-complaints.md) |
| GET | `/api/v1/me/complaints/{complaintId}` | [Chi tiết khiếu nại của tôi](get-my-complaint.md) |
| GET | `/api/v1/bookings/{bookingId}/review` | [Tra cứu — bookings/{bookingId}/review](get-bookings-by-booking-id-review.md) |
| POST | `/api/v1/bookings/{bookingId}/review` | [Gửi — bookings/{bookingId}/review](post-bookings-by-booking-id-review.md) |
| GET | `/api/v1/hotels/{hotelId}/guest-reviews` | [Danh sách đánh giá công khai](public-list.md) |
| GET | `/api/v1/management/hotels/{hotelId}/guest-reviews` | [Đánh giá trong phạm vi quản lý](management-list.md) |
| PUT | `/api/v1/management/hotels/{hotelId}/guest-reviews/{reviewId}/reply` | [Phản hồi đánh giá](reply.md) |
