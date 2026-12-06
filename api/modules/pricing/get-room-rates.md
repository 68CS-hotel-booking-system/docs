# Tra cứu giá phòng chi tiết theo dải ngày

`GET /api/v1/management/hotels/{hotelId}/room-types/{roomTypeId}/rates`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Điều kiện tại controller: `isAuthenticated()`. Các điều kiện nghiệp vụ/phạm vi riêng được ghi ở dưới và trong Use Case liên quan.
- Đã đăng nhập; là Admin, Owner hiện tại hoặc Manager ACTIVE đúng hotel. Hotel không LOCKED; loại phòng ACTIVE và thuộc hotel. Có startDate/endDate hợp lệ; đọc giá không yêu cầu kỳ tra cứu phải ở tương lai.
- Dải đọc tính cả startDate và endDate. hasRate/effectivePrice/source phân biệt giá riêng và giá cơ bản; GET không ghi thêm giá.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `hotelId` | path | `uuid` | Có |  |
| `roomTypeId` | path | `uuid` | Có |  |
| `startDate` | query | `date` | Có |  |
| `endDate` | query | `date` | Có |  |

## Yêu cầu mẫu

```http
GET /api/v1/management/hotels/11111111-1111-4111-8111-111111111111/room-types/11111111-1111-4111-8111-111111111111/rates?startDate=2026-12-10&endDate=2026-12-12 HTTP/1.1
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
  "message": "Thành công.",
  "data": {
    "hotelId": "11111111-1111-4111-8111-111111111111",
    "roomTypeId": "11111111-1111-4111-8111-111111111111",
    "currency": "VND",
    "startDate": "2026-12-10",
    "endDate": "2026-12-12",
    "rates": [
      {
        "date": "2026-12-10",
        "price": 1000000,
        "hasRate": true,
        "updatedAt": "2026-12-05T10:00:00Z",
        "effectivePrice": 1000000,
        "source": "BASE"
      }
    ]
  }
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `403`, `404`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/pricing/api/controller/ManagementRateController.java:74` (đường dẫn tương đối từ backend).
- [UC-058 — Xem bảng giá phòng theo ngày](../../../usecase/pricing/UC-058-view-daily-room-rates.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
