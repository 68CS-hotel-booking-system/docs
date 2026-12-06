# Tra cứu — bookings/{bookingId}/review

`GET /api/v1/bookings/{bookingId}/review`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Cần access token hợp lệ. Quyền phạm vi dữ liệu tiếp tục được kiểm trong service của endpoint.
- Tài khoản hoạt động, đã xác minh và sở hữu booking; khi gửi mới, booking CHECKED_OUT và chưa có đánh giá.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `bookingId` | path | `uuid` | Có |  |

## Yêu cầu mẫu

```http
GET /api/v1/bookings/11111111-1111-4111-8111-111111111111/review HTTP/1.1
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
  "message": "Thông tin đánh giá của đơn.",
  "data": {
    "canReview": true,
    "message": "Thành công.",
    "review": {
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
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/booking/review/api/controller/GuestReviewController.java:28` (đường dẫn tương đối từ backend).
- [UC-025 — Gửi và xem đánh giá của đơn đã lưu trú](../../../usecase/booking/UC-025-submit-guest-review.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
