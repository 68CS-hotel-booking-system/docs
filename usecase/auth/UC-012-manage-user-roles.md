# UC-012 — Xem, cấp và thu hồi vai trò tài khoản

[Mục lục module Auth](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-012 |
| Mục tiêu | Quản lý vai trò toàn hệ thống của tài khoản theo chính sách phân quyền. |
| Tác nhân chính | Quản trị viên |
| Điều kiện trước | Quản trị viên đủ điều kiện; tài khoản/vai trò đích tồn tại; cấp vai trò yêu cầu tài khoản đích đủ điều kiện đăng nhập và vai trò đang hoạt động. |
| Kết quả | Trả danh sách vai trò hiện tại sau thao tác hợp lệ; không ảnh hưởng trực tiếp các phân công nhân sự hotel_members. |
| Trạng thái triển khai | Có xử lý trong source; chưa chạy lại kiểm thử ở lần viết tài liệu này |

## Sơ đồ Use Case

![Sơ đồ UML UC-012 — Xem, cấp và thu hồi vai trò tài khoản](diagrams/UC-012-manage-user-roles.svg)

[Nguồn PlantUML](diagrams/UC-012-manage-user-roles.puml)

## Luồng chính

1. Quản trị viên xem danh sách vai trò được hỗ trợ và vai trò của tài khoản.
2. Quản trị viên chọn cấp hoặc thu hồi một vai trò.
3. Hệ thống kiểm quyền thực, tài khoản/vai trò và các điều kiện bảo vệ quản trị.
4. Hệ thống cập nhật nếu cần và trả danh sách vai trò mới.

## Ngoại lệ và ràng buộc

- Không thu hồi CUSTOMER mặc định; không tự thu hồi ADMIN của mình hoặc thu hồi ADMIN hoạt động cuối cùng.
- Vai trò không tồn tại/không hoạt động hoặc không đủ quyền: từ chối.
- Cấp vai trò đã có hoặc thu hồi vai trò chưa có trả danh sách hiện tại. HOTEL_MANAGER/RECEPTIONIST là phân công theo khách sạn, được đặc tả ở module hotel.

## Tham chiếu

- API: `GET /api/v1/admin/roles`.
- API: `GET /api/v1/admin/users/{userId}/roles`.
- API: `PUT /api/v1/admin/users/{userId}/roles/{roleId}`.
- API: `DELETE /api/v1/admin/users/{userId}/roles/{roleId}`.
- Quy tắc: `ID-01`, `ID-03` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source backend: `identity/api/controller/AdminRoleController.java`, `identity/api/controller/AdminUserRoleController.java`, `identity/application/usecase/impl/GetUserRolesService.java`, `identity/application/usecase/impl/GrantRoleService.java`, `identity/application/usecase/impl/RevokeRoleService.java`.
- Mốc đối chiếu: 05/12/2026, backend HEAD `8489b76`; đường Java tương đối với `src/main/java/com/team/hotelbooking/`.
