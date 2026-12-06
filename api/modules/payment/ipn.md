# IPN server-to-server của VNPAY, xác thực bằng chữ ký HMAC-SHA512

`GET /api/v1/payments/vnpay/ipn`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- VNPay gửi IPN tới endpoint công khai; có payment tương ứng. Backend xác thực chữ ký, merchant, tham chiếu và số tiền trước khi ghi nhận.
- Đây là callback công khai xác thực bằng chữ ký, trả JSON RspCode/Message trực tiếp với HTTP 200; không dùng ApiResponse hoặc ProblemDetail làm ACK nghiệp vụ.
- URL được SecurityConfig cho phép gọi không có Bearer; service vẫn kiểm điều kiện dữ liệu/quyền riêng nếu có.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `vnp_TmnCode` | query | `string` | Có |  |
| `vnp_TxnRef` | query | `string` | Có |  |
| `vnp_Amount` | query | `string` | Có |  |
| `vnp_ResponseCode` | query | `string` | Có |  |
| `vnp_TransactionStatus` | query | `string` | Có |  |
| `vnp_TransactionNo` | query | `string` | Có |  |
| `vnp_PayDate` | query | `string` | Có |  |
| `vnp_SecureHash` | query | `string` | Có |  |

## Yêu cầu mẫu

```http
GET /api/v1/payments/vnpay/ipn?vnp_TmnCode=DEMO0001&vnp_TxnRef=11111111-1111-4111-8111-111111111111&vnp_Amount=100000000&vnp_ResponseCode=00&vnp_TransactionStatus=00&vnp_TransactionNo=123456789&vnp_PayDate=20261205170000&vnp_SecureHash=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa HTTP/1.1
Host: localhost:8080
```

Các UUID/token/dữ liệu trên chỉ là ví dụ; thay bằng tài nguyên và thông tin hợp lệ trong môi trường đang dùng. Chữ ký IPN minh họa không phải chữ ký có thể gửi để ghi nhận giao dịch.

## Phản hồi mẫu

Ví dụ cấu trúc dữ liệu minh họa; không phải kết quả đã gọi API trên môi trường triển khai.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "RspCode": "00",
  "Message": "Confirm Success"
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: ACK IPN dùng HTTP 200 và RspCode; xem ghi chú endpoint. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/payment/api/controller/VnpayPaymentController.java:57` (đường dẫn tương đối từ backend).
- [UC-053 — Tiếp nhận kết quả thanh toán VNPay](../../../usecase/payment/UC-053-receive-vnpay-payment-result.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
