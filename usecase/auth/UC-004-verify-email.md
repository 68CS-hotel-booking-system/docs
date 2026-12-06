# UC-004 — Xác minh email

[Mục lục module Auth](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-004 |
| Mục tiêu | Xác nhận quyền sở hữu email và kích hoạt tài khoản. |
| Tác nhân chính | Người dùng chưa xác minh email |
| Điều kiện trước | Tài khoản ở trạng thái cho phép xác minh; có mã xác minh chưa dùng, chưa thu hồi và còn hạn. |
| Kết quả | Tài khoản ACTIVE, lưu email_verified_at và đánh dấu mã đã dùng. Luồng hiện tại đồng thời cấp phiên đăng nhập với rememberMe=true. |
| Trạng thái triển khai | Có xử lý trong source; chưa chạy lại kiểm thử ở lần viết tài liệu này |

## Sơ đồ Use Case

![Sơ đồ UML UC-004 — Xác minh email](diagrams/UC-004-verify-email.svg)

[Nguồn PlantUML](diagrams/UC-004-verify-email.puml)

## Luồng chính

1. Người dùng mở liên kết xác minh trong email.
2. Ứng dụng gửi mã tới hệ thống; hệ thống kiểm tra mã và tài khoản.
3. Hệ thống kích hoạt tài khoản và ghi nhận mã đã dùng.
4. Hệ thống cấp phiên đăng nhập, thiết lập cookie và trả thông tin tài khoản.

## Ngoại lệ và ràng buộc

- Mã sai, hết hạn, đã dùng hoặc thu hồi: không kích hoạt và không cấp phiên.
- Trạng thái tài khoản không cho phép xác minh: trả lỗi, không đổi trạng thái tùy ý.
- Xác minh chỉ cần thực hiện hợp lệ một lần; không yêu cầu xác minh lại mỗi lần đặt phòng.

## Tham chiếu

- API: `POST /api/v1/auth/email-verifications`.
- Quy tắc: `ID-03`, `ID-04` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source backend: `identity/api/controller/AuthController.java`, `identity/application/usecase/impl/VerifyEmailService.java`, `identity/domain/model/VerificationToken.java`, `identity/domain/model/User.java`.
- Mốc đối chiếu: 05/12/2026, backend HEAD `8489b76`; đường Java tương đối với `src/main/java/com/team/hotelbooking/`.
