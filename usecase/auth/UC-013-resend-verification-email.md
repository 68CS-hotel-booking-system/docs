# UC-013 — Gửi lại email xác minh cho tài khoản

[Mục lục module Auth](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-013 |
| Mục tiêu | Hỗ trợ tài khoản chờ xác minh nhận một liên kết xác minh mới. |
| Tác nhân chính | Quản trị viên |
| Tác nhân hỗ trợ | Dịch vụ email |
| Điều kiện trước | Quản trị viên đủ điều kiện; tài khoản đích tồn tại, PENDING, chưa xác minh và đã qua cooldown. |
| Kết quả | Mã xác minh chưa dùng trước đó bị thu hồi; tạo mã mới và xếp hàng gửi email. Tài khoản vẫn chờ xác minh. |
| Trạng thái triển khai | Có xử lý trong source; chưa chạy lại kiểm thử ở lần viết tài liệu này |

## Sơ đồ Use Case

![Sơ đồ UML UC-013 — Gửi lại email xác minh cho tài khoản](diagrams/UC-013-resend-verification-email.svg)

[Nguồn PlantUML](diagrams/UC-013-resend-verification-email.puml)

## Luồng chính

1. Quản trị viên chọn tài khoản chờ xác minh và yêu cầu gửi lại email.
2. Hệ thống kiểm quyền, trạng thái tài khoản và thời gian chờ.
3. Hệ thống thu hồi mã chưa dùng, tạo mã mới có hạn và xếp hàng gửi email.
4. Hệ thống trả HTTP 202 xác nhận đã tiếp nhận yêu cầu.

## Ngoại lệ và ràng buộc

- Tài khoản đã xác minh, INACTIVE/BANNED hoặc không ở trạng thái cho phép: từ chối.
- Gửi lại quá sớm: RATE_LIMIT_EXCEEDED; mặc định cooldown 1 phút.
- Đây là endpoint dành cho Admin trong source hiện tại; không mô tả thành chức năng tự gửi lại công khai của khách. HTTP 202 không chứng minh email đã tới hộp thư.

## Tham chiếu

- API: `POST /api/v1/admin/users/{userId}/email-verification-requests`.
- Quy tắc: `ID-04` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source backend: `identity/api/controller/AdminUserManagementController.java`, `identity/application/usecase/impl/ResendUserVerificationEmailService.java`, `identity/infrastructure/config/IdentityConfig.java`.
- Mốc đối chiếu: 05/12/2026, backend HEAD `8489b76`; đường Java tương đối với `src/main/java/com/team/hotelbooking/`.
