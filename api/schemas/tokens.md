# Token / LoginResponse

Response nằm trong data khi đăng nhập/làm mới phiên. Access token là JWT; refreshToken JSON hiện null vì token được đặt trong HttpOnly cookie. expiresAt là Instant hết hạn access token; xem authentication.md để biết TTL, cookie, rotation và CSRF.

Schema OpenAPI: `LoginResponse` trong [components.yaml](components.yaml).

| Trường | Kiểu | Ghi chú |
| --- | --- | --- |
| `accessToken` | `string` |  |
| `refreshToken` | `string` |  |
| `tokenType` | `string` |  |
| `expiresAt` | `date-time` |  |
| `user` | `object` |  |
