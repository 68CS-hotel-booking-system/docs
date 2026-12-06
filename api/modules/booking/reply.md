# Phản hồi đánh giá

`PUT /api/v1/management/hotels/{hotelId}/guest-reviews/{reviewId}/reply`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Điều kiện tại controller: `hasRole('HOTEL_OWNER') and !hasRole('ADMIN')`. Các điều kiện nghiệp vụ/phạm vi riêng được ghi ở dưới và trong Use Case liên quan.
- Owner hiện tại hoạt động, đã xác minh, có HOTEL_OWNER và không có ADMIN; đánh giá thuộc hotel; có expectedVersion hiện tại.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `hotelId` | path | `uuid` | Có |  |
| `reviewId` | path | `uuid` | Có |  |

## Body đầu vào

Content-Type: `application/json`. Body bắt buộc.

| Trường | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- |
| `content` | `string` | Có | minLength=1; maxLength=2000 |
| `expectedVersion` | `int64` | Có | minimum=0 |

Schema đầy đủ và cấu trúc lồng nhau: [schemas/components.yaml](../../schemas/components.yaml).

## Yêu cầu mẫu

```http
PUT /api/v1/management/hotels/11111111-1111-4111-8111-111111111111/guest-reviews/11111111-1111-4111-8111-111111111111/reply HTTP/1.1
Host: localhost:8080
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "content": "Nội dung phản hồi minh họa đủ thông tin.",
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
  "message": "Đã lưu phản hồi của khách sạn.",
  "data": {
    "id": "11111111-1111-4111-8111-111111111111",
    "bookingId": "11111111-1111-4111-8111-111111111111",
    "hotelId": "11111111-1111-4111-8111-111111111111",
    "bookingCode": "BK-DEMO-001",
    "authorDisplayName": "Nguyễn Văn An",
    "rating": 5,
    "content": "Nội dung phản hồi minh họa đủ thông tin.",
    "createdAt": "2026-12-05T10:00:00Z",
    "reply": "Minh họa",
    "repliedAt": "2026-12-05T10:00:00Z",
    "version": 0,
    "canReply": true
  }
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `403`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/booking/review/api/controller/GuestReviewController.java:102` (đường dẫn tương đối từ backend).
- [UC-028 — Gửi hoặc cập nhật phản hồi đánh giá](../../../usecase/booking/UC-028-reply-guest-review.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
