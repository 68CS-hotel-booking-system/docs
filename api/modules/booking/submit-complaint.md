# Gửi khiếu nại cho đơn đặt phòng của mình

`POST /api/v1/bookings/{bookingId}/complaints`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Cần access token hợp lệ. Quyền phạm vi dữ liệu tiếp tục được kiểm trong service của endpoint.
- Có phiên xác thực hợp lệ và sở hữu booking; không có khiếu nại OPEN/IN_REVIEW khác của cùng booking; trạng thái/hạn booking cho phép gửi.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `bookingId` | path | `uuid` | Có |  |

## Body đầu vào

Content-Type: `application/json`. Body bắt buộc.

| Trường | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- |
| `category` | `string` | Có | pattern=ROOM_CONDITION\|SERVICE_QUALITY\|STAFF_BEHAVIOR\|BILLING\|CANCELLATION_REFUND; Loại khiếu nại: ROOM_CONDITION (phòng không đúng mô tả, hư hỏng, vệ sinh); |
| `content` | `string` | Có | minLength=1; maxLength=2000; Nội dung khiếu nại, 1–2000 ký tự |

Schema đầy đủ và cấu trúc lồng nhau: [schemas/components.yaml](../../schemas/components.yaml).

## Yêu cầu mẫu

```http
POST /api/v1/bookings/11111111-1111-4111-8111-111111111111/complaints HTTP/1.1
Host: localhost:8080
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "category": "ROOM_CONDITION",
  "content": "Nội dung phản hồi minh họa đủ thông tin."
}
```

Các ID/token trong ví dụ phải được thay bằng giá trị hợp lệ của môi trường đang dùng.

## Phản hồi mẫu

Ví dụ cấu trúc dữ liệu minh họa; không phải kết quả đã gọi API trên môi trường triển khai.

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "message": "Gửi khiếu nại thành công.",
  "data": {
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
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `404`, `409`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/booking/complaint/api/controller/BookingComplaintController.java:60` (đường dẫn tương đối từ backend).
- [UC-022 — Gửi khiếu nại gắn đơn đặt phòng](../../../usecase/booking/UC-022-submit-complaint.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
