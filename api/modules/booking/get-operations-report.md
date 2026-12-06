# get Operations Report

`GET /api/v1/management/reports/operations`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Điều kiện tại controller: `hasAnyRole('ADMIN', 'HOTEL_OWNER')`. Các điều kiện nghiệp vụ/phạm vi riêng được ghi ở dưới và trong Use Case liên quan.
- Tài khoản hoạt động, đã xác minh và có ADMIN hoặc HOTEL_OWNER; cung cấp from/to hợp lệ.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `from` | query | `date` | Không |  |
| `to` | query | `date` | Không |  |
| `hotelId` | query | `uuid` | Không |  |

## Yêu cầu mẫu

```http
GET /api/v1/management/reports/operations HTTP/1.1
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
  "message": "Lấy báo cáo vận hành thành công.",
  "data": {
    "from": "2026-12-10",
    "to": "2026-12-12",
    "hotelId": "11111111-1111-4111-8111-111111111111",
    "currency": "VND",
    "totals": {
      "availableRoomNights": 1,
      "soldRoomNights": 1,
      "roomRevenue": 1,
      "occupancyRate": 10,
      "adr": 1,
      "revpar": 1,
      "completedRevenue": 1,
      "newBookings": 1,
      "cancelledBookings": 1,
      "noShowBookings": 1
    },
    "months": [
      {
        "month": "Minh họa",
        "availableRoomNights": 1,
        "soldRoomNights": 1,
        "roomRevenue": 1,
        "occupancyRate": 10,
        "adr": 1,
        "revpar": 1,
        "completedRevenue": 1,
        "newBookings": 1,
        "cancelledBookings": 1,
        "noShowBookings": 1
      }
    ],
    "hotels": [
      {
        "hotelId": "11111111-1111-4111-8111-111111111111",
        "hotelName": "Khách sạn Minh Họa",
        "availableRoomNights": 1,
        "soldRoomNights": 1,
        "roomRevenue": 1,
        "occupancyRate": 10,
        "adr": 1,
        "revpar": 1,
        "completedRevenue": 1
      }
    ],
    "scopeHotels": [
      {
        "hotelId": "11111111-1111-4111-8111-111111111111",
        "hotelName": "Khách sạn Minh Họa"
      }
    ]
  }
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `403`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/booking/api/controller/OperationsReportController.java:26` (đường dẫn tương đối từ backend).
- [UC-021 — Xem báo cáo vận hành khách sạn](../../../usecase/booking/UC-021-view-operations-report.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
