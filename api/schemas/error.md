# Error / ProblemDetail

Lỗi MVC/security dùng application/problem+json, độc lập envelope thành công. type thường about:blank; instance là request path. errors là danh sách field/message, có thể rỗng; traceId dùng đối chiếu log. Lỗi hotel readiness có thể trả thêm trường cụ thể theo handler; OpenAPI không cấm extension.

Schema OpenAPI: `Error` trong [components.yaml](components.yaml).

| Trường | Kiểu | Ghi chú |
| --- | --- | --- |
| `type` | `uri` |  |
| `title` | `string` |  |
| `status` | `integer` |  |
| `detail` | `string` |  |
| `instance` | `string` |  |
| `code` | `string` |  |
| `traceId` | `string` |  |
| `errors` | `array` |  |


```json
{
  "type": "about:blank",
  "title": "Bad Request",
  "status": 400,
  "detail": "Dữ liệu đầu vào không hợp lệ.",
  "instance": "/api/v1/auth/login",
  "code": "VALIDATION_FAILED",
  "traceId": "0123456789abcdef0123456789abcdef",
  "errors": [
    { "field": "email", "message": "Email không hợp lệ." }
  ]
}
```

Danh mục [error-codes.md](../error-codes.md) chia theo module vì cùng chuỗi code có thể có ngữ cảnh khác nhau. Không parse detail/message để xác định nhánh xử lý. Callback IPN VNPay dùng RspCode/Message riêng.
