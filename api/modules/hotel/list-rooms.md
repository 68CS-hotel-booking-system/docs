# Danh sách phòng vật lý quản lý, có phân trang và lọc roomTypeId

`GET /api/v1/management/hotels/{hotelId}/rooms`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Điều kiện tại controller: `isAuthenticated()`. Các điều kiện nghiệp vụ/phạm vi riêng được ghi ở dưới và trong Use Case liên quan.
- Owner/Manager đúng hotel, không có ADMIN khi ghi nội dung; không có hồ sơ PENDING. Tạo mới yêu cầu thêm HOTEL_OWNER và loại phòng đang hoạt động.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `hotelId` | path | `uuid` | Có |  |
| `roomTypeId` | query | `uuid` | Không |  |
| `page` | query | `int32` | Không |  |
| `size` | query | `int32` | Không |  |

## Yêu cầu mẫu

```http
GET /api/v1/management/hotels/11111111-1111-4111-8111-111111111111/rooms?page=0&size=20 HTTP/1.1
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
  "message": "Lấy danh sách phòng quản lý thành công.",
  "data": {
    "content": [
      {
        "id": "11111111-1111-4111-8111-111111111111",
        "roomTypeId": "11111111-1111-4111-8111-111111111111",
        "roomNumber": "201",
        "floor": "Minh họa",
        "readiness": "READY",
        "operationalStatus": "Minh họa",
        "readinessUpdatedAt": "2026-12-05T10:00:00Z",
        "operationalFrom": "2026-12-05T10:00:00Z",
        "operationalUntil": "2026-12-31T10:00:00Z",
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

- Controller: `src/main/java/com/team/hotelbooking/hotel/api/controller/ManagementRoomController.java:61` (đường dẫn tương đối từ backend).
- [UC-036 — Thiết lập danh mục phòng vật lý](../../../usecase/hotel/UC-036-manage-physical-rooms.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
