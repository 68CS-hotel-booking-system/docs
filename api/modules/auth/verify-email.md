# Xác minh email

`POST /api/v1/auth/email-verifications`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Tài khoản ở trạng thái cho phép xác minh; có mã xác minh chưa dùng, chưa thu hồi và còn hạn.
- URL được SecurityConfig cho phép gọi không có Bearer; service vẫn kiểm điều kiện dữ liệu/quyền riêng nếu có.

## Body đầu vào

Content-Type: `application/json`. Body bắt buộc.

| Trường | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- |
| `token` | `string` | Có | minLength=1 |

Schema đầy đủ và cấu trúc lồng nhau: [schemas/components.yaml](../../schemas/components.yaml).

## Yêu cầu mẫu

```http
POST /api/v1/auth/email-verifications HTTP/1.1
Host: localhost:8080
Content-Type: application/json

{
  "token": "sample-one-time-token"
}
```

Các ID/token trong ví dụ phải được thay bằng giá trị hợp lệ của môi trường đang dùng.

## Phản hồi mẫu

Ví dụ cấu trúc dữ liệu minh họa; không phải kết quả đã gọi API trên môi trường triển khai.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "message": "Xác minh email bằng token thành công.",
  "data": {
    "accepted": true,
    "accessToken": "eyJhbGciOiJIUzI1NiJ9.sample.signature",
    "tokenType": "Bearer",
    "expiresAt": "2026-12-31T10:00:00Z",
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

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `409`, `422`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/identity/api/controller/AuthController.java:72` (đường dẫn tương đối từ backend).
- [UC-004 — Xác minh email](../../../usecase/auth/UC-004-verify-email.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
