# create Hotel

`POST /api/v1/management/hotels`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Điều kiện tại controller: `hasAnyRole('ADMIN','HOTEL_OWNER')`. Các điều kiện nghiệp vụ/phạm vi riêng được ghi ở dưới và trong Use Case liên quan.
- Tài khoản hoạt động, đã xác minh email; Owner tự tạo cho mình hoặc Admin chỉ định Owner hợp lệ; địa phương tồn tại.

## Body đầu vào

Content-Type: `application/json`. Body bắt buộc.

| Trường | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- |
| `ownerId` | `uuid` | Không |  |
| `cityId` | `uuid` | Có |  |
| `name` | `string` | Có | minLength=1; maxLength=255 |
| `description` | `string` | Không |  |
| `address` | `string` | Có | minLength=1; maxLength=255 |
| `contactPhone` | `string` | Không | pattern=\+?[0-9]{8,15} |
| `contactEmail` | `email` | Không | maxLength=255 |
| `latitude` | `number` | Không | minimum=-90; maximum=90 |
| `longitude` | `number` | Không | minimum=-180; maximum=180 |
| `starRating` | `int32` | Không | minimum=1; maximum=5 |
| `checkInTime` | `string` | Có | pattern=^\d{2}:\d{2}(:\d{2}(\.\d+)?)?$ |
| `checkOutTime` | `string` | Có | pattern=^\d{2}:\d{2}(:\d{2}(\.\d+)?)?$ |

Schema đầy đủ và cấu trúc lồng nhau: [schemas/components.yaml](../../schemas/components.yaml).

## Yêu cầu mẫu

```http
POST /api/v1/management/hotels HTTP/1.1
Host: localhost:8080
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "ownerId": "11111111-1111-4111-8111-111111111111",
  "cityId": "11111111-1111-4111-8111-111111111111",
  "name": "Khách sạn Minh Họa",
  "description": "Thông tin minh họa.",
  "address": "123 Đường Minh Họa, Đà Nẵng",
  "contactPhone": "+84901234567",
  "contactEmail": "customer@example.com",
  "latitude": 10,
  "longitude": 10,
  "starRating": 4,
  "checkInTime": "14:00:00",
  "checkOutTime": "12:00:00"
}
```

Các ID/token trong ví dụ phải được thay bằng giá trị hợp lệ của môi trường đang dùng.

## Phản hồi mẫu

Ví dụ cấu trúc dữ liệu minh họa; không phải kết quả đã gọi API trên môi trường triển khai.

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "message": "Tạo khách sạn thành công.",
  "data": {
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
    "status": "DRAFT",
    "createdAt": "2026-12-05T10:00:00Z",
    "updatedAt": "2026-12-05T10:00:00Z",
    "version": 0
  }
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `403`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/hotel/api/controller/AdminHotelController.java:41` (đường dẫn tương đối từ backend).
- [UC-030 — Tạo hồ sơ khách sạn](../../../usecase/hotel/UC-030-create-hotel.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
