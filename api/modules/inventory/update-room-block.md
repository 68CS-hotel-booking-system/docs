# Sửa lịch chặn phòng

`PATCH /api/v1/management/hotels/{hotelId}/room-blocks/{blockId}`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Điều kiện tại controller: `hasAnyRole('ADMIN', 'HOTEL_OWNER', 'HOTEL_MANAGER')`. Các điều kiện nghiệp vụ/phạm vi riêng được ghi ở dưới và trong Use Case liên quan.
- Đã đăng nhập, có một quyền URL ADMIN/HOTEL_OWNER/HOTEL_MANAGER và qua kiểm tra phạm vi hotel (Admin hoặc Owner/thành viên ACTIVE). Tạo mới còn yêu cầu hotel/loại phòng đang hoạt động.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `hotelId` | path | `uuid` | Có |  |
| `blockId` | path | `uuid` | Có |  |

## Body đầu vào

Content-Type: `application/json`. Body bắt buộc.

| Trường | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- |
| `startDate` | `date` | Có |  |
| `endDate` | `date` | Có |  |
| `reason` | `string` | Có | minLength=1; maxLength=255 |

Schema đầy đủ và cấu trúc lồng nhau: [schemas/components.yaml](../../schemas/components.yaml).

## Yêu cầu mẫu

```http
PATCH /api/v1/management/hotels/11111111-1111-4111-8111-111111111111/room-blocks/11111111-1111-4111-8111-111111111111 HTTP/1.1
Host: localhost:8080
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "startDate": "2026-12-10",
  "endDate": "2026-12-12",
  "reason": "Lý do thao tác minh họa."
}
```

Các ID/token trong ví dụ phải được thay bằng giá trị hợp lệ của môi trường đang dùng.

## Phản hồi mẫu

Ví dụ cấu trúc dữ liệu minh họa; không phải kết quả đã gọi API trên môi trường triển khai.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "message": "Cập nhật lịch chặn phòng thành công.",
  "data": {
    "id": "11111111-1111-4111-8111-111111111111",
    "hotelId": "11111111-1111-4111-8111-111111111111",
    "roomTypeId": "11111111-1111-4111-8111-111111111111",
    "roomId": "11111111-1111-4111-8111-111111111111",
    "startDate": "2026-12-10",
    "endDate": "2026-12-12",
    "reason": "Lý do thao tác minh họa.",
    "status": "ACTIVE",
    "createdByUserId": "11111111-1111-4111-8111-111111111111",
    "createdAt": "2026-12-05T10:00:00Z",
    "updatedByUserId": "11111111-1111-4111-8111-111111111111",
    "updatedAt": "2026-12-05T10:00:00Z",
    "releasedByUserId": "11111111-1111-4111-8111-111111111111",
    "releasedAt": "2026-12-05T10:00:00Z",
    "releaseReason": "Minh họa"
  }
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `403`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/inventory/api/controller/ManagementRoomBlockController.java:63` (đường dẫn tương đối từ backend).
- [UC-040 — Quản lý lịch chặn phòng](../../../usecase/inventory/UC-040-manage-room-blocks.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
