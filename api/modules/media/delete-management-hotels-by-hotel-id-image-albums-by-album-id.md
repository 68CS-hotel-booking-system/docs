# Xóa — management/hotels/{hotelId}/image-albums/{albumId}

`DELETE /api/v1/management/hotels/{hotelId}/image-albums/{albumId}`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Điều kiện tại controller: `hasAnyRole('ADMIN', 'HOTEL_OWNER')`. Các điều kiện nghiệp vụ/phạm vi riêng được ghi ở dưới và trong Use Case liên quan.
- R2 được bật. Có HOTEL_OWNER, tài khoản hoạt động/đã xác minh và là Owner hoặc Manager ACTIVE của hotel, không có ADMIN; không có hồ sơ PENDING; có expectedVersion của hotel cho mỗi thao tác ghi.
- Controller chỉ được đăng ký khi `storage.r2.enabled=true`; public gallery có cấu hình riêng.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `hotelId` | path | `uuid` | Có |  |
| `albumId` | path | `uuid` | Có |  |
| `expectedVersion` | query | `int64` | Có | minimum=0 |

Endpoint không nhận JSON body theo chữ ký controller.

## Yêu cầu mẫu

```http
DELETE /api/v1/management/hotels/11111111-1111-4111-8111-111111111111/image-albums/11111111-1111-4111-8111-111111111111?expectedVersion=0 HTTP/1.1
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
  "message": "Xóa album ảnh thành công.",
  "data": {
    "accepted": true
  }
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `403`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/media/api/controller/ManagementHotelImageAlbumController.java:130` (đường dẫn tương đối từ backend).
- [UC-048 — Quản lý album ảnh khách sạn](../../../usecase/media/UC-048-manage-hotel-image-albums.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
