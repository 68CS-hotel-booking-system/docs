# Owner gửi snapshot khách sạn DRAFT để xét duyệt

`POST /api/v1/management/hotels/{hotelId}/review-requests`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Điều kiện tại controller: `hasRole('HOTEL_OWNER') and !hasRole('ADMIN')`. Các điều kiện nghiệp vụ/phạm vi riêng được ghi ở dưới và trong Use Case liên quan.
- Owner hiện tại hoạt động, đã xác minh, có HOTEL_OWNER và không có ADMIN; hotel DRAFT, đủ điều kiện chuẩn bị mở bán và có expectedVersion hiện tại.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `hotelId` | path | `uuid` | Có |  |

## Body đầu vào

Content-Type: `application/json`. Body bắt buộc.

| Trường | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- |
| `expectedVersion` | `int64` | Có | minimum=0 |

Schema đầy đủ và cấu trúc lồng nhau: [schemas/components.yaml](../../schemas/components.yaml).

## Yêu cầu mẫu

```http
POST /api/v1/management/hotels/11111111-1111-4111-8111-111111111111/review-requests HTTP/1.1
Host: localhost:8080
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "expectedVersion": 0
}
```

Các ID/token trong ví dụ phải được thay bằng giá trị hợp lệ của môi trường đang dùng.

## Phản hồi mẫu

Ví dụ cấu trúc dữ liệu minh họa; không phải kết quả đã gọi API trên môi trường triển khai.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "message": "Gửi hồ sơ khách sạn thành công.",
  "data": {
    "id": "11111111-1111-4111-8111-111111111111",
    "hotelId": "11111111-1111-4111-8111-111111111111",
    "snapshot": {
      "hotel": {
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
        "cancellationPolicy": {
          "type": "FLEXIBLE",
          "freeCancellationHours": 1,
          "partialRefundHours": 1,
          "partialRefundPercent": 1
        },
        "status": "DRAFT",
        "createdAt": "2026-12-05T10:00:00Z",
        "updatedAt": "2026-12-05T10:00:00Z",
        "version": 0
      },
      "amenities": [
        {
          "id": "11111111-1111-4111-8111-111111111111",
          "code": "SUMMER10",
          "name": "Khách sạn Minh Họa",
          "category": "HOTEL"
        }
      ],
      "customAmenities": [
        {
          "id": "11111111-1111-4111-8111-111111111111",
          "hotelId": "11111111-1111-4111-8111-111111111111",
          "roomId": "11111111-1111-4111-8111-111111111111",
          "name": "Khách sạn Minh Họa",
          "normalizedName": "Nguyễn Văn An",
          "description": "Thông tin minh họa.",
          "attached": true,
          "createdAt": "2026-12-05T10:00:00Z",
          "updatedAt": "2026-12-05T10:00:00Z",
          "version": 0
        }
      ],
      "roomTypes": [
        {
          "roomType": {
            "id": "11111111-1111-4111-8111-111111111111",
            "hotelId": "11111111-1111-4111-8111-111111111111",
            "name": "Khách sạn Minh Họa",
            "description": "Thông tin minh họa.",
            "maxAdults": 2,
            "maxChildren": 1,
            "maxOccupancy": 3,
            "basePrice": 1000000,
            "active": true,
            "createdAt": "2026-12-05T10:00:00Z",
            "updatedAt": "2026-12-05T10:00:00Z",
            "version": 0
          },
          "amenities": [
            {
              "id": "11111111-1111-4111-8111-111111111111",
              "code": "SUMMER10",
              "name": "Khách sạn Minh Họa",
              "category": "HOTEL"
            }
          ]
        }
      ],
      "rooms": [
        {
          "id": "11111111-1111-4111-8111-111111111111",
          "roomTypeId": "11111111-1111-4111-8111-111111111111",
          "roomNumber": "201",
          "floor": "Minh họa",
          "operationalFrom": "2026-12-05T10:00:00Z",
          "operationalUntil": "2026-12-31T10:00:00Z",
          "amenities": [
            {
              "id": "11111111-1111-4111-8111-111111111111",
              "code": "SUMMER10",
              "name": "Khách sạn Minh Họa",
              "category": "HOTEL"
            }
          ],
          "customAmenities": [
            {
              "id": "11111111-1111-4111-8111-111111111111",
              "hotelId": "11111111-1111-4111-8111-111111111111",
              "roomId": "11111111-1111-4111-8111-111111111111",
              "name": "Khách sạn Minh Họa",
              "normalizedName": "Nguyễn Văn An",
              "description": "Thông tin minh họa.",
              "attached": true,
              "createdAt": "2026-12-05T10:00:00Z",
              "updatedAt": "2026-12-05T10:00:00Z",
              "version": 0
            }
          ]
        }
      ],
      "images": [
        {
          "mediaId": "11111111-1111-4111-8111-111111111111",
          "albumId": "11111111-1111-4111-8111-111111111111",
          "sortOrder": 0,
          "cover": true,
          "altText": "Minh họa"
        }
      ],
      "albums": [
        {
          "id": "11111111-1111-4111-8111-111111111111",
          "name": "Khách sạn Minh Họa",
          "description": "Thông tin minh họa.",
          "sortOrder": 0
        }
      ]
    },
    "status": "PENDING",
    "submittedBy": "11111111-1111-4111-8111-111111111111",
    "submittedAt": "2026-12-05T10:00:00Z",
    "reviewedBy": "11111111-1111-4111-8111-111111111111",
    "reviewedAt": "2026-12-05T10:00:00Z",
    "reason": "Lý do thao tác minh họa.",
    "version": 0
  }
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `403`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/hotel/api/controller/HotelReviewController.java:56` (đường dẫn tương đối từ backend).
- [UC-032 — Gửi hồ sơ khách sạn để xét duyệt](../../../usecase/hotel/UC-032-submit-hotel-review.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
