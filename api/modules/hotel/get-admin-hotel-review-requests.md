# Admin liệt kê hồ sơ, mới nhất trước, lọc trạng thái và khách sạn

`GET /api/v1/admin/hotel-review-requests`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Điều kiện tại controller: `hasRole('ADMIN')`. Các điều kiện nghiệp vụ/phạm vi riêng được ghi ở dưới và trong Use Case liên quan.
- Admin hoạt động, đã xác minh; hồ sơ PENDING, hotel DRAFT; có expectedVersion của hồ sơ.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `status` | query | `hotel_domain_model_HotelReviewRequest_Status` | Không |  |
| `hotelId` | query | `uuid` | Không |  |
| `page` | query | `int32` | Không |  |
| `size` | query | `int32` | Không |  |

## Yêu cầu mẫu

```http
GET /api/v1/admin/hotel-review-requests?page=0&size=20 HTTP/1.1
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
  "message": "Lấy danh sách hồ sơ thành công.",
  "data": {
    "content": [
      {
        "id": "11111111-1111-4111-8111-111111111111",
        "hotelId": "11111111-1111-4111-8111-111111111111",
        "hotelName": "Khách sạn Minh Họa",
        "status": "PENDING",
        "submittedBy": "11111111-1111-4111-8111-111111111111",
        "submittedAt": "2026-12-05T10:00:00Z",
        "reviewedBy": "11111111-1111-4111-8111-111111111111",
        "reviewedAt": "2026-12-05T10:00:00Z",
        "reason": "Lý do thao tác minh họa.",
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

- Controller: `src/main/java/com/team/hotelbooking/hotel/api/controller/HotelReviewController.java:74` (đường dẫn tương đối từ backend).
- [UC-033 — Xét duyệt hồ sơ mở bán khách sạn](../../../usecase/hotel/UC-033-review-hotel-publication.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
