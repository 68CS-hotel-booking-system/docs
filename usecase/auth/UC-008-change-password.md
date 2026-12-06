# UC-008 — Đổi mật khẩu

[Mục lục module Auth](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-008 |
| Mục tiêu | Thay mật khẩu khi người dùng biết mật khẩu hiện tại. |
| Tác nhân chính | Người dùng đã đăng nhập |
| Điều kiện trước | Có phiên xác thực hợp lệ; biết mật khẩu hiện tại; tài khoản không bị khóa. |
| Kết quả | Lưu hash mật khẩu mới, tăng phiên bản xác thực, thu hồi các refresh token và mã reset chưa dùng; yêu cầu đăng nhập lại. |
| Trạng thái triển khai | Có xử lý trong source; chưa chạy lại kiểm thử ở lần viết tài liệu này |

## Sơ đồ Use Case

![Sơ đồ UML UC-008 — Đổi mật khẩu](diagrams/UC-008-change-password.svg)

[Nguồn PlantUML](diagrams/UC-008-change-password.puml)

## Luồng chính

1. Người dùng nhập mật khẩu hiện tại và mật khẩu mới.
2. Hệ thống kiểm tra mật khẩu mới, tài khoản và mật khẩu hiện tại.
3. Hệ thống lưu mật khẩu mới và vô hiệu hóa các phiên/mã reset liên quan.
4. Hệ thống thông báo thành công; người dùng đăng nhập lại.

## Ngoại lệ và ràng buộc

- Mật khẩu hiện tại sai: CURRENT_PASSWORD_INCORRECT; không thay mật khẩu.
- Mật khẩu mới không đạt 8–128 ký tự hoặc chỉ có khoảng trắng: từ chối.
- Luồng hiện tại chưa kiểm điều kiện mật khẩu mới phải khác mật khẩu cũ; không ghi điều kiện đó thành hành vi đã triển khai. Tài khoản Google muốn đặt mật khẩu có thể dùng UC-002.

## Tham chiếu

- API: `POST /api/v1/users/me/password`.
- Quy tắc: `ID-02`, `ID-06` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source backend: `identity/api/controller/UserController.java`, `identity/application/usecase/impl/ChangePasswordService.java`, `identity/domain/model/User.java`, `identity/domain/service/PasswordPolicy.java`.
- Mốc đối chiếu: 05/12/2026, backend HEAD `8489b76`; đường Java tương đối với `src/main/java/com/team/hotelbooking/`.
