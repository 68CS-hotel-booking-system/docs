# Phân công hoặc đổi phòng vật lý cho đơn đặt phòng

`PUT /api/v1/management/hotels/{hotelId}/bookings/{bookingId}/room-assignments`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Điều kiện tại controller: `isAuthenticated()`. Các điều kiện nghiệp vụ/phạm vi riêng được ghi ở dưới và trong Use Case liên quan.
- Đã đăng nhập; là Admin, Owner hiện tại hoặc thành viên ACTIVE đúng khách sạn (Manager/Receptionist); dữ liệu thuộc đúng hotel. Booking ở trạng thái CONFIRMED; có danh sách đầy đủ bookingItemId và roomIds.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `hotelId` | path | `uuid` | Có |  |
| `bookingId` | path | `uuid` | Có |  |

## Body đầu vào

Content-Type: `application/json`. Body bắt buộc.

| Trường | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- |
| `assignments` | `RoomAssignmentItemRequest[]` | Có | minItems=1; Danh sách phân công phòng vật lý theo từng hạng mục đặt phòng |
| `reason` | `string` | Không | maxLength=255; Lý do đổi phòng vật lý (bắt buộc khi thay thế phân công hiện có) |

Schema đầy đủ và cấu trúc lồng nhau: [schemas/components.yaml](../../schemas/components.yaml).

## Yêu cầu mẫu

```http
PUT /api/v1/management/hotels/11111111-1111-4111-8111-111111111111/bookings/11111111-1111-4111-8111-111111111111/room-assignments HTTP/1.1
Host: localhost:8080
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "assignments": [
    {
      "bookingItemId": "11111111-1111-4111-8111-111111111111",
      "roomIds": [
        "11111111-1111-4111-8111-111111111111"
      ]
    }
  ],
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
  "message": "Phân công phòng vật lý thành công.",
  "data": {
    "hotelId": "11111111-1111-4111-8111-111111111111",
    "bookingId": "11111111-1111-4111-8111-111111111111",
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
    ],
    "history": [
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
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `403`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/inventory/api/controller/ManagementStayOperationController.java:63` (đường dẫn tương đối từ backend).
- [UC-041 — Gán phòng vật lý cho booking](../../../usecase/inventory/UC-041-assign-physical-rooms.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
