# Tra cứu — hotels/{hotelId}/gallery

`GET /api/v1/hotels/{hotelId}/gallery`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Ảnh phải READY. Xem công khai: hotel ACTIVE; ảnh loại phòng còn yêu cầu loại phòng ACTIVE. Xem ảnh hotel chưa công khai cần đăng nhập và qua quyền đọc quản lý hotel; avatar chỉ dành cho chính chủ hiện hành. API access/ảnh loại phòng yêu cầu bật R2.
- URL được SecurityConfig cho phép gọi không có Bearer; service vẫn kiểm điều kiện dữ liệu/quyền riêng nếu có.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `hotelId` | path | `uuid` | Có |  |

## Yêu cầu mẫu

```http
GET /api/v1/hotels/11111111-1111-4111-8111-111111111111/gallery HTTP/1.1
Host: localhost:8080
```

Các ID/token trong ví dụ phải được thay bằng giá trị hợp lệ của môi trường đang dùng.

## Phản hồi mẫu

Ví dụ cấu trúc dữ liệu minh họa; không phải kết quả đã gọi API trên môi trường triển khai.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "message": "Lấy ảnh khách sạn thành công.",
  "data": {
    "hotelId": "11111111-1111-4111-8111-111111111111",
    "images": [
      {
        "mediaId": "11111111-1111-4111-8111-111111111111",
        "albumId": "11111111-1111-4111-8111-111111111111",
        "sortOrder": 0,
        "cover": true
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
  }
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/media/api/controller/PublicHotelGalleryController.java:20` (đường dẫn tương đối từ backend).
- [UC-051 — Xem bộ ảnh và truy cập ảnh](../../../usecase/media/UC-051-view-gallery-and-images.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
