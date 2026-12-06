# Đánh giá trong phạm vi quản lý

`GET /api/v1/management/hotels/{hotelId}/guest-reviews`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Điều kiện tại controller: `hasAnyRole('ADMIN','HOTEL_OWNER')`. Các điều kiện nghiệp vụ/phạm vi riêng được ghi ở dưới và trong Use Case liên quan.
- Tài khoản hoạt động, đã xác minh; Admin hoặc Owner hiện tại có HOTEL_OWNER tại hotel đích.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `hotelId` | path | `uuid` | Có |  |
| `rating` | query | `int32` | Không | minimum=1; maximum=5 |
| `replied` | query | `boolean` | Không |  |
| `page` | query | `int32` | Không |  |
| `size` | query | `int32` | Không |  |

## Yêu cầu mẫu

```http
GET /api/v1/management/hotels/11111111-1111-4111-8111-111111111111/guest-reviews?page=0&size=20 HTTP/1.1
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
  "message": "Danh sách đánh giá của khách sạn.",
  "data": {
    "reviews": {
      "content": [
        {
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
      ],
      "page": 0,
      "size": 20,
      "totalElements": 1,
      "totalPages": 1,
      "first": true,
      "last": true
    },
    "summary": {
      "totalReviews": 1,
      "averageRating": 10,
      "ratingCounts": [
        {
          "rating": 5,
          "count": 1
        }
      ]
    }
  }
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `403`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/booking/review/api/controller/GuestReviewController.java:77` (đường dẫn tương đối từ backend).
- [UC-027 — Tra cứu đánh giá trong khu vực quản lý](../../../usecase/booking/UC-027-view-managed-reviews.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
