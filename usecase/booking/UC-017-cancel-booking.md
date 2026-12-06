# UC-017 — Xem chính sách và hủy đơn đặt phòng

[Mục lục module Booking](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-017 |
| Mục tiêu | Biết điều kiện/phí/số được hoàn trước khi xác nhận hủy toàn bộ booking của mình. |
| Tác nhân chính | Khách hàng |
| Điều kiện trước | Đăng nhập bằng tài khoản hoạt động và sở hữu booking; trạng thái/thời điểm/khoản thu đáp ứng điều kiện hủy hiện tại. |
| Kết quả | Đơn hợp lệ chuyển CANCELLED hoặc EXPIRED nếu đơn chờ đã quá hạn; trả năng lực/phân công tương ứng, ghi lịch sử và snapshot phí/hoàn. Có khoản phải hoàn khi số hoàn dương; chưa có nghĩa tiền đã về khách. |
| Trạng thái triển khai | Có xử lý trong source; chưa chạy lại kiểm thử ở lần viết tài liệu này |

## Sơ đồ Use Case

![Sơ đồ UML UC-017 — Xem chính sách và hủy đơn đặt phòng](diagrams/UC-017-cancel-booking.svg)

[Nguồn PlantUML](diagrams/UC-017-cancel-booking.puml)

## Luồng chính

1. Khách yêu cầu xem điều kiện hủy; hệ thống trả canCancel, chính sách snapshot, số hoàn/phí, cutoff và expectedVersion.
2. Khách xem số tiền rồi xác nhận hủy; đơn đã thanh toán gửi expectedVersion và expectedRefundAmount cùng lý do nếu có.
3. Hệ thống khóa đơn, tính lại quyền/mốc giờ/số hoàn và đối chiếu xác nhận của khách.
4. Trong transaction, hệ thống tạo khoản phải hoàn nếu có, trả phòng/giữ chỗ, chuyển trạng thái và ghi lịch sử/phí/hoàn.
5. Hệ thống trả kết quả hủy cùng tình trạng khoản hoàn hiện tại.

## Ngoại lệ và ràng buộc

- CONFIRMED chỉ hủy trước giờ nhận phòng tiêu chuẩn snapshot và có khoản thu; đúng cutoff hoặc đã CHECKED_IN/CHECKED_OUT/NO_SHOW thì không hủy theo luồng này.
- FLEXIBLE/MODERATE/NON_REFUNDABLE theo snapshot từng đơn; mốc hoàn dùng so sánh trước nghiêm ngặt. Hoàn = floor(thực thu × tỷ lệ / 100), phí = thực thu − hoàn; hoàn có thể bằng 0.
- Phiên bản/số hoàn thay đổi thì từ chối và yêu cầu lấy lại chính sách. Lý do tối đa 1000 ký tự.
- PENDING_PAYMENT chỉ bị hasPaymentRisk chặn khi có SUCCEEDED; URL VNPay PENDING riêng không chặn hủy trong code hiện tại. Tiền thu sau khi đơn đã hủy/hết hạn được đưa sang quy trình hoàn của Payment.
- Gọi lại CANCELLED/EXPIRED trả kết quả hiện có khi đủ điều kiện, không tạo thêm lịch sử/hoàn hoặc trả phòng lần nữa. Hủy hợp lệ không chờ Owner duyệt.

## Tham chiếu

- API: `GET /api/v1/bookings/{bookingId}/cancellation`.
- API: `POST /api/v1/bookings/{bookingId}/cancel`.
- Quy tắc: `CA-01`, `CA-02`, `CA-03`, `CA-04`, `CA-05`, `CA-06` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source backend: `booking/api/controller/BookingCancellationController.java`, `booking/application/usecase/impl/CancelBookingService.java`, `payment/infrastructure/integration/BookingCancellationPaymentAdapter.java`, `hotel/domain/model/CancellationPolicy.java`.
- Mốc đối chiếu: 05/12/2026, backend HEAD `8489b76`; đường Java tương đối với `src/main/java/com/team/hotelbooking/`.
