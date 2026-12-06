# UC-002 — Khôi phục mật khẩu

[Mục lục module Auth](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-002 |
| Mục tiêu | Đặt lại mật khẩu thông qua liên kết gửi tới email của tài khoản. |
| Tác nhân chính | Người dùng quên mật khẩu |
| Tác nhân hỗ trợ | Dịch vụ email |
| Điều kiện trước | Người dùng có thể truy cập email của tài khoản; liên kết đặt lại phải hợp lệ khi gửi mật khẩu mới. |
| Kết quả | Mật khẩu được thay bằng hash mới; mã đã dùng và các mã còn lại bị vô hiệu hóa; các phiên refresh cũ bị thu hồi, người dùng đăng nhập lại. |
| Trạng thái triển khai | Có xử lý trong source; chưa chạy lại kiểm thử ở lần viết tài liệu này |

## Sơ đồ Use Case

![Sơ đồ UML UC-002 — Khôi phục mật khẩu](diagrams/UC-002-reset-password.svg)

[Nguồn PlantUML](diagrams/UC-002-reset-password.puml)

## Luồng chính

1. Người dùng chọn Quên mật khẩu và nhập email.
2. Nếu tài khoản đủ điều kiện và qua thời gian chờ, hệ thống tạo mã có hạn dùng và xếp hàng gửi email.
3. Người dùng mở liên kết, nhập mật khẩu mới và gửi yêu cầu đặt lại.
4. Hệ thống kiểm tra mã, tài khoản và chính sách mật khẩu, sau đó đổi mật khẩu và thu hồi các phiên cũ.
5. Hệ thống thông báo thành công và yêu cầu đăng nhập lại.

## Ngoại lệ và ràng buộc

- Email không tồn tại, tài khoản bị khóa hoặc đang cooldown: bước yêu cầu email vẫn trả thông báo tiếp nhận chung, không công khai việc tài khoản có tồn tại.
- Mã sai, hết hạn, đã dùng hoặc bị thu hồi: từ chối thay mật khẩu.
- Mật khẩu mới phải dài 8–128 ký tự và không chỉ gồm khoảng trắng; reset không tự xác minh email hoặc tự đăng nhập.

## Tham chiếu

- API: `POST /api/v1/auth/forgot-password`.
- API: `POST /api/v1/auth/reset-password`.
- Quy tắc: `ID-02`, `ID-04`, `ID-06` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source backend: `identity/api/controller/AuthController.java`, `identity/application/usecase/impl/ForgotPasswordService.java`, `identity/application/usecase/impl/ResetPasswordService.java`, `identity/domain/model/PasswordResetToken.java`.
- Mốc đối chiếu: 05/12/2026, backend HEAD `8489b76`; đường Java tương đối với `src/main/java/com/team/hotelbooking/`.
