# UC-001 — Đăng nhập bằng email và mật khẩu

[Mục lục module Auth](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-001 |
| Mục tiêu | Truy cập hệ thống bằng tài khoản đã đăng ký và đã xác minh email. |
| Tác nhân chính | Người dùng chưa đăng nhập |
| Điều kiện trước | Có tài khoản chưa bị xóa, trạng thái ACTIVE và email đã xác minh; người dùng biết mật khẩu. |
| Kết quả | Tạo phiên đăng nhập, trả thông tin người dùng và access token; thiết lập cookie refresh phù hợp lựa chọn ghi nhớ. |
| Trạng thái triển khai | Có xử lý trong source; chưa chạy lại kiểm thử ở lần viết tài liệu này |

## Sơ đồ Use Case

![Sơ đồ UML UC-001 — Đăng nhập bằng email và mật khẩu](diagrams/UC-001-login.svg)

[Nguồn PlantUML](diagrams/UC-001-login.puml)

## Luồng chính

1. Người dùng nhập email, mật khẩu và chọn ghi nhớ đăng nhập nếu cần.
2. Hệ thống chuẩn hóa email, kiểm tra mật khẩu và tình trạng tài khoản hiện tại.
3. Hệ thống tạo phiên đăng nhập và cấp thông tin xác thực.
4. Người dùng truy cập các chức năng theo vai trò và phạm vi được cấp.

## Ngoại lệ và ràng buộc

- Sai email/mật khẩu: trả INVALID_CREDENTIALS; không tạo phiên.
- Tài khoản INACTIVE/BANNED bị từ chối; tài khoản PENDING hoặc chưa xác minh email nhận EMAIL_NOT_VERIFIED.
- rememberMe điều khiển cookie phiên hoặc cookie có Max-Age; không tự kéo dài thời hạn refresh token trong DB.

## Tham chiếu

- API: `POST /api/v1/auth/login`.
- Quy tắc: `ID-01`, `ID-03`, `ID-05`, `ID-07` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source backend: `identity/api/controller/AuthController.java`, `identity/application/usecase/impl/LoginService.java`, `identity/application/usecase/impl/LoginSessionIssuer.java`, `identity/api/AuthCookieManager.java`.
- Mốc đối chiếu: 05/12/2026, backend HEAD `8489b76`; đường Java tương đối với `src/main/java/com/team/hotelbooking/`.
