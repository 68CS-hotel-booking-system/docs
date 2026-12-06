# Báo cáo tài chính

`GET /api/v1/finance/dashboard`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Điều kiện tại controller: `hasAnyRole('ADMIN', 'HOTEL_OWNER')`. Các điều kiện nghiệp vụ/phạm vi riêng được ghi ở dưới và trong Use Case liên quan.
- Đã đăng nhập; tài khoản hoạt động, đã xác minh và có ADMIN hoặc HOTEL_OWNER. Phạm vi số liệu được xác định theo vai trò và Owner hưởng lợi trong snapshot.

## Yêu cầu mẫu

```http
GET /api/v1/finance/dashboard HTTP/1.1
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
  "message": "Lấy báo cáo doanh thu thành công.",
  "data": {
    "bookingCount": 1,
    "bookedAmount": 1000000,
    "collectedAmount": 1000000,
    "completedAmount": 1000000,
    "platformAmount": 1000000,
    "ownerAmount": 1000000,
    "missingCommissionCount": 0,
    "pendingRefundAmount": 0,
    "refundedAmount": 0,
    "netCollectedAmount": 1000000,
    "hotels": [
      {
        "hotelId": "11111111-1111-4111-8111-111111111111",
        "hotelName": "Khách sạn Minh Họa",
        "contractStatus": "Minh họa",
        "endsAt": "2026-12-31T10:00:00Z",
        "acceptingBookings": true
      }
    ],
    "contracts": [
      {
        "contractId": "11111111-1111-4111-8111-111111111111",
        "contractCode": "Minh họa",
        "hotelId": "11111111-1111-4111-8111-111111111111",
        "hotelName": "Khách sạn Minh Họa",
        "ownerId": "11111111-1111-4111-8111-111111111111",
        "commissionRate": 10,
        "startsAt": "2026-12-05T10:00:00Z",
        "endsAt": "2026-12-31T10:00:00Z",
        "completedBookingCount": 1,
        "completedAmount": 1000000,
        "basisAmount": 1000000,
        "platformAmount": 1000000,
        "ownerAmount": 1000000,
        "canManageHotel": true
      }
    ]
  }
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `403`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/payment/api/controller/FinanceDashboardController.java:22` (đường dẫn tương đối từ backend).
- [UC-057 — Xem báo cáo tài chính](../../../usecase/payment/UC-057-view-finance-dashboard.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
