# UC-009 — Tra cứu danh sách tài khoản

[Mục lục module Auth](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-009 |
| Mục tiêu | Tìm và xem danh sách tài khoản phục vụ quản trị. |
| Tác nhân chính | Quản trị viên |
| Điều kiện trước | Đăng nhập bằng tài khoản ACTIVE, đã xác minh email và đang có ADMIN trong DB. |
| Kết quả | Trả danh sách phân trang theo tiêu chí lọc; không thay đổi tài khoản. |
| Trạng thái triển khai | Có xử lý trong source; chưa chạy lại kiểm thử ở lần viết tài liệu này |

## Sơ đồ Use Case

![Sơ đồ UML UC-009 — Tra cứu danh sách tài khoản](diagrams/UC-009-list-users.svg)

[Nguồn PlantUML](diagrams/UC-009-list-users.puml)

## Luồng chính

1. Quản trị viên mở danh sách tài khoản và nhập điều kiện tìm/lọc.
2. Hệ thống kiểm tra quyền quản trị và điều kiện truy vấn.
3. Hệ thống tìm tài khoản theo từ khóa, trạng thái, vai trò, khoảng ngày tạo và sắp xếp/phân trang.
4. Hệ thống trả danh sách phù hợp.

## Ngoại lệ và ràng buộc

- Thiếu quyền hoặc tài khoản không còn đủ điều kiện: từ chối truy cập.
- Khoảng ngày tạo không hợp lệ hoặc phân trang/dữ liệu lọc sai: trả lỗi.
- Không có kết quả thì trả danh sách rỗng. Việc xem vai trò riêng của một tài khoản thuộc UC-012.

## Tham chiếu

- API: `GET /api/v1/admin/users`.
- Quy tắc: `ID-03` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source backend: `identity/api/controller/AdminUserManagementController.java`, `identity/application/usecase/impl/ListAdminUsersService.java`, `identity/domain/model/UserSearchCriteria.java`.
- Mốc đối chiếu: 05/12/2026, backend HEAD `8489b76`; đường Java tương đối với `src/main/java/com/team/hotelbooking/`.
