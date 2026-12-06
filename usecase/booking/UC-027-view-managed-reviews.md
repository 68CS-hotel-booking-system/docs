# UC-027 — Tra cứu đánh giá trong khu vực quản lý

[Mục lục module Booking](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-027 |
| Mục tiêu | Theo dõi các đánh giá của hotel trong phạm vi và xác định đánh giá đã/chưa phản hồi. |
| Tác nhân chính | Chủ khách sạn, Quản trị viên |
| Điều kiện trước | Tài khoản hoạt động, đã xác minh; Admin hoặc Owner hiện tại có HOTEL_OWNER tại hotel đích. |
| Kết quả | Trả danh sách phân trang và tổng hợp điểm trong phạm vi quản lý, kèm khả năng phản hồi theo quyền thực. |
| Trạng thái triển khai | Có xử lý trong source; chưa chạy lại kiểm thử ở lần viết tài liệu này |

## Sơ đồ Use Case

![Sơ đồ UML UC-027 — Tra cứu đánh giá trong khu vực quản lý](diagrams/UC-027-view-managed-reviews.svg)

[Nguồn PlantUML](diagrams/UC-027-view-managed-reviews.puml)

## Luồng chính

1. Người quản lý chọn hotel và lọc mức điểm/đã phản hồi nếu cần.
2. Hệ thống kiểm quyền tài khoản và sở hữu/phạm vi hotel.
3. Hệ thống trả đánh giá, tổng hợp điểm và cờ quyền phản hồi.
4. Owner có quyền có thể chuyển sang UC-028 để phản hồi; Admin chỉ xem.

## Ngoại lệ và ràng buộc

- Manager/Receptionist không có quyền chỉ nhờ phân công; Owner không sở hữu hotel hoặc thiếu quyền: từ chối.
- Hotel ngừng bán/hết hợp đồng vẫn có thể được tra cứu trong workspace theo quyền; không áp điều kiện ACTIVE của bản công khai.
- replied chỉ lọc danh sách, không thay tổng hợp toàn hotel. Có ADMIN thì không được cấp quyền phản hồi, kể cả đồng thời là Owner.

## Tham chiếu

- API: `GET /api/v1/management/hotels/{hotelId}/guest-reviews`.
- Quy tắc: `RV-04`, `RV-05` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source backend: `booking/review/api/controller/GuestReviewController.java`, `booking/review/application/usecase/impl/GuestReviewService.java`.
- Mốc đối chiếu: 05/12/2026, backend HEAD `8489b76`; đường Java tương đối với `src/main/java/com/team/hotelbooking/`.
