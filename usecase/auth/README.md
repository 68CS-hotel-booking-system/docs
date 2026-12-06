# Auth — Tài khoản và phân quyền

> Đặc tả ngắn gọn theo source backend nhánh `features/guest-reviews`, HEAD `8489b76`, đối chiếu ngày 05/12/2026. Tên thư mục tài liệu là `auth`; module backend tương ứng là `identity`.

## Phạm vi

Bộ tài liệu gồm 13 Use Case: đăng nhập bằng mật khẩu/Google, đăng ký, xác minh email, khôi phục/đổi mật khẩu, đăng xuất, hồ sơ cá nhân và quản trị tài khoản/vai trò. UC-010 mới có endpoint và service template, được đánh dấu riêng; không coi là chức năng đã hoạt động.

Các quyền nhân sự HOTEL_MANAGER/RECEPTIONIST theo khách sạn thuộc module hotel. Upload/thay avatar thuộc Media; hồ sơ auth chỉ đặc tả họ tên và số điện thoại được endpoint hiện tại hỗ trợ.

## Sơ đồ Use Case module Auth

![Sơ đồ UML Use Case module Auth](diagrams/auth-overview.svg)

[Mở SVG đầy đủ](diagrams/auth-overview.svg) · [Nguồn PlantUML](diagrams/auth-overview.puml)

## Danh sách Use Case

| Mã | Use Case | Tác nhân chính | Tình trạng trong source |
| --- | --- | --- | --- |
| [UC-001](UC-001-login.md) | Đăng nhập bằng email và mật khẩu | Người dùng chưa đăng nhập | Có xử lý |
| [UC-002](UC-002-reset-password.md) | Khôi phục mật khẩu | Người dùng quên mật khẩu | Có xử lý |
| [UC-003](UC-003-register.md) | Đăng ký tài khoản | Khách truy cập | Có xử lý |
| [UC-004](UC-004-verify-email.md) | Xác minh email | Người dùng chưa xác minh email | Có xử lý |
| [UC-005](UC-005-google-login.md) | Đăng nhập bằng Google | Người dùng | Có xử lý |
| [UC-006](UC-006-logout.md) | Đăng xuất | Người dùng đã đăng nhập | Có xử lý |
| [UC-007](UC-007-manage-profile.md) | Xem và cập nhật hồ sơ cá nhân | Người dùng đã đăng nhập | Có xử lý |
| [UC-008](UC-008-change-password.md) | Đổi mật khẩu | Người dùng đã đăng nhập | Có xử lý |
| [UC-009](UC-009-list-users.md) | Tra cứu danh sách tài khoản | Quản trị viên | Có xử lý |
| [UC-010](UC-010-create-user.md) | Tạo tài khoản từ trang quản trị | Quản trị viên | Template — trả HTTP 501 |
| [UC-011](UC-011-change-user-status.md) | Thay đổi trạng thái tài khoản | Quản trị viên | Có xử lý |
| [UC-012](UC-012-manage-user-roles.md) | Xem, cấp và thu hồi vai trò tài khoản | Quản trị viên | Có xử lý |
| [UC-013](UC-013-resend-verification-email.md) | Gửi lại email xác minh cho tài khoản | Quản trị viên | Có xử lý |

## Cách đọc và quy ước sơ đồ

- Mỗi file chứa một mục tiêu sử dụng, tác nhân, điều kiện trước, kết quả, sơ đồ, luồng chính, ngoại lệ và tham chiếu source/API. Mã UC-001 đến UC-013 được dùng ổn định cho bộ Auth này.
- Dùng UML Use Case: tác nhân ở ngoài ranh giới hệ thống, chức năng trong hình elip, liên kết tác nhân–Use Case là đường liền. Sơ đồ biểu diễn quyền tham gia/mục tiêu; thứ tự xử lý nằm ở phần luồng, không được suy từ vị trí hoặc đường nối.
- Chỉ thêm include/extend khi có quan hệ nghiệp vụ cần thiết. Đăng nhập được ghi là điều kiện trước cho chức năng được bảo vệ, không thêm include Đăng nhập vào mọi Use Case.
- Người dùng chưa đăng nhập là người đang truy cập công khai, có thể là chủ một tài khoản hiện có. Người dùng đã đăng nhập gồm khách hàng, Owner, Manager, Receptionist và Admin khi đáp ứng điều kiện của tài khoản; ba Use Case cá nhân áp dụng cho các vai trò này.
- Quản trị viên là tác nhân chuyên biệt của Người dùng đã đăng nhập; mũi tên tam giác rỗng hướng về tác nhân tổng quát thể hiện việc kế thừa các Use Case cá nhân. Vai trò được kiểm tra theo DB hiện tại.
- Dịch vụ email và Google Identity là tác nhân hỗ trợ bên ngoài. Gửi email được tiếp nhận/xếp hàng không đồng nghĩa email đã tới hộp thư.
- SVG nhúng trực tiếp trong Markdown và không cần dịch vụ dựng sơ đồ bên ngoài khi đọc. File .puml đi kèm là nguồn có thể sửa và xuất lại ảnh.

## Phiên đăng nhập và cấu hình mặc định

Làm mới phiên (`POST /api/v1/auth/refresh`) là xử lý hỗ trợ giữa ứng dụng và backend, không tách thành mục tiêu người dùng độc lập. Refresh xoay token, giữ nguyên family/hạn hết hiệu lực/rememberMe; phát hiện token đã thu hồi thì thu hồi family. Cookie refresh được kiểm CSRF khi sử dụng.

| Cấu hình | Mặc định trong source |
| --- | --- |
| Access token | 15 phút |
| Refresh token family | 7 ngày, không kéo dài thêm sau mỗi refresh |
| Mã xác minh email | 24 giờ |
| Cooldown gửi lại email xác minh bởi Admin | 1 phút |
| Mã đặt lại mật khẩu | 15 phút |
| Cooldown yêu cầu đặt lại mật khẩu | 1 phút |
| Mật khẩu mới | 8–128 ký tự, không chỉ gồm khoảng trắng |

Đây là mặc định từ `src/main/resources/application.yaml`; môi trường có thể ghi đè. Trường hợp xác minh email hiện cấp phiên với rememberMe=true; Google cấp phiên với rememberMe=false; đăng nhập mật khẩu theo lựa chọn người dùng.

## Nguồn và giới hạn kiểm chứng

- Quy tắc liên quan: [business rules — Identity](../../business/module-scope-and-rules-draft.md); mã quy tắc hiện là ID-xx, chưa đổi sang hệ BR-xxx trong lượt này.
- Các API, service được gọi và transaction đã được đối chiếu qua controller, use case và `identity/infrastructure/config/IdentityConfig.java`. Source Java trong từng file tương đối với `src/main/java/com/team/hotelbooking/` của backend.
- Tham khảo ký pháp và cách dựng: [PlantUML Use Case](https://plantuml.com/use-case-diagram). Sơ đồ được dựng tại máy, không gửi nội dung tài liệu lên máy chủ PlantUML.
- Đặc tả mô tả source hiện tại, chưa xác nhận từng luồng bằng việc gọi API hoặc chạy lại test backend; không chứng nhận email/Google thật hoạt động trong môi trường triển khai.

Để xuất lại SVG bằng PlantUML và Java:

```powershell
java -jar <duong-dan-plantuml.jar> -charset UTF-8 -tsvg -nometadata "diagrams/*.puml"
```
