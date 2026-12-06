# Cập nhật hồ sơ cá nhân

`PUT /api/v1/users/me`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Cần access token hợp lệ. Quyền phạm vi dữ liệu tiếp tục được kiểm trong service của endpoint.
- Có phiên xác thực hợp lệ; tài khoản được phép truy cập; khi cập nhật có expectedVersion hiện tại.

## Body đầu vào

Content-Type: `application/json`. Body bắt buộc.

| Trường | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- |
| `fullName` | `string` | Có | minLength=1; maxLength=100 |
| `phone` | `string` | Có | minLength=1; maxLength=30; Số điện thoại hợp lệ; nên gửi dạng quốc tế, ví dụ +84901234567. |
| `expectedVersion` | `int64` | Có |  |

Schema đầy đủ và cấu trúc lồng nhau: [schemas/components.yaml](../../schemas/components.yaml).

## Yêu cầu mẫu

```http
PUT /api/v1/users/me HTTP/1.1
Host: localhost:8080
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "fullName": "Nguyễn Văn An",
  "phone": "+84901234567",
  "expectedVersion": 0
}
```

Các ID/token trong ví dụ phải được thay bằng giá trị hợp lệ của môi trường đang dùng.

## Phản hồi mẫu

Ví dụ cấu trúc dữ liệu minh họa; không phải kết quả đã gọi API trên môi trường triển khai.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "message": "Cập nhật hồ sơ thành công.",
  "data": {
    "id": "11111111-1111-4111-8111-111111111111",
    "email": "customer@example.com",
    "fullName": "Nguyễn Văn An",
    "phone": "+84901234567",
    "status": "active",
    "emailVerified": true,
    "roles": [
      "CUSTOMER"
    ],
    "version": 0
  }
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/identity/api/controller/UserController.java:37` (đường dẫn tương đối từ backend).
- [UC-007 — Xem và cập nhật hồ sơ cá nhân](../../../usecase/auth/UC-007-manage-profile.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
