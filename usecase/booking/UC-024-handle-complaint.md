# UC-024 — Tiếp nhận và xử lý khiếu nại

[Mục lục module Booking](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-024 |
| Mục tiêu | Tra cứu, phản hồi và kết thúc khiếu nại trong phạm vi quản lý. |
| Tác nhân chính | Chủ khách sạn, Quản trị viên |
| Điều kiện trước | Tài khoản hoạt động, đã xác minh và có ADMIN hoặc HOTEL_OWNER; khiếu nại thuộc phạm vi; có expectedVersion và phản hồi hợp lệ khi ghi. |
| Kết quả | Cập nhật trạng thái/version và lưu lịch sử phản hồi cùng transaction; không tự đổi booking/payment/khoản chia. |
| Trạng thái triển khai | Có xử lý trong source; chưa chạy lại kiểm thử ở lần viết tài liệu này |

## Sơ đồ Use Case

![Sơ đồ UML UC-024 — Tiếp nhận và xử lý khiếu nại](diagrams/UC-024-handle-complaint.svg)

[Nguồn PlantUML](diagrams/UC-024-handle-complaint.puml)

## Luồng chính

1. Người xử lý xem/tìm danh sách theo trạng thái, hotel hoặc từ khóa và mở chi tiết.
2. Hệ thống kiểm phạm vi và trả nội dung, liên hệ người đặt snapshot cùng lịch sử.
3. Người xử lý gửi phản hồi, trạng thái đích và expectedVersion.
4. Hệ thống kiểm chuyển trạng thái/phiên bản, lưu thay đổi cùng lịch sử tác nhân/vai trò/thời điểm.
5. Hệ thống trả kết quả mới để khách và người xử lý tiếp tục theo dõi.

## Ngoại lệ và ràng buộc

- Admin toàn hệ thống; Owner theo hotel hiện thuộc mình, gồm hotel ngừng bán/hết hợp đồng. Manager/Receptionist không có quyền chỉ nhờ phân công.
- OPEN chỉ sang IN_REVIEW; IN_REVIEW được giữ nguyên để phản hồi tiếp hoặc đóng RESOLVED/REJECTED. Không mở lại hoặc sửa khiếu nại đã đóng.
- Phản hồi trim 1–2000 ký tự; stale version trả COMPLAINT_VERSION_CONFLICT; chuyển sai trả INVALID_COMPLAINT_TRANSITION.
- Ngoài phạm vi trả không tìm thấy; lỗi ghi lịch sử phải rollback trạng thái. Đóng khiếu nại không tự hoàn tiền.

## Tham chiếu

- API: `GET /api/v1/management/complaints`.
- API: `GET /api/v1/management/complaints/{complaintId}`.
- API: `POST /api/v1/management/complaints/{complaintId}/actions`.
- Quy tắc: `CP-04`, `CP-05`, `CP-06`, `CP-07` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source backend: `booking/complaint/api/controller/ManagementComplaintController.java`, `booking/complaint/application/usecase/impl/ComplaintManagementAccess.java`, `booking/complaint/application/usecase/impl/ListManagedComplaintsService.java`, `booking/complaint/application/usecase/impl/GetManagedComplaintService.java`, `booking/complaint/application/usecase/impl/HandleComplaintService.java`, `booking/complaint/domain/model/Complaint.java`.
- Mốc đối chiếu: 05/12/2026, backend HEAD `8489b76`; đường Java tương đối với `src/main/java/com/team/hotelbooking/`.
