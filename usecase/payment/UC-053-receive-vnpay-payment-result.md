# UC-053 — Tiếp nhận kết quả thanh toán VNPay

[Mục lục module Payment](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-053 |
| Mục tiêu | Tiếp nhận IPN của cổng, ghi nhận kết quả thu và phối hợp xác nhận booking hoặc đăng ký hoàn khi không xác nhận được. |
| Tác nhân chính | Cổng thanh toán VNPay (xem [quy ước tác nhân](README.md#tác-nhân-và-quyền)). |
| Điều kiện trước | VNPay gửi IPN tới endpoint công khai; có payment tương ứng. Backend xác thực chữ ký, merchant, tham chiếu và số tiền trước khi ghi nhận. |
| Kết quả | Payment được ghi SUCCEEDED hoặc FAILED một lần; thu thành công đủ điều kiện thì booking được xác nhận. Thu thành công nhưng chưa xác nhận được booking tạo refund UNCONFIRMED_PAYMENT. |

## Sơ đồ Use Case

![UML UC-053 — Tiếp nhận kết quả thanh toán VNPay](diagrams/UC-053-receive-vnpay-payment-result.svg)

[Nguồn PlantUML](diagrams/UC-053-receive-vnpay-payment-result.puml)

## Luồng chính

1. VNPay gửi IPN chứa tham chiếu payment và kết quả giao dịch.
2. Hệ thống loại tham số vnp_ lặp, kiểm chữ ký/merchant/UUID; khóa booking trước payment và đối chiếu số tiền.
3. Hệ thống xác định thành công chỉ khi responseCode và transactionStatus đều 00; kiểm dữ liệu giao dịch và lưu kết quả.
4. Nếu thành công, hệ thống thử xác nhận booking khi đúng số tiền/currency, paidAt trước hạn payment và giữ chỗ còn xác nhận được; nếu không, đăng ký khoản hoàn trong cùng transaction. Trả mã phản hồi IPN.

## Ngoại lệ và ràng buộc

- Chữ ký/merchant hoặc tham số vnp_ lặp sai: mã 97; tham chiếu không hợp lệ/không tìm thấy: 01; sai amount nhân 100: 04. Không ghi thu khi chưa qua các kiểm tra tương ứng.
- Payment đã rời PENDING: trả 02 và không tạo tác động thu/xác nhận/hoàn lần nữa. Lỗi cấu trúc kết quả hoặc lỗi xử lý có thể trả 99 để cổng xử lý/gọi lại.
- Tiền về muộn vẫn được ghi SUCCEEDED, nhưng không lấy lại phòng đã hết hạn hoặc khôi phục booking. SUCCEEDED và bookingConfirmed là hai dữ kiện riêng; mỗi payment tối đa một khoản hoàn.
- Endpoint trả HTTP 200 kèm mã nghiệp vụ IPN. Mã phản hồi 00 nghĩa đã tiếp nhận xử lý; payment vẫn có thể FAILED khi cổng báo giao dịch thất bại. Không đồng nhất mã ACK với kết quả thu của khách.

## Tham chiếu

- API: `GET /api/v1/payments/vnpay/ipn`.
- Quy tắc: `PM-04`, `PM-05`, `PM-06`, `PM-07`, `BK-05` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `payment/api/controller/VnpayPaymentController.java`, `payment/application/service/VnpayPaymentService.java`, `payment/application/usecase/impl/RefundRegistrationService.java`, `payment/infrastructure/integration/VnpayGatewayAdapter.java`, `payment/infrastructure/integration/PaymentBookingAdapter.java`, `shared/security/SecurityConfig.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
