# Gửi lại email xác minh

`POST /api/v1/admin/users/{userId}/email-verification-requests`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Điều kiện tại controller: `hasRole('ADMIN')`. Các điều kiện nghiệp vụ/phạm vi riêng được ghi ở dưới và trong Use Case liên quan.
- Quản trị viên đủ điều kiện; tài khoản đích tồn tại, PENDING, chưa xác minh và đã qua cooldown.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `userId` | path | `uuid` | Có |  |

Endpoint không nhận JSON body theo chữ ký controller.

## Yêu cầu mẫu

```http
POST /api/v1/admin/users/11111111-1111-4111-8111-111111111111/email-verification-requests HTTP/1.1
Host: localhost:8080
Authorization: Bearer <access-token>
```

Các ID/token trong ví dụ phải được thay bằng giá trị hợp lệ của môi trường đang dùng.

## Phản hồi mẫu

Ví dụ cấu trúc dữ liệu minh họa; không phải kết quả đã gọi API trên môi trường triển khai.

```http
HTTP/1.1 202 Accepted
Content-Type: application/json

{
  "message": "Đã tiếp nhận yêu cầu gửi lại email xác minh.",
  "data": {
    "accepted": true
  }
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `403`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/identity/api/controller/AdminUserManagementController.java:116` (đường dẫn tương đối từ backend).
- [UC-013 — Gửi lại email xác minh cho tài khoản](../../../usecase/auth/UC-013-resend-verification-email.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
