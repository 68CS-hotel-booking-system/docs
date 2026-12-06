# Cập nhật avatar

`PUT /api/v1/users/me/avatar`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Cần access token hợp lệ. Quyền phạm vi dữ liệu tiếp tục được kiểm trong service của endpoint.
- Đã đăng nhập bằng tài khoản hợp lệ; R2 được bật; có tệp ảnh đáp ứng kiểm tra nội dung và giới hạn upload.
- Controller chỉ được đăng ký khi `storage.r2.enabled=true`; public gallery có cấu hình riêng.

## Body đầu vào

Content-Type: `multipart/form-data`. Body bắt buộc.

| Trường | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- |
| `file` | `binary` | Có |  |

Schema đầy đủ và cấu trúc lồng nhau: [schemas/components.yaml](../../schemas/components.yaml).

## Yêu cầu mẫu

```http
PUT /api/v1/users/me/avatar HTTP/1.1
Host: localhost:8080
Authorization: Bearer <access-token>
Content-Type: multipart/form-data; boundary=example-boundary

--example-boundary
Content-Disposition: form-data; name="file"; filename="sample-image.jpg"
Content-Type: image/jpeg

<binary image bytes>
--example-boundary--
```

Các ID/token trong ví dụ phải được thay bằng giá trị hợp lệ của môi trường đang dùng.

## Phản hồi mẫu

Ví dụ cấu trúc dữ liệu minh họa; không phải kết quả đã gọi API trên môi trường triển khai.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "message": "Đã cập nhật ảnh đại diện.",
  "data": {
    "mediaId": "11111111-1111-4111-8111-111111111111"
  }
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/media/api/controller/MediaController.java:86` (đường dẫn tương đối từ backend).
- [UC-050 — Cập nhật ảnh đại diện](../../../usecase/media/UC-050-update-user-avatar.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
