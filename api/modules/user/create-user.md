# Tạo người dùng (chưa triển khai)

`POST /api/v1/admin/users`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- **Chưa triển khai nghiệp vụ:** CreateAdminUserService hiện luôn ném NOT_IMPLEMENTED (501). Response 201 khai báo ở controller chưa phải hành vi thành công có thể sử dụng.
- Điều kiện tại controller: `hasRole('ADMIN')`. Các điều kiện nghiệp vụ/phạm vi riêng được ghi ở dưới và trong Use Case liên quan.
- Endpoint yêu cầu ADMIN; request phải qua kiểm tra dữ liệu của controller.

## Body đầu vào

Content-Type: `application/json`. Body bắt buộc.

| Trường | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- |
| `fullName` | `string` | Có | minLength=1; maxLength=100 |
| `email` | `email` | Có | minLength=1; maxLength=255 |
| `phone` | `string` | Có | minLength=1; maxLength=30; Số điện thoại hợp lệ; nên gửi dạng quốc tế, ví dụ +84901234567. |
| `roles` | `string[]` | Có | minItems=1; maxItems=50 |

Schema đầy đủ và cấu trúc lồng nhau: [schemas/components.yaml](../../schemas/components.yaml).

## Yêu cầu mẫu

```http
POST /api/v1/admin/users HTTP/1.1
Host: localhost:8080
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "fullName": "Nguyễn Văn An",
  "email": "customer@example.com",
  "phone": "+84901234567",
  "roles": [
    "CUSTOMER"
  ]
}
```

Các ID/token trong ví dụ phải được thay bằng giá trị hợp lệ của môi trường đang dùng.

## Phản hồi mẫu

Ví dụ cấu trúc dữ liệu minh họa; không phải kết quả đã gọi API trên môi trường triển khai.

```http
HTTP/1.1 501 Not Implemented
Content-Type: application/problem+json

{
  "type": "about:blank",
  "title": "Not Implemented",
  "status": 501,
  "detail": "Chức năng đang ở dạng template, chưa được triển khai.",
  "instance": "/api/v1/admin/users",
  "code": "NOT_IMPLEMENTED",
  "traceId": "0123456789abcdef0123456789abcdef",
  "errors": []
}
```

Endpoint hiện chỉ có phản hồi nghiệp vụ 501; không cung cấp mẫu 201 như một chức năng đã hoàn tất.

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `403`, `500`, `501`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/identity/api/controller/AdminUserManagementController.java:74` (đường dẫn tương đối từ backend).
- [UC-010 — Tạo tài khoản từ trang quản trị](../../../usecase/auth/UC-010-create-user.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
