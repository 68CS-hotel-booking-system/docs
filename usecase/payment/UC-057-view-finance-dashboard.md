# UC-057 — Xem báo cáo tài chính

[Mục lục module Payment](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-057 |
| Mục tiêu | Theo dõi giá trị đặt phòng, tiền đã thu/hoàn, khoản chia theo snapshot và tình trạng hợp đồng. |
| Tác nhân chính | Chủ khách sạn, Quản trị viên (xem [quy ước tác nhân](README.md#tác-nhân-và-quyền)). |
| Điều kiện trước | Đã đăng nhập; tài khoản hoạt động, đã xác minh và có ADMIN hoặc HOTEL_OWNER. Phạm vi số liệu được xác định theo vai trò và Owner hưởng lợi trong snapshot. |
| Kết quả | Trả tổng hợp, doanh thu theo hợp đồng, cảnh báo thiếu snapshot và tình trạng hợp đồng hotel; không phát lệnh chi trả Owner. |

## Sơ đồ Use Case

![UML UC-057 — Xem báo cáo tài chính](diagrams/UC-057-view-finance-dashboard.svg)

[Nguồn PlantUML](diagrams/UC-057-view-finance-dashboard.puml)

## Luồng chính

1. Owner hoặc Admin mở dashboard tài chính.
2. Hệ thống kiểm tài khoản và chọn phạm vi: Admin toàn hệ thống; Owner theo dữ liệu hưởng lợi của mình và danh sách hotel hiện sở hữu tương ứng.
3. Hệ thống tổng hợp tiền đã thu, đang chờ hoàn/đã hoàn, khoản chia booking CHECKED_OUT và doanh thu hợp đồng.
4. Hệ thống trả các chỉ số, missingCommissionCount và trạng thái hợp đồng/khả năng nhận booking để người xem theo dõi.

## Ngoại lệ và ràng buộc

- Manager/Receptionist không có quyền tài chính chỉ nhờ phân công; các bảng hotel_financial_access/history cũ không cấp quyền của luồng hiện tại.
- Collected dựa payment SUCCEEDED; khoản chờ hoàn và đã hoàn báo riêng. netCollectedAmount=collectedAmount−refundedAmount, chưa trừ khoản còn chờ hoàn và không biểu diễn tiền sẵn sàng chi.
- Khoản chia của đơn CHECKED_OUT dùng snapshot hợp đồng/rate/Owner đã chụp; đổi chủ không tự chuyển khoản chia cũ sang chủ mới. Thiếu snapshot được cảnh báo, không tính bù bằng tỷ lệ hiện tại.
- Danh sách hotel quản lý hiện tại, quyền xem hợp đồng và khoản chia lịch sử có phạm vi khác nhau. Chưa có luồng payout/sổ thực chi Owner trong module hiện tại; số liệu dashboard không chứng nhận đã chuyển tiền cho Owner.

## Tham chiếu

- API: `GET /api/v1/finance/dashboard`.
- Quy tắc: `FN-05`, `FN-06`, `FN-07`, `FN-08`, `FN-09`, `FN-10`, `PM-11` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `payment/api/controller/FinanceDashboardController.java`, `payment/application/usecase/impl/GetFinanceDashboardService.java`, `payment/infrastructure/integration/FinanceDashboardAdapter.java`, `booking/BookingRevenueDirectory.java`, `payment/infrastructure/config/FinanceDashboardConfig.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
