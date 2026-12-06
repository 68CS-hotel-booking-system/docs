# Danh sách người dùng

`GET /api/v1/admin/users`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Điều kiện tại controller: `hasRole('ADMIN')`. Các điều kiện nghiệp vụ/phạm vi riêng được ghi ở dưới và trong Use Case liên quan.
- Đăng nhập bằng tài khoản ACTIVE, đã xác minh email và đang có ADMIN trong DB.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `search` | query | `string` | Không | maxLength=255 |
| `status` | query | `string` | Không | pattern=active\|inactive\|pending\|banned |
| `role` | query | `string` | Không | maxLength=50 |
| `createdFrom` | query | `date-time` | Không |  |
| `createdTo` | query | `date-time` | Không |  |
| `sort` | query | `string` | Không | pattern=(createdAt\|fullName\|email),(asc\|desc) |
| `page` | query | `int32` | Không |  |
| `size` | query | `int32` | Không |  |

## Yêu cầu mẫu

```http
GET /api/v1/admin/users?page=0&size=20 HTTP/1.1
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
  "message": "Lấy danh sách người dùng thành công.",
  "data": {
    "content": [
      {
        "id": "11111111-1111-4111-8111-111111111111",
        "fullName": "Nguyễn Văn An",
        "email": "customer@example.com",
        "phone": "+84901234567",
        "roles": [
          "CUSTOMER"
        ],
        "status": "active",
        "emailVerified": true,
        "createdAt": "2026-12-05T10:00:00Z",
        "updatedAt": "2026-12-05T10:00:00Z",
        "version": 0
      }
    ],
    "page": 0,
    "size": 20,
    "totalElements": 1,
    "totalPages": 1,
    "first": true,
    "last": true
  }
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `403`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/identity/api/controller/AdminUserManagementController.java:51` (đường dẫn tương đối từ backend).
- [UC-009 — Tra cứu danh sách tài khoản](../../../usecase/auth/UC-009-list-users.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
