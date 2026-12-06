# UC-052 — Thanh toán booking qua VNPay

[Mục lục module Payment](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-052 |
| Mục tiêu | Khách đặt phòng lấy phiên thanh toán cho booking của mình và thanh toán qua URL hoặc QR VNPay. |
| Tác nhân chính | Khách đặt phòng (xem [quy ước tác nhân](README.md#tác-nhân-và-quyền)). |
| Tác nhân hỗ trợ | Cổng thanh toán VNPay. |
| Điều kiện trước | Đã đăng nhập và là người sở hữu booking. Tạo phiên mới yêu cầu gateway được bật, booking PENDING_PAYMENT còn hạn, tiền tệ VND và số tiền từ 5.000 đến 9.999.999.999 đồng. |
| Kết quả | Có phiên PENDING và URL/QR còn hạn, hoặc trả khoản thu SUCCEEDED đã có. Kết quả thu/booking được ghi nhận qua IPN ở UC-053; tạo URL chưa xác nhận booking. |

## Sơ đồ Use Case

![UML UC-052 — Thanh toán booking qua VNPay](diagrams/UC-052-pay-booking-vnpay.svg)

[Nguồn PlantUML](diagrams/UC-052-pay-booking-vnpay.puml)

## Luồng chính

1. Khách chọn thanh toán booking; client yêu cầu URL hoặc truyền qr=true để lấy thêm nội dung QR.
2. Hệ thống khóa booking, kiểm người sở hữu và điều kiện thanh toán; trả khoản SUCCEEDED/phiên PENDING đã có hoặc tạo phiên mới.
3. Khách thanh toán trên VNPay; VNPay gửi IPN cho backend theo UC-053.
4. Client đọc payment theo id để hiển thị status, bookingConfirmed và thông tin hết hạn.

## Ngoại lệ và ràng buộc

- Booking không thuộc người gọi: không trả payment. Booking hết hạn/không còn thanh toán được, số tiền/currency sai hoặc gateway tắt: từ chối tạo URL mới.
- Có SUCCEEDED thì trả khoản thu đã có; có PENDING hợp lệ thì dùng lại, không tạo thêm phiên đang chờ. Thử lại sau lần FAILED chỉ khi booking vẫn thanh toán được; thử lại hoặc thêm QR không kéo dài hạn giữ phòng.
- Hạn phiên lấy từ holdExpiresAt của booking, cắt tới giây. paymentUrl/qrContent chỉ trả khi PENDING và chưa hết hạn; expired là cờ theo thời gian, không phải trạng thái EXPIRED lưu thay cho status.
- Return URL trình duyệt chỉ phục vụ điều hướng/hiển thị; không dùng query trên trình duyệt làm bằng chứng đã thu. SUCCEEDED với bookingConfirmed=false đi sang quy trình hoàn, không tự coi booking đã được xác nhận.

## Tham chiếu

- API: `POST /api/v1/payments/bookings/{bookingId}/vnpay?qr={true|false}`.
- API: `GET /api/v1/payments/{paymentId}`.
- Quy tắc: `PM-01`, `PM-02`, `PM-03`, `PM-05`, `PM-06`, `PV-06` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `payment/api/controller/VnpayPaymentController.java`, `payment/application/service/VnpayPaymentService.java`, `payment/application/result/PaymentResult.java`, `payment/infrastructure/integration/VnpayGatewayAdapter.java`, `payment/infrastructure/integration/PaymentBookingAdapter.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
