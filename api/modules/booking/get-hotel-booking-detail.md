# Xem chi tiết đơn đặt phòng của khách sạn

`GET /api/v1/management/hotels/{hotelId}/bookings/{bookingId}`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Điều kiện tại controller: `isAuthenticated()`. Các điều kiện nghiệp vụ/phạm vi riêng được ghi ở dưới và trong Use Case liên quan.
- Đủ quyền vận hành như UC-018; booking thuộc đúng hotel trong đường dẫn.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `hotelId` | path | `uuid` | Có |  |
| `bookingId` | path | `uuid` | Có |  |

## Yêu cầu mẫu

```http
GET /api/v1/management/hotels/11111111-1111-4111-8111-111111111111/bookings/11111111-1111-4111-8111-111111111111 HTTP/1.1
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
  "message": "Lấy chi tiết đơn đặt phòng khách sạn thành công.",
  "data": {
    "id": "11111111-1111-4111-8111-111111111111",
    "bookingCode": "BK-DEMO-001",
    "customerId": "11111111-1111-4111-8111-111111111111",
    "hotelId": "11111111-1111-4111-8111-111111111111",
    "booker": {
      "fullName": "Nguyễn Văn An",
      "email": "customer@example.com",
      "phone": "+84901234567"
    },
    "guest": {
      "fullName": "Nguyễn Văn An",
      "email": "customer@example.com",
      "phone": "+84901234567"
    },
    "checkIn": "2026-12-10",
    "checkOut": "2026-12-12",
    "days": 3,
    "nights": 2,
    "standardCheckInTime": "14:00:00",
    "standardCheckOutTime": "12:00:00",
    "expectedCheckInTime": "14:00:00",
    "expectedCheckOutTime": "12:00:00",
    "adults": 2,
    "children": 0,
    "status": "PENDING_PAYMENT",
    "currency": "VND",
    "roomSubtotalAmount": 2000000,
    "earlyCheckInSurchargeAmount": 0,
    "lateCheckOutSurchargeAmount": 0,
    "extraGuestSurchargeAmount": 0,
    "surchargeAmount": 0,
    "subtotalAmount": 2000000,
    "discountAmount": 0,
    "totalAmount": 2000000,
    "expiresAt": "2026-12-05T10:15:00Z",
    "createdAt": "2026-12-05T10:00:00Z",
    "updatedAt": "2026-12-05T10:00:00Z",
    "items": [
      {
        "id": "11111111-1111-4111-8111-111111111111",
        "roomTypeId": "11111111-1111-4111-8111-111111111111",
        "roomTypeName": "Phòng Deluxe",
        "quantity": 1,
        "adults": 2,
        "children": 0,
        "extraGuests": 0,
        "roomSubtotalAmount": 2000000,
        "earlyCheckInSurchargeAmount": 0,
        "lateCheckOutSurchargeAmount": 0,
        "extraGuestSurchargeAmount": 0,
        "surchargeAmount": 0,
        "subtotalAmount": 2000000,
        "nightlyPrices": [
          {
            "stayDate": "2026-12-10",
            "unitPrice": 1000000
          },
          {
            "stayDate": "2026-12-11",
            "unitPrice": 1000000
          }
        ]
      }
    ],
    "paymentHandoff": {
      "bookingId": "11111111-1111-4111-8111-111111111111",
      "bookingCode": "BK-DEMO-001",
      "hotelId": "11111111-1111-4111-8111-111111111111",
      "customerId": "11111111-1111-4111-8111-111111111111",
      "roomSubtotalAmount": 1000000,
      "surchargeAmount": 0,
      "subtotalAmount": 1000000,
      "discountAmount": 0,
      "payableAmount": 1000000,
      "currency": "VND",
      "bookingStatus": "Minh họa",
      "holdExpiresAt": "2026-12-31T10:00:00Z"
    },
    "cancellationPolicy": "FLEXIBLE",
    "freeCancellationUntil": "2026-12-09T07:00:00Z",
    "partialRefundUntil": null,
    "partialRefundPercent": 0,
    "cancellationFeeAmount": 0,
    "refundAmount": 0
  }
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `403`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/booking/api/controller/ManagementBookingController.java:70` (đường dẫn tương đối từ backend).
- [UC-019 — Xem chi tiết đơn trong phạm vi khách sạn](../../../usecase/booking/UC-019-view-hotel-booking.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
