# Đăng ký

`POST /api/v1/auth/register`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Email và số điện thoại hợp lệ, chưa thuộc tài khoản khác; thông tin và mật khẩu đáp ứng kiểm tra đầu vào.
- URL được SecurityConfig cho phép gọi không có Bearer; service vẫn kiểm điều kiện dữ liệu/quyền riêng nếu có.

## Body đầu vào

Content-Type: `application/json`. Body bắt buộc.

| Trường | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- |
| `email` | `email` | Có | minLength=1; maxLength=255 |
| `password` | `string` | Có | minLength=1 |
| `fullName` | `string` | Có | minLength=1; maxLength=100 |
| `phone` | `string` | Có | minLength=1; maxLength=30; Số điện thoại hợp lệ; nên gửi dạng quốc tế, ví dụ +84901234567. |

Schema đầy đủ và cấu trúc lồng nhau: [schemas/components.yaml](../../schemas/components.yaml).

## Yêu cầu mẫu

```http
POST /api/v1/auth/register HTTP/1.1
Host: localhost:8080
Content-Type: application/json

{
  "email": "customer@example.com",
  "password": "DemoPass123",
  "fullName": "Nguyễn Văn An",
  "phone": "+84901234567"
}
```

Các ID/token trong ví dụ phải được thay bằng giá trị hợp lệ của môi trường đang dùng.

## Phản hồi mẫu

Ví dụ cấu trúc dữ liệu minh họa; không phải kết quả đã gọi API trên môi trường triển khai.

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "message": "Đăng ký thành công.",
  "data": {
    "id": "11111111-1111-4111-8111-111111111111",
    "email": "customer@example.com",
    "fullName": "Nguyễn Văn An",
    "phone": "+84901234567",
    "status": "pending",
    "emailVerified": false,
    "version": 0
  }
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `409`, `429`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/identity/api/controller/AuthController.java:57` (đường dẫn tương đối từ backend).
- [UC-003 — Đăng ký tài khoản](../../../usecase/auth/UC-003-register.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
