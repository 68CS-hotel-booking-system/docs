# UC-010 — Tạo tài khoản từ trang quản trị

[Mục lục module Auth](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-010 |
| Mục tiêu | Chức năng dự kiến cho phép quản trị viên tạo tài khoản; hiện mới có request, endpoint và service template. |
| Tác nhân chính | Quản trị viên |
| Điều kiện trước | Endpoint yêu cầu ADMIN; request phải qua kiểm tra dữ liệu của controller. |
| Kết quả | Hiện không tạo tài khoản. Yêu cầu đi tới service nhận HTTP 501 với mã NOT_IMPLEMENTED. |
| Trạng thái triển khai | Chưa triển khai — service template, HTTP 501 NOT_IMPLEMENTED |

## Sơ đồ Use Case

![Sơ đồ UML UC-010 — Tạo tài khoản từ trang quản trị](diagrams/UC-010-create-user.svg)

[Nguồn PlantUML](diagrams/UC-010-create-user.puml)

## Luồng hiện có

1. Quản trị viên gửi thông tin tạo tài khoản tới endpoint hiện có.
2. Sau lớp xác thực/kiểm tra request, CreateAdminUserService ném NOT_IMPLEMENTED; không có luồng tạo thành công trong source hiện tại.

## Ngoại lệ và ràng buộc

- Yêu cầu thiếu quyền hoặc sai dữ liệu có thể bị chặn trước khi tới service.
- Chưa chốt thành hành vi chạy được việc gán vai trò, cấp mật khẩu hoặc gửi email trong Use Case này; cần triển khai rồi đối chiếu lại đặc tả.

## Tham chiếu

- API: `POST /api/v1/admin/users`.
- Source backend: `identity/api/controller/AdminUserManagementController.java`, `identity/application/usecase/impl/CreateAdminUserService.java`, `identity/infrastructure/config/IdentityConfig.java`, `identity/api/exception/IdentityExceptionHandler.java`.
- Mốc đối chiếu: 05/12/2026, backend HEAD `8489b76`; đường Java tương đối với `src/main/java/com/team/hotelbooking/`.
