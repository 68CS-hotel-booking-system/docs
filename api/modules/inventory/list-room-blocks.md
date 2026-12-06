# Danh sách lịch chặn

`GET /api/v1/management/hotels/{hotelId}/room-blocks`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Điều kiện tại controller: `isAuthenticated()`. Các điều kiện nghiệp vụ/phạm vi riêng được ghi ở dưới và trong Use Case liên quan.
- Đã đăng nhập; là Admin, Owner hiện tại hoặc thành viên ACTIVE đúng khách sạn (Manager/Receptionist); dữ liệu thuộc đúng hotel. Có ngày đầu/cuối để xem lịch phòng; có thể lọc loại phòng.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `hotelId` | path | `uuid` | Có |  |
| `roomTypeId` | query | `uuid` | Không |  |
| `roomId` | query | `uuid` | Không |  |
| `startDate` | query | `date` | Không |  |
| `endDate` | query | `date` | Không |  |

## Yêu cầu mẫu

```http
GET /api/v1/management/hotels/11111111-1111-4111-8111-111111111111/room-blocks HTTP/1.1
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
  "message": "Lấy danh sách lịch chặn phòng thành công.",
  "data": [
    {
      "mediaId": "11111111-1111-4111-8111-111111111111",
      "createdAt": "2026-12-05T10:00:00Z"
    }
  ]
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `403`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/inventory/api/controller/ManagementRoomBlockController.java:92` (đường dẫn tương đối từ backend).
- [UC-039 — Xem lịch phòng và lịch chặn](../../../usecase/inventory/UC-039-view-room-calendar.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
