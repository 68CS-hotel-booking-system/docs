# UC-025 — Gửi và xem đánh giá của đơn đã lưu trú

[Mục lục module Booking](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-025 |
| Mục tiêu | Chia sẻ trải nghiệm của booking đã trả phòng và xem đánh giá đã gửi cho đơn. |
| Tác nhân chính | Khách hàng |
| Điều kiện trước | Tài khoản hoạt động, đã xác minh và sở hữu booking; khi gửi mới, booking CHECKED_OUT và chưa có đánh giá. |
| Kết quả | Lưu một đánh giá mỗi booking với điểm/nội dung và snapshot tên hiển thị; điểm/nội dung của khách không sửa sau khi gửi. |
| Trạng thái triển khai | Có xử lý trong source; chưa chạy lại kiểm thử ở lần viết tài liệu này |

## Sơ đồ Use Case

![Sơ đồ UML UC-025 — Gửi và xem đánh giá của đơn đã lưu trú](diagrams/UC-025-submit-guest-review.svg)

[Nguồn PlantUML](diagrams/UC-025-submit-guest-review.puml)

## Luồng chính

1. Khách mở chức năng đánh giá của booking; hệ thống trả canReview và đánh giá đã có nếu có.
2. Nếu đủ điều kiện, khách nhập điểm nguyên 1–5 và nội dung rồi gửi.
3. Hệ thống khóa booking, kiểm trạng thái/sở hữu/chống trùng và lưu đánh giá.
4. Hệ thống trả đánh giá đã gửi để khách xem lại.

## Ngoại lệ và ràng buộc

- Booking không thuộc khách: BOOKING_NOT_FOUND; chưa CHECKED_OUT: BOOKING_NOT_REVIEWABLE.
- Đã có đánh giá: GUEST_REVIEW_ALREADY_EXISTS; khóa booking và UNIQUE booking_id ngăn gửi trùng đồng thời.
- Nội dung trim 1–2000 ký tự. Không có API sửa/xóa đánh giá của khách trong luồng này; trigger bảo vệ nội dung.
- Tên hiển thị được chụp rút gọn lúc gửi, không tự đổi theo profile sau này.

## Tham chiếu

- API: `GET /api/v1/bookings/{bookingId}/review`.
- API: `POST /api/v1/bookings/{bookingId}/review`.
- Quy tắc: `RV-01`, `RV-02` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source backend: `booking/review/api/controller/GuestReviewController.java`, `booking/review/application/usecase/impl/GuestReviewService.java`, `booking/review/domain/model/GuestReview.java`.
- Mốc đối chiếu: 05/12/2026, backend HEAD `8489b76`; đường Java tương đối với `src/main/java/com/team/hotelbooking/`.
