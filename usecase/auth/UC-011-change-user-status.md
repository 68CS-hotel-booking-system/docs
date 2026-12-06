# UC-011 — Thay đổi trạng thái tài khoản

[Mục lục module Auth](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-011 |
| Mục tiêu | Khóa hoặc khôi phục trạng thái sử dụng của tài khoản theo điều kiện hợp lệ. |
| Tác nhân chính | Quản trị viên |
| Điều kiện trước | Quản trị viên đủ điều kiện; tài khoản đích tồn tại và có expectedVersion hiện tại. |
| Kết quả | Nếu trạng thái thay đổi: lưu trạng thái/lịch sử, tăng auth_version và thu hồi các refresh token của tài khoản đích. |
| Trạng thái triển khai | Có xử lý trong source; chưa chạy lại kiểm thử ở lần viết tài liệu này |

## Sơ đồ Use Case

![Sơ đồ UML UC-011 — Thay đổi trạng thái tài khoản](diagrams/UC-011-change-user-status.svg)

[Nguồn PlantUML](diagrams/UC-011-change-user-status.puml)

## Luồng chính

1. Quản trị viên chọn tài khoản, trạng thái đích, lý do nếu có và gửi expectedVersion.
2. Hệ thống kiểm quyền hiện tại, phiên bản và các điều kiện chuyển trạng thái.
3. Hệ thống đổi trạng thái, ghi lịch sử tác nhân/lý do và thu hồi refresh token.
4. Hệ thống trả thông tin tài khoản sau cập nhật.

## Ngoại lệ và ràng buộc

- Không tự đổi trạng thái bản thân và không vô hiệu hóa quản trị viên hoạt động cuối cùng.
- Chưa xác minh email không chuyển ACTIVE; đã xác minh email không chuyển PENDING.
- Phiên bản cũ hoặc chuyển trạng thái sai: từ chối. Nếu gửi lại đúng trạng thái hiện tại sau kiểm phiên bản, trả tài khoản hiện tại, không tạo chuyển trạng thái mới.

## Tham chiếu

- API: `PUT /api/v1/admin/users/{userId}/status`.
- Quy tắc: `ID-03`, `ID-06` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source backend: `identity/api/controller/AdminUserManagementController.java`, `identity/application/usecase/impl/UpdateUserStatusService.java`, `identity/domain/model/User.java`.
- Mốc đối chiếu: 05/12/2026, backend HEAD `8489b76`; đường Java tương đối với `src/main/java/com/team/hotelbooking/`.
