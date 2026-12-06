# Payment — Các Use Case trọng tâm

> Bộ chọn lọc 6 Use Case quan trọng, nối tiếp Media từ UC-052 đến UC-057. Đối chiếu backend HEAD `8489b76`, ngày 05/12/2026.

## Phạm vi

Tập trung vào thanh toán VNPay, tiếp nhận IPN, tra cứu/xử lý khoản hoàn, hợp đồng hoa hồng và báo cáo tài chính. Các thao tác cùng mục tiêu được gom trong một UC; không dựng mọi endpoint hoặc màn hình phụ.

Booking sở hữu tạo/hủy đơn, giá snapshot và xác nhận trạng thái đơn; Inventory sở hữu giữ/xác nhận/giải phóng năng lực phục vụ; Payment ghi nhận khoản thu, hoàn, hợp đồng và số liệu tài chính. UC-053 biểu diễn giao tiếp với hệ thống bên ngoài VNPay, không biến module nội bộ thành actor.

## Sơ đồ tổng

![UML Use Case trọng tâm module Payment](diagrams/payment-overview.svg)

[Mở SVG đầy đủ](diagrams/payment-overview.svg) · [Nguồn PlantUML](diagrams/payment-overview.puml)

## Danh sách Use Case

| Mã | Use Case | Tác nhân tham gia |
| --- | --- | --- |
| [UC-052](UC-052-pay-booking-vnpay.md) | Thanh toán booking qua VNPay | Khách đặt phòng, Cổng thanh toán VNPay |
| [UC-053](UC-053-receive-vnpay-payment-result.md) | Tiếp nhận kết quả thanh toán VNPay | Cổng thanh toán VNPay |
| [UC-054](UC-054-view-refunds.md) | Tra cứu tiến trình hoàn tiền | Khách đặt phòng, Chủ khách sạn, Quản trị viên |
| [UC-055](UC-055-process-refund.md) | Xử lý khoản hoàn tiền | Quản trị viên, Cổng thanh toán VNPay |
| [UC-056](UC-056-manage-hotel-contracts.md) | Quản lý hợp đồng hoa hồng | Quản trị viên, Chủ khách sạn |
| [UC-057](UC-057-view-finance-dashboard.md) | Xem báo cáo tài chính | Chủ khách sạn, Quản trị viên |

## Tác nhân và quyền

- **Khách đặt phòng**: chủ booking; chỉ tạo/xem payment của chính mình và tra cứu khoản hoàn cá nhân. Người được điền thông tin lưu trú không tự có quyền thanh toán của người đặt.
- **Chủ khách sạn**: Owner hiện tại xem hợp đồng/khoản hoàn theo phạm vi hotel; dashboard còn xét Owner hưởng lợi trong snapshot. Owner không xử lý hoàn hoặc ghi hợp đồng.
- **Quản trị viên**: Admin xem tài chính toàn hệ thống, ghi hợp đồng và xử lý hoàn. API đọc payment riêng của khách không mở nhánh xem toàn hệ thống cho Admin.
- **Cổng thanh toán VNPay**: hệ thống ngoài, tác nhân chính gửi IPN ở UC-053, tác nhân hỗ trợ ở UC-052 và nhánh gửi lệnh gateway của UC-055. Không tham gia nhánh chỉ ghi nhận tiến trình hoàn.
- Manager/Receptionist không được cấp quyền tài chính chỉ nhờ phân công hotel. Quyền refund/dashboard được kiểm từ dữ liệu tài khoản và phạm vi thực; hợp đồng có controller Admin cho ghi và kiểm Owner hiện tại khi đọc.
- Các liên kết actor–UC chỉ thể hiện phần tham gia theo điều kiện. Ví dụ UC-056: Owner chỉ tra cứu, Admin mới tạo/kích hoạt/chấm dứt/gia hạn.

## Quy ước nghiệp vụ

- Thu 100% tổng tiền sau giảm bằng VND trong luồng hiện tại; URL/QR lấy số tiền từ booking, không lấy số tiền client tự nhập. Tạo phiên không kéo dài holdExpiresAt.
- Return URL và IPN có vai trò khác nhau: trình duyệt quay lại để hiển thị; backend chỉ ghi kết quả thu sau khi kiểm IPN. Client đọc status và bookingConfirmed để thể hiện đúng tình trạng.
- Payment SUCCEEDED không tự đồng nghĩa booking CONFIRMED. Nếu tiền đã về nhưng booking không xác nhận được, giữ lịch sử thu và đăng ký khoản hoàn UNCONFIRMED_PAYMENT; không lấy lại phòng đã hết hạn.
- Khoản hoàn có ba trạng thái PENDING/PROCESSING/COMPLETED; nhánh ghi nhận đi từng bước, nhánh gateway có thể kết thúc trực tiếp từ PENDING khi thành công. expectedVersion là version khoản hoàn.
- API actions ghi nhận tiến trình/kết quả; vnpay-refund mới gửi lệnh về cổng. Gateway được gọi ngoài transaction ghi kết quả, nên việc ghi DB thất bại cần được đối soát với kết quả cổng.
- Hợp đồng hiệu lực theo [startsAt, endsAt), ACTIVE và căn cứ phù hợp cho booking mới. Gia hạn tạo bản kế tiếp; booking cũ giữ snapshot tỷ lệ/Owner/khoản chia.
- Dashboard phân biệt giá trị booking, tiền thu, tiền hoàn và khoản chia lưu trú. Chưa có payout/sổ thực chi Owner; không đọc netCollectedAmount thành số tiền được phép chi.
- Tra cứu khách đối tác và các xử lý nội bộ đăng ký hoàn/capture hoa hồng chưa được tách UC riêng. Các nghiệp vụ hủy booking/khiếu nại được tham chiếu tại module Booking.
- UML dùng actor ngoài ranh giới hệ thống, elip mục tiêu và liên kết không mũi tên; không thể hiện thứ tự xử lý. IPN bất đồng bộ được mô tả riêng, không gán quan hệ include/extend theo suy đoán. SVG nhúng trong Markdown; .puml là nguồn chỉnh sửa.

## Căn cứ và kiểm chứng

- [Business rules](../../business/module-scope-and-rules-draft.md) · [ERD](../../database/erd.md) · [Từ điển dữ liệu](../../database/data-dictionary.md).
- Module liên quan: [Auth](../auth/README.md), [Booking](../booking/README.md), [Hotel](../hotel/README.md), [Inventory](../inventory/README.md).
- Đối chiếu controller, VnpayPaymentService, RefundService/RefundConfig, domain Refund, các service hợp đồng và adapter gateway/phạm vi/dashboard. Nội dung mô tả xử lý hiện có trong source, không lấy hợp đồng API thiết kế cũ làm bằng chứng đã triển khai.
- Lượt này kiểm tài liệu, liên kết và kết xuất sơ đồ; chưa chạy lại API/test backend, giao dịch thu/hoàn VNPay hoặc xác nhận môi trường triển khai.

Xuất lại sơ đồ bằng Java và PlantUML:

```powershell
java -jar <duong-dan-plantuml.jar> -charset UTF-8 -tsvg -nometadata "diagrams/*.puml"
```
