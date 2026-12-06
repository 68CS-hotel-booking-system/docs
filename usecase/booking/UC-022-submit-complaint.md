# UC-022 — Gửi khiếu nại gắn đơn đặt phòng

[Mục lục module Booking](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-022 |
| Mục tiêu | Gửi phản ánh về booking của mình để phía có quyền tiếp nhận xử lý. |
| Tác nhân chính | Khách hàng |
| Điều kiện trước | Có phiên xác thực hợp lệ và sở hữu booking; không có khiếu nại OPEN/IN_REVIEW khác của cùng booking; trạng thái/hạn booking cho phép gửi. |
| Kết quả | Lưu khiếu nại OPEN gắn booking/customer/hotel; không tự đổi booking hoặc phát sinh khoản hoàn. |
| Trạng thái triển khai | Có xử lý trong source; chưa chạy lại kiểm thử ở lần viết tài liệu này |

## Sơ đồ Use Case

![Sơ đồ UML UC-022 — Gửi khiếu nại gắn đơn đặt phòng](diagrams/UC-022-submit-complaint.svg)

[Nguồn PlantUML](diagrams/UC-022-submit-complaint.puml)

## Luồng chính

1. Khách mở booking, chọn loại khiếu nại và nhập nội dung.
2. Hệ thống kiểm sở hữu, điều kiện booking, loại/nội dung và khiếu nại đang mở.
3. Hệ thống ghi nhận khiếu nại OPEN; unique index bảo vệ trường hợp gửi đồng thời.
4. Hệ thống trả thông tin để khách theo dõi xử lý.

## Ngoại lệ và ràng buộc

- Booking không tồn tại/không của khách: BOOKING_NOT_FOUND. Có khiếu nại đang mở: COMPLAINT_ALREADY_OPEN kèm mã khiếu nại đang mở khi xác định được.
- PENDING_PAYMENT bị chặn khi expiresAt không có hoặc chưa hết hạn. Source hiện cho gửi khi booking vẫn PENDING_PAYMENT nhưng hạn đã qua, không nhất thiết đợi job chuyển EXPIRED.
- Nội dung trim 1–2000 ký tự; OTHER tối thiểu 20. Sau khi khiếu nại cũ đóng, khách có thể tạo khiếu nại mới.
- Chưa có đính kèm chứng cứ hoặc bảo đảm tự động bồi thường/hoàn tiền.

## Tham chiếu

- API: `POST /api/v1/bookings/{bookingId}/complaints`.
- Quy tắc: `CP-01`, `CP-02`, `CP-03`, `CP-07` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source backend: `booking/complaint/api/controller/BookingComplaintController.java`, `booking/complaint/application/usecase/impl/SubmitComplaintService.java`, `booking/complaint/domain/model/Complaint.java`.
- Mốc đối chiếu: 05/12/2026, backend HEAD `8489b76`; đường Java tương đối với `src/main/java/com/team/hotelbooking/`.
