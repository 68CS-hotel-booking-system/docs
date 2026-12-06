# Cập nhật thông tin hoặc ngừng bán loại phòng

`PATCH /api/v1/management/hotels/{hotelId}/room-types/{roomTypeId}`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Điều kiện tại controller: `isAuthenticated()`. Các điều kiện nghiệp vụ/phạm vi riêng được ghi ở dưới và trong Use Case liên quan.
- Owner/Manager đúng hotel, không có ADMIN; không có hồ sơ PENDING. Riêng tạo mới còn yêu cầu vai trò toàn hệ thống HOTEL_OWNER.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `hotelId` | path | `uuid` | Có |  |
| `roomTypeId` | path | `uuid` | Có |  |

## Body đầu vào

Content-Type: `application/json`. Body bắt buộc.

| Trường | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- |
| `name` | `string` | Không | minLength=1; maxLength=100; Tên loại phòng mới |
| `description` | `string` | Không | Mô tả chi tiết loại phòng |
| `maxAdults` | `int32` | Không | minimum=1; Số lượng người lớn tối đa |
| `maxChildren` | `int32` | Không | minimum=0; Số lượng trẻ em tối đa |
| `maxOccupancy` | `int32` | Không | minimum=1; Sức chứa tối đa của phòng |
| `basePrice` | `int64` | Không | minimum=0; Giá cơ bản mỗi đêm (VND) |
| `active` | `boolean` | Không | Trạng thái mở bán (true: mở bán, false: ngừng bán) |

Schema đầy đủ và cấu trúc lồng nhau: [schemas/components.yaml](../../schemas/components.yaml).

## Yêu cầu mẫu

```http
PATCH /api/v1/management/hotels/11111111-1111-4111-8111-111111111111/room-types/11111111-1111-4111-8111-111111111111 HTTP/1.1
Host: localhost:8080
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "name": "Khách sạn Minh Họa",
  "description": "Thông tin minh họa.",
  "maxAdults": 2,
  "maxChildren": 1,
  "maxOccupancy": 3,
  "basePrice": 1000000,
  "active": true
}
```

Các ID/token trong ví dụ phải được thay bằng giá trị hợp lệ của môi trường đang dùng.

## Phản hồi mẫu

Ví dụ cấu trúc dữ liệu minh họa; không phải kết quả đã gọi API trên môi trường triển khai.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "message": "Cập nhật loại phòng thành công.",
  "data": {
    "id": "11111111-1111-4111-8111-111111111111",
    "hotelId": "11111111-1111-4111-8111-111111111111",
    "name": "Khách sạn Minh Họa",
    "description": "Thông tin minh họa.",
    "maxAdults": 2,
    "maxChildren": 1,
    "maxOccupancy": 3,
    "basePrice": 1000000,
    "active": true,
    "createdAt": "2026-12-05T10:00:00Z",
    "updatedAt": "2026-12-05T10:00:00Z"
  }
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `403`, `404`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/hotel/api/controller/ManagementRoomTypeController.java:123` (đường dẫn tương đối từ backend).
- [UC-035 — Thiết lập danh mục loại phòng](../../../usecase/hotel/UC-035-manage-room-types.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
