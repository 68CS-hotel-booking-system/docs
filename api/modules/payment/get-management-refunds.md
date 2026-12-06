# Danh sách — management/refunds

`GET /api/v1/management/refunds`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Cần access token hợp lệ. Quyền phạm vi dữ liệu tiếp tục được kiểm trong service của endpoint.
- Đã đăng nhập, tài khoản hoạt động và đã xác minh email. Kênh cá nhân chỉ xem khoản của mình; kênh quản lý yêu cầu ADMIN hoặc HOTEL_OWNER và đúng phạm vi khách sạn.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `status` | query | `payment_domain_model_Refund_Status` | Không |  |
| `bookingId` | query | `uuid` | Không |  |
| `keyword` | query | `string` | Không | maxLength=100 |
| `page` | query | `int32` | Không |  |
| `size` | query | `int32` | Không |  |

## Yêu cầu mẫu

```http
GET /api/v1/management/refunds?page=0&size=20 HTTP/1.1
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
  "message": "Lấy danh sách hoàn tiền thành công.",
  "data": {
    "content": [
      {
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
        "status": "PENDING",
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

- Controller: `src/main/java/com/team/hotelbooking/payment/api/controller/RefundController.java:27` (đường dẫn tương đối từ backend).
- [UC-054 — Tra cứu tiến trình hoàn tiền](../../../usecase/payment/UC-054-view-refunds.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
