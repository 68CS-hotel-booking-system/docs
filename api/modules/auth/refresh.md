# Làm mới phiên

`POST /api/v1/auth/refresh`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Ưu tiên cookie refresh_token; nếu dùng cookie cần kiểm CSRF. Body refreshToken là nhánh dự phòng; login hiện trả refreshToken=null trong JSON.
- URL được SecurityConfig cho phép gọi không có Bearer; service vẫn kiểm điều kiện dữ liệu/quyền riêng nếu có.

## Body đầu vào

Content-Type: `application/json`. Body có thể bỏ trống; xem điều kiện cookie/token ở trên.

| Trường | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- |
| `refreshToken` | `string` | Không | maxLength=128 |

Schema đầy đủ và cấu trúc lồng nhau: [schemas/components.yaml](../../schemas/components.yaml).

## Yêu cầu mẫu

```http
POST /api/v1/auth/refresh HTTP/1.1
Host: localhost:8080
Cookie: refresh_token=<opaque-token>; XSRF-TOKEN=<csrf-token>
X-XSRF-TOKEN: <csrf-token>
Content-Type: application/json

{
  "refreshToken": "sample-opaque-refresh-token"
}
```

Các ID/token trong ví dụ phải được thay bằng giá trị hợp lệ của môi trường đang dùng.

## Phản hồi mẫu

Ví dụ cấu trúc dữ liệu minh họa; không phải kết quả đã gọi API trên môi trường triển khai.

```http
HTTP/1.1 200 OK
Content-Type: application/json
Set-Cookie: refresh_token=<opaque-token>; Path=/api/v1/auth; HttpOnly; SameSite=Lax
Set-Cookie: XSRF-TOKEN=<csrf-token>; Path=/; SameSite=Lax

{
  "message": "Làm mới phiên đăng nhập thành công.",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiJ9.sample.signature",
    "refreshToken": null,
    "tokenType": "Bearer",
    "expiresAt": "2026-12-05T10:15:00Z",
    "user": {
      "id": "11111111-1111-4111-8111-111111111111",
      "email": "customer@example.com",
      "fullName": "Nguyễn Văn An",
      "phone": "+84901234567",
      "status": "active",
      "emailVerified": true,
      "version": 0
    }
  }
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/identity/api/controller/AuthController.java:122` (đường dẫn tương đối từ backend).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
