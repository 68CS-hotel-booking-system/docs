# Danh sách đánh giá công khai

`GET /api/v1/hotels/{hotelId}/guest-reviews`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Khách sạn tồn tại và ở trạng thái ACTIVE; không yêu cầu đăng nhập.
- URL được SecurityConfig cho phép gọi không có Bearer; service vẫn kiểm điều kiện dữ liệu/quyền riêng nếu có.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `hotelId` | path | `uuid` | Có |  |
| `rating` | query | `int32` | Không | minimum=1; maximum=5 |
| `page` | query | `int32` | Không |  |
| `size` | query | `int32` | Không |  |

## Yêu cầu mẫu

```http
GET /api/v1/hotels/11111111-1111-4111-8111-111111111111/guest-reviews?page=0&size=20 HTTP/1.1
Host: localhost:8080
```

Các ID/token trong ví dụ phải được thay bằng giá trị hợp lệ của môi trường đang dùng.

## Phản hồi mẫu

Ví dụ cấu trúc dữ liệu minh họa; không phải kết quả đã gọi API trên môi trường triển khai.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "message": "Đánh giá từ khách lưu trú.",
  "data": {
    "reviews": {
      "content": [
        {
          "id": "11111111-1111-4111-8111-111111111111",
          "authorDisplayName": "Nguyễn Văn An",
          "rating": 5,
          "content": "Nội dung phản hồi minh họa đủ thông tin.",
          "createdAt": "2026-12-05T10:00:00Z",
          "reply": "Minh họa",
          "repliedAt": "2026-12-05T10:00:00Z"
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

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/booking/review/api/controller/GuestReviewController.java:59` (đường dẫn tương đối từ backend).
- [UC-026 — Xem đánh giá khách sạn công khai](../../../usecase/booking/UC-026-view-public-reviews.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
