# Tra cứu tình trạng phòng trống và báo giá ước tính

`GET /api/v1/hotels/{hotelId}/availability`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Không yêu cầu đăng nhập. Tra cứu khả dụng tại một hotel phải có ngày nhận/trả hợp lệ; tìm kiếm có thể bỏ cả hai ngày.
- URL được SecurityConfig cho phép gọi không có Bearer; service vẫn kiểm điều kiện dữ liệu/quyền riêng nếu có.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `hotelId` | path | `uuid` | Có |  |
| `checkInDate` | query | `date` | Có |  |
| `checkOutDate` | query | `date` | Có |  |
| `adults` | query | `int32` | Không | minimum=1 |
| `children` | query | `int32` | Không | minimum=0 |
| `quantity` | query | `int32` | Không | minimum=1 |

## Yêu cầu mẫu

```http
GET /api/v1/hotels/11111111-1111-4111-8111-111111111111/availability?checkInDate=2026-12-10&checkOutDate=2026-12-12 HTTP/1.1
Host: localhost:8080
```

Các ID/token trong ví dụ phải được thay bằng giá trị hợp lệ của môi trường đang dùng.

## Phản hồi mẫu

Ví dụ cấu trúc dữ liệu minh họa; không phải kết quả đã gọi API trên môi trường triển khai.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "message": "Thành công.",
  "data": {
    "hotelId": "11111111-1111-4111-8111-111111111111",
    "checkInDate": "2026-12-10",
    "checkOutDate": "2026-12-12",
    "totalNights": 1,
    "roomTypes": [
      {
        "roomTypeId": "11111111-1111-4111-8111-111111111111",
        "roomTypeName": "Phòng Deluxe",
        "maxOccupancy": 3,
        "maxAdults": 2,
        "maxChildren": 1,
        "availableQuantity": 1,
        "isAvailable": true,
        "pricePerNight": 1000000,
        "totalEstimatedPrice": 1000000,
        "currency": "VND"
      }
    ]
  }
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `404`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/inventory/api/controller/AvailabilityController.java:54` (đường dẫn tương đối từ backend).
- [UC-038 — Tìm phòng và kiểm tra khả dụng](../../../usecase/inventory/UC-038-search-room-availability.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
