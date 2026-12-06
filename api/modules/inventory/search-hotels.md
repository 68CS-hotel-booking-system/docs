# Tìm kiếm khách sạn đang bán

`GET /api/v1/hotels/search`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Không yêu cầu đăng nhập. Tra cứu khả dụng tại một hotel phải có ngày nhận/trả hợp lệ; tìm kiếm có thể bỏ cả hai ngày.
- URL được SecurityConfig cho phép gọi không có Bearer; service vẫn kiểm điều kiện dữ liệu/quyền riêng nếu có.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `cityId` | query | `uuid` | Không |  |
| `citySlug` | query | `string` | Không | maxLength=150 |
| `checkIn` | query | `date` | Không |  |
| `checkOut` | query | `date` | Không |  |
| `guests` | query | `int32` | Không | minimum=1; maximum=50 |
| `minPrice` | query | `int64` | Không | minimum=0 |
| `maxPrice` | query | `int64` | Không | minimum=0 |
| `starRating` | query | `int32` | Không | minimum=1; maximum=5 |
| `amenityIds` | query | `uuid[]` | Không | maxItems=20 |
| `sort` | query | `string` | Không | pattern=price\|rating\|name |
| `page` | query | `int32` | Không |  |
| `size` | query | `int32` | Không |  |

## Yêu cầu mẫu

```http
GET /api/v1/hotels/search?page=0&size=20 HTTP/1.1
Host: localhost:8080
```

Các ID/token trong ví dụ phải được thay bằng giá trị hợp lệ của môi trường đang dùng.

## Phản hồi mẫu

Ví dụ cấu trúc dữ liệu minh họa; không phải kết quả đã gọi API trên môi trường triển khai.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "message": "Tìm kiếm khách sạn thành công.",
  "data": {
    "content": [
      {
        "id": "11111111-1111-4111-8111-111111111111",
        "name": "Khách sạn Minh Họa",
        "slug": "khach-san-minh-hoa",
        "address": "123 Đường Minh Họa, Đà Nẵng",
        "starRating": 4,
        "city": {
          "id": "11111111-1111-4111-8111-111111111111",
          "name": "Khách sạn Minh Họa",
          "slug": "khach-san-minh-hoa"
        },
        "coverImage": {
          "mediaId": "11111111-1111-4111-8111-111111111111"
        },
        "minNightlyPrice": 1000000,
        "totalPrice": 1000000,
        "currency": "VND",
        "amenities": [
          {
            "id": "11111111-1111-4111-8111-111111111111",
            "code": "SUMMER10",
            "name": "Khách sạn Minh Họa"
          }
        ]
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

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/inventory/api/controller/HotelSearchController.java:56` (đường dẫn tương đối từ backend).
- [UC-038 — Tìm phòng và kiểm tra khả dụng](../../../usecase/inventory/UC-038-search-room-availability.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
