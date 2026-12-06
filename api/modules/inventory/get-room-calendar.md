# Lịch phòng

`GET /api/v1/management/hotels/{hotelId}/room-calendar`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Điều kiện tại controller: `isAuthenticated()`. Các điều kiện nghiệp vụ/phạm vi riêng được ghi ở dưới và trong Use Case liên quan.
- Đã đăng nhập; là Admin, Owner hiện tại hoặc thành viên ACTIVE đúng khách sạn (Manager/Receptionist); dữ liệu thuộc đúng hotel. Có ngày đầu/cuối để xem lịch phòng; có thể lọc loại phòng.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `hotelId` | path | `uuid` | Có |  |
| `roomTypeId` | query | `uuid` | Không |  |
| `startDate` | query | `date` | Có |  |
| `endDate` | query | `date` | Có |  |

## Yêu cầu mẫu

```http
GET /api/v1/management/hotels/11111111-1111-4111-8111-111111111111/room-calendar?startDate=2026-12-10&endDate=2026-12-12 HTTP/1.1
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
  "message": "Lấy lịch phòng thành công.",
  "data": {
    "hotelId": "11111111-1111-4111-8111-111111111111",
    "startDate": "2026-12-10",
    "endDate": "2026-12-12",
    "roomTypes": [
      {
        "roomTypeId": "11111111-1111-4111-8111-111111111111",
        "roomTypeName": "Phòng Deluxe",
        "rooms": [
          {
            "roomId": "11111111-1111-4111-8111-111111111111",
            "roomNumber": "201",
            "floor": "Minh họa",
            "readiness": "READY",
            "operationalFrom": "2026-12-05T10:00:00Z",
            "operationalUntil": "2026-12-31T10:00:00Z",
            "activeBlocks": [
              {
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
            ],
            "activeAssignments": [
              {
                "id": "11111111-1111-4111-8111-111111111111",
                "hotelId": "11111111-1111-4111-8111-111111111111",
                "bookingId": "11111111-1111-4111-8111-111111111111",
                "bookingItemId": "11111111-1111-4111-8111-111111111111",
                "roomTypeId": "11111111-1111-4111-8111-111111111111",
                "roomId": "11111111-1111-4111-8111-111111111111",
                "roomNumberSnapshot": "201",
                "startDate": "2026-12-10",
                "endDate": "2026-12-12",
                "status": "ASSIGNED",
                "assignedByUserId": "11111111-1111-4111-8111-111111111111",
                "assignedAt": "2026-12-05T10:00:00Z",
                "checkedInByUserId": null,
                "checkedInAt": null,
                "checkedOutByUserId": null,
                "checkedOutAt": null,
                "releasedByUserId": null,
                "releasedAt": null,
                "releaseReason": null
              }
            ]
          }
        ],
        "dailySummaries": [
          {
            "date": "2026-12-10",
            "operationalRooms": 1,
            "blockedRooms": 1,
            "reservedRooms": 1,
            "availableRooms": 1
          }
        ]
      }
    ]
  }
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `403`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/inventory/api/controller/ManagementRoomBlockController.java:115` (đường dẫn tương đối từ backend).
- [UC-039 — Xem lịch phòng và lịch chặn](../../../usecase/inventory/UC-039-view-room-calendar.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
