# Tạo đơn đặt phòng, lưu giá/phụ thu và thông tin người đặt/người ở

`POST /api/v1/bookings`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Cần access token hợp lệ. Quyền phạm vi dữ liệu tiếp tục được kiểm trong service của endpoint.
- Đăng nhập bằng tài khoản hoạt động, đã xác minh email; hotel/loại phòng nhận đặt, hợp đồng phù hợp còn hiệu lực; kỳ ở, sức chứa, giá và khả năng phân bổ phòng hợp lệ.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `Idempotency-Key` | header | `string` | Không |  |

## Body đầu vào

Content-Type: `application/json`. Body bắt buộc.

| Trường | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- |
| `hotelId` | `uuid` | Có |  |
| `checkIn` | `date` | Có |  |
| `checkOut` | `date` | Có |  |
| `expectedCheckInTime` | `string` | Không | pattern=^\d{2}:\d{2}(:\d{2}(\.\d+)?)?$ |
| `expectedCheckOutTime` | `string` | Không | pattern=^\d{2}:\d{2}(:\d{2}(\.\d+)?)?$ |
| `booker` | `ContactRequest` | Có |  |
| `guest` | `ContactRequest` | Không |  |
| `items` | `BookingItemRequest[]` | Có | minItems=1 |
| `quotedTotalAmount` | `int64` | Không | minimum=1 |
| `voucherCode` | `string` | Không | maxLength=30 |

Schema đầy đủ và cấu trúc lồng nhau: [schemas/components.yaml](../../schemas/components.yaml).

## Yêu cầu mẫu

```http
POST /api/v1/bookings HTTP/1.1
Host: localhost:8080
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "hotelId": "11111111-1111-4111-8111-111111111111",
  "checkIn": "2026-12-10",
  "checkOut": "2026-12-12",
  "expectedCheckInTime": "14:00:00",
  "expectedCheckOutTime": "12:00:00",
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
  "items": [
    {
      "roomTypeId": "11111111-1111-4111-8111-111111111111",
      "quantity": 1,
      "adults": 2,
      "children": 0
    }
  ],
  "quotedTotalAmount": 2000000,
  "voucherCode": null
}
```

Các ID/token trong ví dụ phải được thay bằng giá trị hợp lệ của môi trường đang dùng.

## Phản hồi mẫu

Ví dụ cấu trúc dữ liệu minh họa; không phải kết quả đã gọi API trên môi trường triển khai.

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "message": "Tạo đơn đặt phòng thành công.",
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

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/booking/api/controller/BookingController.java:52` (đường dẫn tương đối từ backend).
- [UC-014 — Tạo đơn đặt phòng](../../../usecase/booking/UC-014-create-booking.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
