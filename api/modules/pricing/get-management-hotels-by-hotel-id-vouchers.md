# Danh sách — management/hotels/{hotelId}/vouchers

`GET /api/v1/management/hotels/{hotelId}/vouchers`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Điều kiện tại controller: `hasRole('HOTEL_OWNER') and !hasRole('ADMIN')`. Các điều kiện nghiệp vụ/phạm vi riêng được ghi ở dưới và trong Use Case liên quan.
- Owner hiện tại hoạt động, đã xác minh email, có HOTEL_OWNER và không có ADMIN. Mã/voucher thuộc đúng hotel; thay enabled cần expectedVersion của voucher.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `hotelId` | path | `uuid` | Có |  |
| `page` | query | `int32` | Không |  |
| `size` | query | `int32` | Không |  |

## Yêu cầu mẫu

```http
GET /api/v1/management/hotels/11111111-1111-4111-8111-111111111111/vouchers?page=0&size=20 HTTP/1.1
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
  "message": "Danh sách voucher.",
  "data": {
    "content": [
      {
        "id": "11111111-1111-4111-8111-111111111111",
        "hotelId": "11111111-1111-4111-8111-111111111111",
        "code": "SUMMER10",
        "name": "Khách sạn Minh Họa",
        "discountType": "PERCENT",
        "discountValue": 10,
        "maxDiscountAmount": 200000,
        "minOrderAmount": 0,
        "startsAt": "2026-12-05T10:00:00Z",
        "endsAt": "2026-12-31T10:00:00Z",
        "usageLimit": 100,
        "occupiedUses": 0,
        "enabled": true,
        "status": "ACTIVE",
        "version": 0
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

- Controller: `src/main/java/com/team/hotelbooking/pricing/voucher/api/controller/VoucherController.java:27` (đường dẫn tương đối từ backend).
- [UC-061 — Quản lý voucher khách sạn](../../../usecase/pricing/UC-061-manage-hotel-vouchers.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
