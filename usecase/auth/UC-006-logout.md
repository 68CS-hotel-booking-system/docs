# UC-006 — Đăng xuất

[Mục lục module Auth](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-006 |
| Mục tiêu | Kết thúc phiên đang sử dụng trên thiết bị hiện tại. |
| Tác nhân chính | Người dùng đã đăng nhập |
| Điều kiện trước | Người dùng đang sử dụng một phiên; request phải đáp ứng lớp xác thực của endpoint, và kiểm tra CSRF nếu lấy refresh token từ cookie. |
| Kết quả | Refresh token family của phiên được thu hồi khi xác định được; cookie xác thực bị xóa và ứng dụng kết thúc trạng thái đăng nhập hiện tại. |
| Trạng thái triển khai | Có xử lý trong source; chưa chạy lại kiểm thử ở lần viết tài liệu này |

## Sơ đồ Use Case

![Sơ đồ UML UC-006 — Đăng xuất](diagrams/UC-006-logout.svg)

[Nguồn PlantUML](diagrams/UC-006-logout.puml)

## Luồng chính

1. Người dùng chọn Đăng xuất.
2. Ứng dụng gửi yêu cầu; hệ thống lấy refresh token và kiểm tra CSRF nếu dùng cookie.
3. Hệ thống thu hồi family của phiên khi token xác định được người dùng hợp lệ.
4. Hệ thống xóa cookie; ứng dụng bỏ access token đang giữ và hiển thị trạng thái chưa đăng nhập.

## Ngoại lệ và ràng buộc

- Không xác định được refresh token: phần xử lý token có thể không làm gì; controller vẫn xóa cookie sau khi đi vào nhánh xử lý đăng xuất.
- Kiểm tra CSRF thất bại hoặc thiếu xác thực ở lớp bảo vệ endpoint: yêu cầu bị từ chối.
- Đăng xuất không phải thu hồi mọi phiên trên các thiết bị khác; access token đã cấp không được hứa vô hiệu ngay chỉ bằng việc thu hồi refresh family.

## Tham chiếu

- API: `POST /api/v1/auth/logout`.
- Quy tắc: `ID-05`, `ID-06`, `ID-07` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source backend: `identity/api/controller/AuthController.java`, `identity/application/usecase/impl/LogoutService.java`, `identity/api/AuthCookieManager.java`, `shared/security/SecurityConfig.java`.
- Mốc đối chiếu: 05/12/2026, backend HEAD `8489b76`; đường Java tương đối với `src/main/java/com/team/hotelbooking/`.
