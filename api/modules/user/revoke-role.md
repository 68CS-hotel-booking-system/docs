# Thu hồi vai trò

`DELETE /api/v1/admin/users/{userId}/roles/{roleId}`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Điều kiện tại controller: `hasRole('ADMIN')`. Các điều kiện nghiệp vụ/phạm vi riêng được ghi ở dưới và trong Use Case liên quan.
- Quản trị viên đủ điều kiện; tài khoản/vai trò đích tồn tại; cấp vai trò yêu cầu tài khoản đích đủ điều kiện đăng nhập và vai trò đang hoạt động.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `userId` | path | `uuid` | Có |  |
| `roleId` | path | `int32` | Có | minimum=1 |

Endpoint không nhận JSON body theo chữ ký controller.

## Yêu cầu mẫu

```http
DELETE /api/v1/admin/users/11111111-1111-4111-8111-111111111111/roles/1 HTTP/1.1
Host: localhost:8080
Authorization: Bearer <access-token>
```

Các ID/token trong ví dụ phải được thay bằng giá trị hợp lệ của môi trường đang dùng.

## Phản hồi mẫu

Ví dụ cấu trúc dữ liệu minh họa; không phải kết quả đã gọi API trên môi trường triển khai.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "message": "Thu hồi quyền thành công.",
  "data": {
    "userId": "11111111-1111-4111-8111-111111111111",
    "roles": [
      "CUSTOMER"
    ]
  }
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `403`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/identity/api/controller/AdminUserRoleController.java:67` (đường dẫn tương đối từ backend).
- [UC-012 — Xem, cấp và thu hồi vai trò tài khoản](../../../usecase/auth/UC-012-manage-user-roles.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
