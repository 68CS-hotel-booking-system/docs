# UC-054 — Tra cứu tiến trình hoàn tiền

[Mục lục module Payment](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-054 |
| Mục tiêu | Xem danh sách, chi tiết và lịch sử khoản hoàn trong phạm vi được phép. |
| Tác nhân chính | Khách đặt phòng, Chủ khách sạn, Quản trị viên (xem [quy ước tác nhân](README.md#tác-nhân-và-quyền)). |
| Điều kiện trước | Đã đăng nhập, tài khoản hoạt động và đã xác minh email. Kênh cá nhân chỉ xem khoản của mình; kênh quản lý yêu cầu ADMIN hoặc HOTEL_OWNER và đúng phạm vi khách sạn. |
| Kết quả | Trả khoản hoàn, trạng thái, số tiền, thông tin đối soát và lịch sử theo quyền; không tự gửi lệnh hoàn. |

## Sơ đồ Use Case

![UML UC-054 — Tra cứu tiến trình hoàn tiền](diagrams/UC-054-view-refunds.svg)

[Nguồn PlantUML](diagrams/UC-054-view-refunds.puml)

## Luồng chính

1. Người xem chọn kênh cá nhân hoặc quản lý, lọc trạng thái/booking/từ khóa và phân trang.
2. Hệ thống kiểm tài khoản và giới hạn dữ liệu: khách theo customerId, Owner theo hotel hiện thuộc mình, Admin toàn hệ thống.
3. Người xem mở khoản hoàn; hệ thống trả chi tiết và lịch sử cùng khả năng xử lý/gửi VNPay theo quyền.

## Ngoại lệ và ràng buộc

- Ngoài phạm vi hoặc khoản không tồn tại: không trả chi tiết. Manager/Receptionist không có quyền quản lý hoàn tiền chỉ nhờ phân công hotel.
- Từ khóa tối đa 100 ký tự; trạng thái/phân trang sai bị từ chối. Đường /me vẫn chỉ giới hạn theo chính người gọi kể cả tài khoản đó là Admin/Owner.
- Owner xem theo quyền sở hữu hotel hiện tại, khác quyền hưởng khoản chia lịch sử theo Owner snapshot. Chỉ Admin ở kênh quản lý được xử lý; canTriggerVnpay còn phụ thuộc gateway, dữ liệu giao dịch gốc và trạng thái khoản hoàn.
- Khoản hoàn phát sinh từ nghiệp vụ hủy đơn có số hoàn hợp lệ hoặc thu thành công không xác nhận được booking. Không có endpoint khách tạo khoản hoàn tùy ý trong RefundController; đóng khiếu nại không tự phát sinh hoàn.

## Tham chiếu

- API: `GET /api/v1/me/refunds`.
- API: `GET /api/v1/me/refunds/{id}`.
- API: `GET /api/v1/management/refunds`.
- API: `GET /api/v1/management/refunds/{id}`.
- Quy tắc: `PM-07`, `PM-08`, `PM-11`, `FN-08` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `payment/api/controller/RefundController.java`, `payment/application/usecase/impl/RefundService.java`, `payment/infrastructure/integration/RefundAccessAdapter.java`, `payment/infrastructure/integration/BookingCancellationPaymentAdapter.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
