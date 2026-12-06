# Thay danh sách tiện ích có sẵn gắn trực tiếp vào phòng; giữ nguyên tiện ích riêng và tiện ích hạng phòng

`PUT /api/v1/management/hotels/{hotelId}/rooms/{roomId}/amenities`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Điều kiện tại controller: `isAuthenticated()`. Các điều kiện nghiệp vụ/phạm vi riêng được ghi ở dưới và trong Use Case liên quan.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `hotelId` | path | `uuid` | Có |  |
| `roomId` | path | `uuid` | Có |  |

## Body đầu vào

Content-Type: `application/json`. Body bắt buộc.

| Trường | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- |
| `amenityIds` | `uuid[]` | Có |  |

Schema đầy đủ và cấu trúc lồng nhau: [schemas/components.yaml](../../schemas/components.yaml).

## Yêu cầu mẫu

```http
PUT /api/v1/management/hotels/11111111-1111-4111-8111-111111111111/rooms/11111111-1111-4111-8111-111111111111/amenities HTTP/1.1
Host: localhost:8080
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "amenityIds": [
    "11111111-1111-4111-8111-111111111111"
  ]
}
```

Các ID/token trong ví dụ phải được thay bằng giá trị hợp lệ của môi trường đang dùng.

## Phản hồi mẫu

Ví dụ cấu trúc dữ liệu minh họa; không phải kết quả đã gọi API trên môi trường triển khai.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "message": "Cập nhật tiện ích phòng vật lý thành công.",
  "data": {
    "hotelId": "11111111-1111-4111-8111-111111111111",
    "roomId": "11111111-1111-4111-8111-111111111111",
    "catalogAmenities": [
      {
        "id": "11111111-1111-4111-8111-111111111111",
        "code": "SUMMER10",
        "name": "Khách sạn Minh Họa",
        "category": "Minh họa"
      }
    ],
    "customAmenities": [
      {
        "id": "11111111-1111-4111-8111-111111111111",
        "hotelId": "11111111-1111-4111-8111-111111111111",
        "roomId": "11111111-1111-4111-8111-111111111111",
        "name": "Khách sạn Minh Họa",
        "description": "Thông tin minh họa.",
        "attached": true,
        "createdAt": "2026-12-05T10:00:00Z",
        "updatedAt": "2026-12-05T10:00:00Z",
        "version": 0
      }
    ],
    "inheritedAmenities": [
      {
        "id": "11111111-1111-4111-8111-111111111111",
        "code": "SUMMER10",
        "name": "Khách sạn Minh Họa",
        "category": "Minh họa"
      }
    ]
  }
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `403`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/hotel/api/controller/ManagementRoomAmenityController.java:33` (đường dẫn tương đối từ backend).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
