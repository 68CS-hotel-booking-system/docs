# Thay danh sách — management/hotels/{hotelId}/images

`PUT /api/v1/management/hotels/{hotelId}/images`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Điều kiện tại controller: `hasAnyRole('ADMIN', 'HOTEL_OWNER')`. Các điều kiện nghiệp vụ/phạm vi riêng được ghi ở dưới và trong Use Case liên quan.
- R2 được bật và cấu hình hợp lệ. Tài khoản hoạt động, đã xác minh email, có HOTEL_OWNER và là Owner hiện tại hoặc Manager ACTIVE đúng hotel, không có ADMIN; không có hồ sơ duyệt PENDING; có expectedVersion hiện tại của hotel để lưu bộ ảnh.
- Controller chỉ được đăng ký khi `storage.r2.enabled=true`; public gallery có cấu hình riêng.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `hotelId` | path | `uuid` | Có |  |

## Body đầu vào

Content-Type: `application/json`. Body bắt buộc.

| Trường | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- |
| `images` | `media_api_dto_request_ReplaceHotelImagesRequest_Image[]` | Có |  |
| `expectedVersion` | `int64` | Có | minimum=0 |

Schema đầy đủ và cấu trúc lồng nhau: [schemas/components.yaml](../../schemas/components.yaml).

## Yêu cầu mẫu

```http
PUT /api/v1/management/hotels/11111111-1111-4111-8111-111111111111/images HTTP/1.1
Host: localhost:8080
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "images": [
    {
      "mediaId": "11111111-1111-4111-8111-111111111111",
      "albumId": "11111111-1111-4111-8111-111111111111",
      "sortOrder": 0,
      "cover": true
    }
  ],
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
  "message": "Thay bộ ảnh, thứ tự và tối đa một cover thành công.",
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

- Controller: `src/main/java/com/team/hotelbooking/media/api/controller/ManagementHotelImageController.java:52` (đường dẫn tương đối từ backend).
- [UC-047 — Cập nhật bộ ảnh khách sạn](../../../usecase/media/UC-047-update-hotel-gallery.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
