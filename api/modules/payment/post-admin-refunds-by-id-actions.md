# Xử lý — admin/refunds/{id}/actions

`POST /api/v1/admin/refunds/{id}/actions`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Điều kiện tại controller: `hasRole('ADMIN')`. Các điều kiện nghiệp vụ/phạm vi riêng được ghi ở dưới và trong Use Case liên quan.
- Admin hoạt động, đã xác minh; khoản hoàn tồn tại và có expectedVersion hiện tại. Gửi VNPay còn yêu cầu gateway bật, khoản chưa COMPLETED và có originalTransactionNo/originalPaidAt.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `id` | path | `uuid` | Có |  |

## Body đầu vào

Content-Type: `application/json`. Body bắt buộc.

| Trường | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- |
| `status` | `payment_domain_model_Refund_Status` | Có |  |
| `reference` | `string` | Không | maxLength=100 |
| `note` | `string` | Có | minLength=1; maxLength=1000 |
| `expectedVersion` | `int64` | Có | minimum=0 |

Schema đầy đủ và cấu trúc lồng nhau: [schemas/components.yaml](../../schemas/components.yaml).

## Yêu cầu mẫu

```http
POST /api/v1/admin/refunds/11111111-1111-4111-8111-111111111111/actions HTTP/1.1
Host: localhost:8080
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "status": "PROCESSING",
  "reference": "REFUND-DEMO-001",
  "note": "Đã kiểm tra và ghi nhận kết quả.",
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
  "message": "Đã cập nhật tiến trình hoàn tiền.",
  "data": {
    "id": "11111111-1111-4111-8111-111111111111",
    "paymentId": "11111111-1111-4111-8111-111111111111",
    "bookingId": "11111111-1111-4111-8111-111111111111",
    "bookingCode": "BK-DEMO-001",
    "hotelId": "11111111-1111-4111-8111-111111111111",
    "hotelName": "Khách sạn Minh Họa",
    "bookerName": "Nguyễn Văn An",
    "bookerEmail": "customer@example.com",
    "bookerPhone": "+84901234567",
    "amount": 1000000,
    "currency": "VND",
    "reason": "Lý do thao tác minh họa.",
    "customerNote": "Minh họa",
    "status": "PROCESSING",
    "settlementReference": "Minh họa",
    "note": "Đã kiểm tra và ghi nhận kết quả.",
    "refundChannel": "VNPAY_ORIGINAL",
    "originalTransactionNo": "Minh họa",
    "originalPaidAt": "2026-12-05T10:00:00Z",
    "createdAt": "2026-12-05T10:00:00Z",
    "updatedAt": "2026-12-05T10:00:00Z",
    "completedAt": "2026-12-05T10:00:00Z",
    "version": 0,
    "canProcess": true,
    "canTriggerVnpayRefund": true,
    "history": [
      {
        "id": "11111111-1111-4111-8111-111111111111",
        "fromStatus": "Minh họa",
        "toStatus": "Minh họa",
        "note": "Đã kiểm tra và ghi nhận kết quả.",
        "settlementReference": "Minh họa",
        "createdAt": "2026-12-05T10:00:00Z",
        "version": 0
      }
    ]
  }
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `403`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/payment/api/controller/RefundController.java:77` (đường dẫn tương đối từ backend).
- [UC-055 — Xử lý khoản hoàn tiền](../../../usecase/payment/UC-055-process-refund.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
