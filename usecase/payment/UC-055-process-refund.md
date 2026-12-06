# UC-055 — Xử lý khoản hoàn tiền

[Mục lục module Payment](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-055 |
| Mục tiêu | Admin xử lý khoản hoàn đã đăng ký bằng ghi nhận kết quả đối soát hoặc gửi lệnh hoàn về VNPay gốc. |
| Tác nhân chính | Quản trị viên (xem [quy ước tác nhân](README.md#tác-nhân-và-quyền)). |
| Tác nhân hỗ trợ | Cổng thanh toán VNPay; ở UC-055 chỉ tham gia nhánh gửi lệnh gateway. |
| Điều kiện trước | Admin hoạt động, đã xác minh; khoản hoàn tồn tại và có expectedVersion hiện tại. Gửi VNPay còn yêu cầu gateway bật, khoản chưa COMPLETED và có originalTransactionNo/originalPaidAt. |
| Kết quả | Lưu trạng thái và refund_actions theo version mới. Khi hoàn tất có completedAt và settlementReference; khoản thu gốc vẫn SUCCEEDED. |

## Sơ đồ Use Case

![UML UC-055 — Xử lý khoản hoàn tiền](diagrams/UC-055-process-refund.svg)

[Nguồn PlantUML](diagrams/UC-055-process-refund.puml)

## Luồng chính

1. Admin mở chi tiết khoản hoàn, đọc version và chọn ghi nhận xử lý hoặc gửi lệnh VNPay.
2. Nhánh ghi nhận: Admin chuyển PENDING sang PROCESSING rồi COMPLETED, nhập ghi chú và mã giao dịch hoàn thật khi hoàn tất.
3. Nhánh VNPay: hệ thống kiểm giao dịch gốc, xác định hoàn đủ/một phần, gửi gateway; gateway báo thành công thì ghi COMPLETED, mã tham chiếu và lịch sử.
4. Hệ thống kiểm version khi ghi và trả chi tiết tiến trình đã cập nhật.

## Ngoại lệ và ràng buộc

- Nhánh ghi nhận chỉ cho PENDING→PROCESSING→COMPLETED; không đi thẳng PENDING→COMPLETED. Ghi chú bắt buộc 1–1.000 ký tự sau trim; hoàn tất cần reference tối đa 100 ký tự, duy nhất không phân biệt hoa/thường.
- Nhánh VNPay cho PENDING/PROCESSING→COMPLETED khi gateway báo thành công; không bắt buộc ghi trung gian PROCESSING. Ghi chú có thể bỏ trống để dùng mặc định; số hoàn nhỏ hơn khoản thu gốc được xác định là hoàn một phần.
- Version cũ, sai quyền, thiếu giao dịch gốc, gateway tắt/từ chối hoặc khoản đã COMPLETED: không ghi nhận hoàn tất mới. Gửi lệnh gateway và ghi DB là hai bước; nếu cổng đã thành công nhưng lưu kết quả lỗi thì cần đối soát trước khi gửi lại.
- API actions ghi nhận tiến trình/kết quả, không tự chuyển tiền. Chỉ nhánh vnpay-refund gọi cổng; hoàn tiền không đổi khoản thu gốc thành FAILED và không tự sửa lại booking.

## Tham chiếu

- API: `POST /api/v1/admin/refunds/{id}/actions`.
- API: `POST /api/v1/admin/refunds/{id}/vnpay-refund`.
- Quy tắc: `PM-08`, `PM-09`, `PM-10`, `PM-11` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `payment/api/controller/RefundController.java`, `payment/application/usecase/impl/RefundService.java`, `payment/domain/model/Refund.java`, `payment/infrastructure/config/RefundConfig.java`, `payment/infrastructure/integration/VnpayGatewayAdapter.java`, `payment/infrastructure/persistence/adapter/JpaRefundRepositoryAdapter.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
