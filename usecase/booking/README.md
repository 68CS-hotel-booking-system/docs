# Booking — Đặt phòng, khiếu nại và đánh giá

> Đặc tả ngắn gọn theo source backend nhánh `features/guest-reviews`, HEAD `8489b76`, đối chiếu ngày 05/12/2026. Tiếp nối mã UC-001–UC-013 của Auth; bộ Booking dùng UC-014–UC-028.

## Phạm vi

Gồm 15 Use Case thuộc module booking hiện tại: tạo/tra cứu/hủy đơn; xem đơn theo hotel; danh sách khách và báo cáo vận hành; các chức năng trong booking.complaint và booking.review. Mỗi UC có một file Markdown, sơ đồ UML SVG và nguồn PlantUML.

Tìm kiếm khách sạn, khả dụng và báo giá là chức năng phối hợp của Hotel/Inventory/Pricing. Tạo giao dịch, xác nhận VNPay và thực hiện hoàn thuộc Payment. Gán phòng, check-in/out, đến muộn, NO_SHOW và tình trạng buồng phòng thuộc Inventory. Bộ này mô tả tác động tới booking và ranh giới phối hợp, không đặc tả thay các module đó.

## Sơ đồ Use Case

Chia thành ba sơ đồ theo phạm vi nghiệp vụ để tránh dồn quá nhiều tác nhân/đường nối vào một hình. Mỗi sơ đồ biểu diễn mục tiêu và người tham gia, không mô tả thứ tự thực hiện.

### Đơn đặt phòng và tra cứu vận hành

![Sơ đồ UML — Đơn đặt phòng và tra cứu vận hành](diagrams/booking-overview.svg)

[Mở SVG đầy đủ](diagrams/booking-overview.svg) · [Nguồn PlantUML](diagrams/booking-overview.puml)

### Khiếu nại gắn booking

![Sơ đồ UML — Khiếu nại gắn booking](diagrams/complaint-overview.svg)

[Mở SVG đầy đủ](diagrams/complaint-overview.svg) · [Nguồn PlantUML](diagrams/complaint-overview.puml)

### Đánh giá sau lưu trú

![Sơ đồ UML — Đánh giá sau lưu trú](diagrams/review-overview.svg)

[Mở SVG đầy đủ](diagrams/review-overview.svg) · [Nguồn PlantUML](diagrams/review-overview.puml)

## Danh sách Use Case

| Mã | Use Case | Tác nhân chính |
| --- | --- | --- |
| [UC-014](UC-014-create-booking.md) | Tạo đơn đặt phòng | Khách hàng |
| [UC-015](UC-015-list-my-bookings.md) | Xem danh sách đơn của tôi | Khách hàng |
| [UC-016](UC-016-view-my-booking.md) | Xem chi tiết đơn của tôi | Khách hàng |
| [UC-017](UC-017-cancel-booking.md) | Xem chính sách và hủy đơn đặt phòng | Khách hàng |
| [UC-018](UC-018-list-hotel-bookings.md) | Xem danh sách đơn của khách sạn | Chủ khách sạn, Quản lý khách sạn, Lễ tân, Quản trị viên |
| [UC-019](UC-019-view-hotel-booking.md) | Xem chi tiết đơn trong phạm vi khách sạn | Chủ khách sạn, Quản lý khách sạn, Lễ tân, Quản trị viên |
| [UC-020](UC-020-list-hotel-customers.md) | Tra cứu khách đặt phòng của Owner | Chủ khách sạn |
| [UC-021](UC-021-view-operations-report.md) | Xem báo cáo vận hành khách sạn | Chủ khách sạn, Quản trị viên |
| [UC-022](UC-022-submit-complaint.md) | Gửi khiếu nại gắn đơn đặt phòng | Khách hàng |
| [UC-023](UC-023-track-my-complaints.md) | Theo dõi khiếu nại của tôi | Khách hàng |
| [UC-024](UC-024-handle-complaint.md) | Tiếp nhận và xử lý khiếu nại | Chủ khách sạn, Quản trị viên |
| [UC-025](UC-025-submit-guest-review.md) | Gửi và xem đánh giá của đơn đã lưu trú | Khách hàng |
| [UC-026](UC-026-view-public-reviews.md) | Xem đánh giá khách sạn công khai | Người xem |
| [UC-027](UC-027-view-managed-reviews.md) | Tra cứu đánh giá trong khu vực quản lý | Chủ khách sạn, Quản trị viên |
| [UC-028](UC-028-reply-guest-review.md) | Gửi hoặc cập nhật phản hồi đánh giá | Chủ khách sạn |

## Quyền và quy ước đọc

- Khách hàng là người đặt của booking, không tự đồng nhất với người lưu trú. Các vai trò khác vẫn có thể dùng chức năng khách hàng đối với booking do chính họ đặt, nếu đủ điều kiện tài khoản.
- Owner/Manager/Receptionist/Admin cùng được xem đơn theo phạm vi hotel ở UC-018/019. Chỉ có phân công nhân sự không cấp quyền danh sách khách Owner, báo cáo, khiếu nại hoặc quản lý đánh giá.
- Owner trong quản lý khiếu nại/đánh giá/danh sách khách là chủ hiện tại của hotel; không lấy Owner snapshot hoa hồng để mở quyền vận hành.
- UC-020 yêu cầu HOTEL_OWNER và vẫn theo phạm vi Owner kể cả tài khoản đồng thời có ADMIN; UC-021/024/027 cho Admin theo phạm vi quản trị.
- UC-028 dành riêng Owner hiện tại không có ADMIN. Admin chỉ xem đánh giá quản lý, không phản hồi thay Owner. Người xem ở UC-026 có thể chưa đăng nhập; tài khoản có vai trò khác cũng đọc được bản công khai khi hotel ACTIVE.
- Tác nhân ở ngoài ranh giới StayHub; Use Case ở trong hình elip. Đường liên kết không phải luồng dữ liệu hoặc trình tự. Các adapter, database và module nội bộ không được vẽ thành tác nhân ngoài hệ thống.
- Đăng nhập là điều kiện trước của chức năng được bảo vệ; không thêm include Đăng nhập vào mọi UC. Gửi khiếu nại, đánh giá và thanh toán không được nối bằng include/extend chỉ vì diễn ra ở các thời điểm khác nhau quanh booking.
- Các sơ đồ SVG nhúng trực tiếp trong Markdown; file .puml là nguồn để chỉnh sửa và dựng lại ảnh.

## Quy tắc xuyên suốt cần giữ

- Một đơn thuộc một hotel, nhiều hạng mục cùng kỳ [checkIn,checkOut), tối đa 30 đêm. Giá hợp lệ không tự bảo đảm còn phòng tại thời điểm tạo; phải giữ được phòng liên tục trong transaction.
- Tạo đơn chụp liên hệ, giá đêm, hợp đồng/hoa hồng và chính sách hủy. Tạo booking thành công là PENDING_PAYMENT, chưa phải đã trả tiền hoặc CONFIRMED.
- Hạn giữ mặc định 15 phút, có thể cấu hình lại. Hết hạn được xử lý bởi tác vụ hỗ trợ ExpirePendingBookingsService; không coi scheduler là một mục tiêu người dùng độc lập.
- Hủy đơn hợp lệ và thực hiện chuyển tiền hoàn là hai bước khác nhau. Chính sách hủy theo snapshot từng booking, với các bậc hoàn 100%/một phần/0% và hạn hủy trước giờ nhận chuẩn.
- Khiếu nại cho phép gửi sau khi hết hạn giữ ngay cả khi status chưa được job đổi từ PENDING_PAYMENT; không dùng mô tả Swagger cũ để khẳng định mọi PENDING_PAYMENT đều bị chặn.
- Chỉ sau CHECKED_OUT mới gửi đánh giá; mỗi booking tối đa một đánh giá, còn khiếu nại có thể gửi mới sau khi khiếu nại trước đã đóng.
- Báo cáo vận hành dùng các mốc/kỳ và cách tính riêng đã nêu ở UC-021; không đồng nhất với số phòng còn bán, tiền thực thu/hoàn hoặc dashboard hoa hồng.

## Căn cứ và giới hạn kiểm chứng

- [Business rules](../../business/module-scope-and-rules-draft.md) · [ERD](../../database/erd.md) · [Từ điển dữ liệu](../../database/data-dictionary.md) · [Module Auth](../auth/README.md). Mã nghiệp vụ hiện được tham chiếu nguyên trạng như BK-xx, CA-xx, CP-xx, RV-xx.
- Điều kiện và quyền được đối chiếu controller, service thực được gọi, adapter và transaction trong BookingConfig/ComplaintConfig/GuestReviewConfig. Các đường Java trong từng file tương đối với src/main/java/com/team/hotelbooking/ của backend.
- Cả 15 UC có xử lý trong source được đối chiếu. Lần viết này kiểm tài liệu và dựng sơ đồ, chưa gọi lại các API hay chạy lại test backend; không xác nhận giao dịch thật hoặc tình trạng triển khai.

Để xuất lại SVG bằng PlantUML và Java:

```powershell
java -jar <duong-dan-plantuml.jar> -charset UTF-8 -tsvg -nometadata "diagrams/*.puml"
```
