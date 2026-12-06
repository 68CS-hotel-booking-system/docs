# UC-021 — Xem báo cáo vận hành khách sạn

[Mục lục module Booking](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-021 |
| Mục tiêu | Theo dõi đêm phòng, doanh thu và số đơn trong một khoảng ngày của các hotel được phép. |
| Tác nhân chính | Chủ khách sạn, Quản trị viên |
| Điều kiện trước | Tài khoản hoạt động, đã xác minh và có ADMIN hoặc HOTEL_OWNER; cung cấp from/to hợp lệ. |
| Kết quả | Trả số liệu tổng, theo tháng và theo khách sạn cùng phạm vi hotel được phép; không thay dữ liệu booking. |
| Trạng thái triển khai | Có xử lý trong source; chưa chạy lại kiểm thử ở lần viết tài liệu này |

## Sơ đồ Use Case

![Sơ đồ UML UC-021 — Xem báo cáo vận hành khách sạn](diagrams/UC-021-view-operations-report.svg)

[Nguồn PlantUML](diagrams/UC-021-view-operations-report.puml)

## Luồng chính

1. Người xem báo cáo chọn ngày bắt đầu/kết thúc và hotel nếu muốn giới hạn.
2. Hệ thống xác định phạm vi: Admin toàn hệ thống, Owner các hotel hiện thuộc mình; kiểm hotel được chọn.
3. Hệ thống tổng hợp các chỉ tiêu theo các mốc ngày/trạng thái của báo cáo.
4. Hệ thống trả tổng và các dòng tháng/hotel để trình bày báo cáo.

## Ngoại lệ và ràng buộc

- from/to bắt buộc, from≤to, chênh lệch hai ngày không vượt 366; sai điều kiện trả INVALID_DATE_RANGE.
- Hotel ngoài phạm vi trả HOTEL_NOT_FOUND; Manager/Receptionist không có quyền chỉ nhờ phân công. Không có dữ liệu thì trả số liệu rỗng/0 và tỷ lệ null khi không có mẫu số.
- Đêm phòng khả dụng của báo cáo tính theo kỳ hoạt động phòng, hiện chưa trừ room_blocks; không đồng nghĩa khả dụng bán phòng của Inventory.
- Tiền phòng theo đêm là trước giảm của CONFIRMED/CHECKED_IN/CHECKED_OUT; doanh thu hoàn tất theo CHECKED_OUT và ngày trả. Đây không phải dashboard hoa hồng, số thực thu/hoàn hoặc số tiền đã chi Owner.

## Tham chiếu

- API: `GET /api/v1/management/reports/operations`.
- Source backend: `booking/api/controller/OperationsReportController.java`, `booking/application/usecase/impl/GetOperationsReportService.java`, `booking/infrastructure/integration/OperationsReportAdapter.java`, `booking/application/result/OperationsReportResult.java`.
- Mốc đối chiếu: 05/12/2026, backend HEAD `8489b76`; đường Java tương đối với `src/main/java/com/team/hotelbooking/`.
