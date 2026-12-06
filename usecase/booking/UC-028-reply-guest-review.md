# UC-028 — Gửi hoặc cập nhật phản hồi đánh giá

[Mục lục module Booking](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-028 |
| Mục tiêu | Đại diện khách sạn trả lời công khai nhận xét của khách sau lưu trú. |
| Tác nhân chính | Chủ khách sạn |
| Điều kiện trước | Owner hiện tại hoạt động, đã xác minh, có HOTEL_OWNER và không có ADMIN; đánh giá thuộc hotel; có expectedVersion hiện tại. |
| Kết quả | Lưu nội dung phản hồi, Owner thực hiện, thời điểm và phiên bản mới; giữ nguyên điểm/nội dung khách. |
| Trạng thái triển khai | Có xử lý trong source; chưa chạy lại kiểm thử ở lần viết tài liệu này |

## Sơ đồ Use Case

![Sơ đồ UML UC-028 — Gửi hoặc cập nhật phản hồi đánh giá](diagrams/UC-028-reply-guest-review.svg)

[Nguồn PlantUML](diagrams/UC-028-reply-guest-review.puml)

## Luồng chính

1. Owner mở đánh giá và nhập hoặc sửa phản hồi.
2. Ứng dụng gửi nội dung và expectedVersion.
3. Hệ thống kiểm chủ hiện tại, quyền, phạm vi đánh giá và phiên bản.
4. Hệ thống lưu phản hồi hợp lệ và trả thông tin mới để hiển thị.

## Ngoại lệ và ràng buộc

- Admin, Manager, Receptionist hoặc chủ cũ không có quyền phản hồi; tài khoản có cả ADMIN và HOTEL_OWNER vẫn bị từ chối.
- Nội dung trim 1–2000 ký tự; phiên bản cũ/cạnh tranh trả GUEST_REVIEW_VERSION_CONFLICT.
- Đánh giá không thuộc hotel/không tồn tại: GUEST_REVIEW_NOT_FOUND. Hotel ngừng bán vẫn có thể phản hồi theo quyền hiện tại.

## Tham chiếu

- API: `PUT /api/v1/management/hotels/{hotelId}/guest-reviews/{reviewId}/reply`.
- Quy tắc: `RV-04` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source backend: `booking/review/api/controller/GuestReviewController.java`, `booking/review/application/usecase/impl/GuestReviewService.java`, `booking/review/domain/model/GuestReview.java`.
- Mốc đối chiếu: 05/12/2026, backend HEAD `8489b76`; đường Java tương đối với `src/main/java/com/team/hotelbooking/`.
