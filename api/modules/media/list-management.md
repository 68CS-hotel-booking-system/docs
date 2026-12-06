# Danh sách quản lý

`GET /api/v1/management/hotels/{hotelId}/room-types/{roomTypeId}/images`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Điều kiện tại controller: `hasAnyRole('ADMIN', 'HOTEL_OWNER')`. Các điều kiện nghiệp vụ/phạm vi riêng được ghi ở dưới và trong Use Case liên quan.
- R2 được bật; tài khoản hoạt động/đã xác minh có HOTEL_OWNER, không có ADMIN, có quyền đọc quản lý hotel; không có hồ sơ PENDING. Loại phòng thuộc hotel, media là ảnh HOTEL_IMAGE READY của cùng hotel.
- Controller chỉ được đăng ký khi `storage.r2.enabled=true`; public gallery có cấu hình riêng.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `hotelId` | path | `uuid` | Có |  |
| `roomTypeId` | path | `uuid` | Có |  |

## Yêu cầu mẫu

```http
GET /api/v1/management/hotels/11111111-1111-4111-8111-111111111111/room-types/11111111-1111-4111-8111-111111111111/images HTTP/1.1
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
  "data": [
    {
      "mediaId": "11111111-1111-4111-8111-111111111111",
      "createdAt": "2026-12-05T10:00:00Z"
    }
  ]
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `403`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/media/api/controller/RoomTypeImageController.java:45` (đường dẫn tương đối từ backend).
- [UC-049 — Gắn ảnh cho loại phòng](../../../usecase/media/UC-049-attach-room-type-image.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
