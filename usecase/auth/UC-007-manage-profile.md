# UC-007 — Xem và cập nhật hồ sơ cá nhân

[Mục lục module Auth](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-007 |
| Mục tiêu | Xem thông tin tài khoản và cập nhật họ tên, số điện thoại của chính mình. |
| Tác nhân chính | Người dùng đã đăng nhập |
| Điều kiện trước | Có phiên xác thực hợp lệ; tài khoản được phép truy cập; khi cập nhật có expectedVersion hiện tại. |
| Kết quả | Trả hồ sơ hiện tại hoặc lưu họ tên/số điện thoại hợp lệ với phiên bản mới. Không đổi email, vai trò hoặc snapshot booking. |
| Trạng thái triển khai | Có xử lý trong source; chưa chạy lại kiểm thử ở lần viết tài liệu này |

## Sơ đồ Use Case

![Sơ đồ UML UC-007 — Xem và cập nhật hồ sơ cá nhân](diagrams/UC-007-manage-profile.svg)

[Nguồn PlantUML](diagrams/UC-007-manage-profile.puml)

## Luồng chính

1. Người dùng mở Hồ sơ cá nhân; hệ thống lấy tài khoản từ danh tính đăng nhập.
2. Hệ thống trả thông tin hồ sơ và version hiện tại.
3. Khi cần sửa, người dùng gửi họ tên, số điện thoại và expectedVersion.
4. Hệ thống kiểm tra phiên bản, dữ liệu và trùng số điện thoại rồi lưu/trả hồ sơ mới.

## Ngoại lệ và ràng buộc

- Phiên bản đã cũ: trả STALE_USER_VERSION; tải lại hồ sơ trước khi gửi.
- Số điện thoại trùng hoặc dữ liệu sai: không cập nhật.
- Nếu thông tin không đổi, trả hồ sơ hiện tại. Avatar thuộc luồng Media; cập nhật email/vai trò không nằm trong request hồ sơ này.

## Tham chiếu

- API: `GET /api/v1/users/me`.
- API: `PUT /api/v1/users/me`.
- Quy tắc: `ID-01`, `ID-03`, `ID-08` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source backend: `identity/api/controller/UserController.java`, `identity/application/usecase/impl/GetCurrentUserService.java`, `identity/application/usecase/impl/UpdateProfileService.java`, `identity/api/dto/request/UpdateProfileRequest.java`.
- Mốc đối chiếu: 05/12/2026, backend HEAD `8489b76`; đường Java tương đối với `src/main/java/com/team/hotelbooking/`.
