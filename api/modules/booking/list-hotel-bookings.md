# Xem danh sách đơn đặt phòng của khách sạn

`GET /api/v1/management/hotels/{hotelId}/bookings`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Điều kiện tại controller: `isAuthenticated()`. Các điều kiện nghiệp vụ/phạm vi riêng được ghi ở dưới và trong Use Case liên quan.
- Tài khoản hoạt động, đã xác minh; Admin hoặc Owner của hotel, hoặc có phân công vận hành ACTIVE tại hotel đó.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `hotelId` | path | `uuid` | Có |  |
| `status` | query | `string` | Không |  |
| `page` | query | `int32` | Không |  |
| `size` | query | `int32` | Không |  |

## Yêu cầu mẫu

```http
GET /api/v1/management/hotels/11111111-1111-4111-8111-111111111111/bookings?page=0&size=20 HTTP/1.1
Host: localhost:8080
Authorization: Bearer <access-token>
```

Các ID/token trong ví dụ phải được thay bằng giá trị hợp lệ của môi trường đang dùng.

## Phản hồi mẫu

Ví dụ cấu trúc dữ liệu minh họa; không phải kết quả đã gọi API trên môi trường triển khai.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "message": "Lấy danh sách đơn đặt phòng khách sạn thành công.",
  "data": {
    "content": [
      {
        "id": "11111111-1111-4111-8111-111111111111",
        "bookingCode": "BK-DEMO-001",
        "customerId": "11111111-1111-4111-8111-111111111111",
        "hotelId": "11111111-1111-4111-8111-111111111111",
        "bookerName": "Nguyễn Văn An",
        "guestName": "Nguyễn Văn An",
        "checkIn": "2026-12-10",
        "checkOut": "2026-12-12",
        "days": 3,
        "nights": 2,
        "expectedCheckInTime": "14:00:00",
        "expectedCheckOutTime": "12:00:00",
        "adults": 2,
        "children": 0,
        "status": "PENDING_PAYMENT",
        "currency": "VND",
        "roomSubtotalAmount": 2000000,
        "surchargeAmount": 0,
        "subtotalAmount": 2000000,
        "discountAmount": 0,
        "totalAmount": 2000000,
        "expiresAt": "2026-12-05T10:15:00Z",
        "createdAt": "2026-12-05T10:00:00Z"
      }
    ],
    "page": 0,
    "size": 20,
    "totalElements": 1,
    "totalPages": 1,
    "first": true,
    "last": true
  }
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `403`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/booking/api/controller/ManagementBookingController.java:46` (đường dẫn tương đối từ backend).
- [UC-018 — Xem danh sách đơn của khách sạn](../../../usecase/booking/UC-018-list-hotel-bookings.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
