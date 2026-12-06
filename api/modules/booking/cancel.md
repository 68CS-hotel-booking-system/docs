# cancel

`POST /api/v1/bookings/{bookingId}/cancel`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Cần access token hợp lệ. Quyền phạm vi dữ liệu tiếp tục được kiểm trong service của endpoint.
- Đăng nhập bằng tài khoản hoạt động và sở hữu booking; trạng thái/thời điểm/khoản thu đáp ứng điều kiện hủy hiện tại.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `bookingId` | path | `uuid` | Có |  |

## Body đầu vào

Content-Type: `application/json`. Body có thể bỏ trống; xem điều kiện cookie/token ở trên.

| Trường | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- |
| `expectedVersion` | `int64` | Không | minimum=0 |
| `expectedRefundAmount` | `int64` | Không | minimum=0 |
| `reason` | `string` | Không | maxLength=1000 |

Schema đầy đủ và cấu trúc lồng nhau: [schemas/components.yaml](../../schemas/components.yaml).

## Yêu cầu mẫu

```http
POST /api/v1/bookings/11111111-1111-4111-8111-111111111111/cancel HTTP/1.1
Host: localhost:8080
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "expectedVersion": 0,
  "expectedRefundAmount": 1000000,
  "reason": "Lý do thao tác minh họa."
}
```

Các ID/token trong ví dụ phải được thay bằng giá trị hợp lệ của môi trường đang dùng.

## Phản hồi mẫu

Ví dụ cấu trúc dữ liệu minh họa; không phải kết quả đã gọi API trên môi trường triển khai.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "message": "Đã xử lý hủy đơn đặt phòng.",
  "data": {
    "status": "CANCELLED",
    "currency": "VND",
    "cancellation": {
      "cancellationFeeAmount": 0,
      "refundAmount": 0,
      "refundStatus": "NOT_REQUIRED"
    }
  }
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/booking/api/controller/BookingCancellationController.java:66` (đường dẫn tương đối từ backend).
- [UC-017 — Xem chính sách và hủy đơn đặt phòng](../../../usecase/booking/UC-017-cancel-booking.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
