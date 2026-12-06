# Danh sách khiếu nại của tôi

`GET /api/v1/me/complaints`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Cần access token hợp lệ. Quyền phạm vi dữ liệu tiếp tục được kiểm trong service của endpoint.
- Có phiên xác thực hợp lệ; khi mở chi tiết phải là người gửi khiếu nại.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `status` | query | `string` | Không | pattern=OPEN\|IN_REVIEW\|RESOLVED\|REJECTED |
| `page` | query | `int32` | Không |  |
| `size` | query | `int32` | Không |  |

## Yêu cầu mẫu

```http
GET /api/v1/me/complaints?page=0&size=20 HTTP/1.1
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
  "message": "Lấy danh sách khiếu nại thành công.",
  "data": {
    "content": [
      {
        "id": "11111111-1111-4111-8111-111111111111",
        "bookingId": "11111111-1111-4111-8111-111111111111",
        "hotelId": "11111111-1111-4111-8111-111111111111",
        "category": "Minh họa",
        "content": "Nội dung phản hồi minh họa đủ thông tin.",
        "status": "OPEN",
        "createdAt": "2026-12-05T10:00:00Z",
        "updatedAt": "2026-12-05T10:00:00Z",
        "version": 0,
        "history": [
          {
            "id": "11111111-1111-4111-8111-111111111111",
            "actorRole": "Minh họa",
            "fromStatus": "Minh họa",
            "toStatus": "Minh họa",
            "response": "Đã tiếp nhận và xử lý yêu cầu.",
            "createdAt": "2026-12-05T10:00:00Z",
            "version": 0
          }
        ]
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

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/booking/complaint/api/controller/MyComplaintController.java:43` (đường dẫn tương đối từ backend).
- [UC-023 — Theo dõi khiếu nại của tôi](../../../usecase/booking/UC-023-track-my-complaints.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
