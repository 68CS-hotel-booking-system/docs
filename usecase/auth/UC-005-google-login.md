# UC-005 — Đăng nhập bằng Google

[Mục lục module Auth](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-005 |
| Mục tiêu | Truy cập StayHub bằng danh tính Google đã được xác thực. |
| Tác nhân chính | Người dùng |
| Tác nhân hỗ trợ | Google Identity |
| Điều kiện trước | Tích hợp Google được cấu hình; người dùng có tài khoản Google và thực hiện bước cấp credential hợp lệ. |
| Kết quả | Tạo phiên đăng nhập cho tài khoản đã liên kết; hoặc tạo tài khoản CUSTOMER đã xác minh và liên kết Google subject ở lần đầu đủ điều kiện. |
| Trạng thái triển khai | Có xử lý trong source; chưa chạy lại kiểm thử ở lần viết tài liệu này |

## Sơ đồ Use Case

![Sơ đồ UML UC-005 — Đăng nhập bằng Google](diagrams/UC-005-google-login.svg)

[Nguồn PlantUML](diagrams/UC-005-google-login.puml)

## Luồng chính

1. Người dùng chọn đăng nhập Google; ứng dụng lấy cấu hình và nonce từ hệ thống.
2. Người dùng chọn tài khoản Google và ứng dụng gửi credential kèm số điện thoại khi cần.
3. Hệ thống xác thực credential/nonce và tìm liên kết Google subject.
4. Nếu đã liên kết, hệ thống kiểm tra tài khoản rồi cấp phiên; nếu chưa có liên kết, kiểm tra dữ liệu và tạo tài khoản mới đủ điều kiện.
5. Hệ thống trả thông tin đăng nhập và thiết lập cookie; luồng Google hiện dùng rememberMe=false.

## Ngoại lệ và ràng buộc

- Google chưa cấu hình hoặc credential/nonce không hợp lệ: từ chối đăng nhập.
- Lần đầu cần email Google có thể xác thực chủ quyền và số điện thoại hợp lệ, chưa trùng; thiếu số điện thoại trả GOOGLE_PHONE_REQUIRED.
- Email trùng tài khoản StayHub chưa liên kết: không tự ghép; hướng dẫn đăng nhập mật khẩu hoặc khôi phục mật khẩu. Tài khoản liên kết bị khóa cũng bị từ chối.

## Tham chiếu

- API: `GET /api/v1/auth/google`.
- API: `POST /api/v1/auth/google`.
- Quy tắc: `ID-03`, `ID-09` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source backend: `identity/api/controller/GoogleAuthController.java`, `identity/application/usecase/impl/GoogleAccountService.java`, `identity/infrastructure/integration/GoogleIdTokens.java`.
- Mốc đối chiếu: 05/12/2026, backend HEAD `8489b76`; đường Java tương đối với `src/main/java/com/team/hotelbooking/`.
