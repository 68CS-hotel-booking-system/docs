# Đọc trạng thái thanh toán của chính tài khoản hiện tại

`GET /api/v1/payments/{paymentId}`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Cần access token hợp lệ. Quyền phạm vi dữ liệu tiếp tục được kiểm trong service của endpoint.
- Đã đăng nhập và là người sở hữu booking. Tạo phiên mới yêu cầu gateway được bật, booking PENDING_PAYMENT còn hạn, tiền tệ VND và số tiền từ 5.000 đến 9.999.999.999 đồng.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `paymentId` | path | `uuid` | Có |  |

## Yêu cầu mẫu

```http
GET /api/v1/payments/11111111-1111-4111-8111-111111111111 HTTP/1.1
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
  "message": "Thành công.",
  "data": {
    "id": "11111111-1111-4111-8111-111111111111",
    "bookingId": "11111111-1111-4111-8111-111111111111",
    "amountVnd": 1000000,
    "currency": "VND",
    "status": "PENDING",
    "paymentUrl": "https://example.com/payment",
    "qrContent": "Minh họa",
    "expiresAt": "2026-12-05T10:15:00Z",
    "bookingConfirmed": false,
    "expired": false
  }
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/payment/api/controller/VnpayPaymentController.java:48` (đường dẫn tương đối từ backend).
- [UC-052 — Thanh toán booking qua VNPay](../../../usecase/payment/UC-052-pay-booking-vnpay.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
