# UC-026 — Xem đánh giá khách sạn công khai

[Mục lục module Booking](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-026 |
| Mục tiêu | Tham khảo điểm và nhận xét sau lưu trú trước khi chọn khách sạn. |
| Tác nhân chính | Người xem |
| Điều kiện trước | Khách sạn tồn tại và ở trạng thái ACTIVE; không yêu cầu đăng nhập. |
| Kết quả | Trả danh sách đánh giá công khai, phản hồi của hotel và tổng hợp điểm; không công khai các định danh/liên hệ giao dịch cá nhân. |
| Trạng thái triển khai | Có xử lý trong source; chưa chạy lại kiểm thử ở lần viết tài liệu này |

## Sơ đồ Use Case

![Sơ đồ UML UC-026 — Xem đánh giá khách sạn công khai](diagrams/UC-026-view-public-reviews.svg)

[Nguồn PlantUML](diagrams/UC-026-view-public-reviews.puml)

## Luồng chính

1. Người xem mở phần đánh giá của hotel và chọn mức điểm/trang nếu cần.
2. Hệ thống kiểm hotel đang ACTIVE và truy vấn đánh giá.
3. Hệ thống trả danh sách phân trang cùng tổng số, điểm trung bình và số lượt từng mức sao.
4. Người xem đọc nhận xét và phản hồi công khai.

## Ngoại lệ và ràng buộc

- Hotel không tồn tại/không ACTIVE: HOTEL_NOT_FOUND. Chỉ hết hạn hợp đồng không tự làm mất đánh giá của hotel còn ACTIVE.
- Bộ lọc điểm ngoài 1–5/phân trang sai: trả lỗi; chưa có đánh giá thì tổng bằng 0 và trung bình null.
- Tổng hợp điểm tính trên toàn bộ đánh giá hotel, độc lập bộ lọc/trang; bản công khai không trả customerId, bookingId, mã đơn, email hoặc số điện thoại.

## Tham chiếu

- API: `GET /api/v1/hotels/{hotelId}/guest-reviews`.
- Quy tắc: `RV-03`, `RV-05` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source backend: `booking/review/api/controller/GuestReviewController.java`, `booking/review/application/usecase/impl/GuestReviewService.java`, `booking/review/api/dto/response/PublicGuestReviewPageResponse.java`.
- Mốc đối chiếu: 05/12/2026, backend HEAD `8489b76`; đường Java tương đối với `src/main/java/com/team/hotelbooking/`.
