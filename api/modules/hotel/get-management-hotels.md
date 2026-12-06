# Danh sách khách sạn trong phạm vi quản lý

`GET /api/v1/management/hotels`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Điều kiện tại controller: `isAuthenticated()`. Các điều kiện nghiệp vụ/phạm vi riêng được ghi ở dưới và trong Use Case liên quan.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `page` | query | `int32` | Không |  |
| `size` | query | `int32` | Không |  |
| `ownerId` | query | `uuid` | Không |  |

## Yêu cầu mẫu

```http
GET /api/v1/management/hotels?page=0&size=20 HTTP/1.1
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
  "message": "Lấy danh sách khách sạn quản lý thành công.",
  "data": {
    "content": [
      {
        "id": "11111111-1111-4111-8111-111111111111",
        "ownerId": "11111111-1111-4111-8111-111111111111",
        "cityId": "11111111-1111-4111-8111-111111111111",
        "name": "Khách sạn Minh Họa",
        "slug": "khach-san-minh-hoa",
        "description": "Thông tin minh họa.",
        "address": "123 Đường Minh Họa, Đà Nẵng",
        "contactPhone": "+84901234567",
        "contactEmail": "customer@example.com",
        "latitude": 10,
        "longitude": 10,
        "starRating": 4,
        "checkInTime": "14:00:00",
        "checkOutTime": "12:00:00",
        "cancellationPolicy": "FLEXIBLE",
        "freeCancellationHours": 1,
        "partialRefundHours": 1,
        "partialRefundPercent": 1,
        "status": "ACTIVE",
        "createdAt": "2026-12-05T10:00:00Z",
        "updatedAt": "2026-12-05T10:00:00Z",
        "version": 0,
        "accessLevel": "Minh họa"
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

- Controller: `src/main/java/com/team/hotelbooking/hotel/api/controller/ManagementHotelController.java:59` (đường dẫn tương đối từ backend).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
