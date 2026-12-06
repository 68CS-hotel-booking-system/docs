# Đăng xuất

`POST /api/v1/auth/logout`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Cần access token hợp lệ. Quyền phạm vi dữ liệu tiếp tục được kiểm trong service của endpoint.
- Người dùng đang sử dụng một phiên; request phải đáp ứng lớp xác thực của endpoint, và kiểm tra CSRF nếu lấy refresh token từ cookie.
- SecurityConfig hiện yêu cầu Bearer access token cho logout. Nếu lấy refresh từ cookie, controller kiểm CSRF; cookie được ưu tiên hơn body.

## Body đầu vào

Content-Type: `application/json`. Body có thể bỏ trống; xem điều kiện cookie/token ở trên.

| Trường | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- |
| `refreshToken` | `string` | Không | maxLength=128 |

Schema đầy đủ và cấu trúc lồng nhau: [schemas/components.yaml](../../schemas/components.yaml).

## Yêu cầu mẫu

```http
POST /api/v1/auth/logout HTTP/1.1
Host: localhost:8080
Authorization: Bearer <access-token>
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

{
  "message": "Thành công.",
  "data": null
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/identity/api/controller/AuthController.java:164` (đường dẫn tương đối từ backend).
- [UC-006 — Đăng xuất](../../../usecase/auth/UC-006-logout.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
