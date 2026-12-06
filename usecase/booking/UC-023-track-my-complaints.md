# UC-023 — Theo dõi khiếu nại của tôi

[Mục lục module Booking](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-023 |
| Mục tiêu | Xem trạng thái, phản hồi và lịch sử xử lý các khiếu nại do mình gửi. |
| Tác nhân chính | Khách hàng |
| Điều kiện trước | Có phiên xác thực hợp lệ; khi mở chi tiết phải là người gửi khiếu nại. |
| Kết quả | Trả danh sách phân trang hoặc chi tiết khiếu nại/lịch sử trong phạm vi customer; không thay đổi trạng thái. |
| Trạng thái triển khai | Có xử lý trong source; chưa chạy lại kiểm thử ở lần viết tài liệu này |

## Sơ đồ Use Case

![Sơ đồ UML UC-023 — Theo dõi khiếu nại của tôi](diagrams/UC-023-track-my-complaints.svg)

[Nguồn PlantUML](diagrams/UC-023-track-my-complaints.puml)

## Luồng chính

1. Khách mở Khiếu nại của tôi và lọc trạng thái nếu cần.
2. Hệ thống lấy customerId từ danh tính đăng nhập và trả danh sách tương ứng.
3. Khách mở một khiếu nại; hệ thống kiểm sở hữu và lấy lịch sử xử lý.
4. Ứng dụng hiển thị nội dung, trạng thái và các phản hồi theo phiên bản.

## Ngoại lệ và ràng buộc

- Khiếu nại của người khác hoặc không tồn tại: COMPLAINT_NOT_FOUND.
- Trạng thái lọc/phân trang không hợp lệ: trả lỗi; không có kết quả thì trả danh sách rỗng.
- Danh sách không tải toàn bộ lịch sử; phần chi tiết có lịch sử xử lý. Khách không tự chuyển trạng thái hoặc xem ID tác nhân xử lý qua dữ liệu công khai.

## Tham chiếu

- API: `GET /api/v1/me/complaints`.
- API: `GET /api/v1/me/complaints/{complaintId}`.
- Quy tắc: `CP-06` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source backend: `booking/complaint/api/controller/MyComplaintController.java`, `booking/complaint/application/usecase/impl/ListMyComplaintsService.java`, `booking/complaint/application/usecase/impl/GetMyComplaintService.java`, `booking/complaint/api/dto/response/ComplaintResponse.java`.
- Mốc đối chiếu: 05/12/2026, backend HEAD `8489b76`; đường Java tương đối với `src/main/java/com/team/hotelbooking/`.
