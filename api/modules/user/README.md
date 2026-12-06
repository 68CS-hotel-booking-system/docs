# API module user

[Tổng quan API](../../README.md) · [OpenAPI module](openapi.yaml)

| Method | Endpoint | Tài liệu |
| --- | --- | --- |
| GET | `/api/v1/admin/roles` | [Danh sách vai trò](list-roles.md) |
| GET | `/api/v1/admin/users` | [Danh sách người dùng](list-users.md) |
| POST | `/api/v1/admin/users` | [Tạo người dùng (chưa triển khai)](create-user.md) |
| PUT | `/api/v1/admin/users/{userId}/status` | [Cập nhật trạng thái người dùng](update-status.md) |
| POST | `/api/v1/admin/users/{userId}/email-verification-requests` | [Gửi lại email xác minh](resend-verification-email.md) |
| GET | `/api/v1/admin/users/{userId}/roles` | [Vai trò của người dùng](get-user-roles.md) |
| PUT | `/api/v1/admin/users/{userId}/roles/{roleId}` | [Cấp vai trò](grant-role.md) |
| DELETE | `/api/v1/admin/users/{userId}/roles/{roleId}` | [Thu hồi vai trò](revoke-role.md) |
| PUT | `/api/v1/users/me` | [Cập nhật hồ sơ cá nhân](update-profile.md) |
| GET | `/api/v1/users/me` | [Hồ sơ người dùng hiện tại](get-current-user.md) |
| POST | `/api/v1/users/me/password` | [Đổi mật khẩu](change-password.md) |
