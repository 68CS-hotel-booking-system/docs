# User

Mẫu người dùng hiện tại của GET users/me; không dùng entity User chứa dữ liệu nhạy cảm làm response. status viết thường; roles là vai trò hiện tại của tài khoản. AdminUserResponse bổ sung createdAt/updatedAt; user trong LoginResponse không có roles.

Schema OpenAPI: `CurrentUserResponse` trong [components.yaml](components.yaml).

| Trường | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | `uuid` |  |
| `email` | `string` |  |
| `fullName` | `string` |  |
| `phone` | `string` |  |
| `status` | `string` |  |
| `emailVerified` | `boolean` |  |
| `roles` | `array` |  |
| `version` | `int64` |  |


```json
{
  "id": "11111111-1111-4111-8111-111111111111",
  "email": "customer@example.com",
  "fullName": "Nguyễn Văn An",
  "phone": "+84901234567",
  "status": "active",
  "emailVerified": true,
  "roles": ["CUSTOMER"],
  "version": 0
}
```

Không trả passwordHash, refresh token hash hoặc các secret xác thực trong model này.
