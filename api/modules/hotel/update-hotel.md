# Sửa thông tin khách sạn

`PATCH /api/v1/management/hotels/{hotelId}`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Điều kiện tại controller: `isAuthenticated()`. Các điều kiện nghiệp vụ/phạm vi riêng được ghi ở dưới và trong Use Case liên quan.
- Có phiên hợp lệ; là Owner hiện tại hoặc Manager ACTIVE đúng hotel, không có ADMIN; không có hồ sơ PENDING; có version đã đọc.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `hotelId` | path | `uuid` | Có |  |

## Body đầu vào

Content-Type: `application/json`. Body bắt buộc.

| Trường | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- |
| `name` | `string` | Không | maxLength=255; pattern=(?s).*\S.*; Tên khách sạn mới, 1–255 ký tự sau khi bỏ khoảng trắng đầu/cuối. |
| `description` | `string` | Không | pattern=(?s).*\S.*; Mô tả mới; không nhận chuỗi rỗng/khoảng trắng (chưa hỗ trợ xóa mô tả). |
| `address` | `string` | Không | maxLength=255; pattern=(?s).*\S.*; Địa chỉ mới, 1–255 ký tự. |
| `contactPhone` | `string` | Không | pattern=\s*\+?[0-9]{8,15}\s*; Số điện thoại liên hệ (HT-03), 8–15 chữ số, có thể bắt đầu bằng +. Không trả ra |
| `contactEmail` | `email` | Không | maxLength=255; pattern=(?s).*\S.*; Email liên hệ (HT-03), tối đa 255 ký tự. Không trả ra API công khai. |
| `latitude` | `number` | Không | minimum=-90; maximum=90; Vĩ độ từ -90 đến 90, tối đa 6 chữ số thập phân. Phải gửi cùng longitude. |
| `longitude` | `number` | Không | minimum=-180; maximum=180; Kinh độ từ -180 đến 180, tối đa 6 chữ số thập phân. Phải gửi cùng latitude. |
| `starRating` | `int32` | Không | minimum=1; maximum=5; Số sao từ 1 đến 5. |
| `checkInTime` | `string` | Không | pattern=^\d{2}:\d{2}(:\d{2}(\.\d+)?)?$; Giờ nhận phòng, định dạng HH:mm:ss. |
| `checkOutTime` | `string` | Không | pattern=^\d{2}:\d{2}(:\d{2}(\.\d+)?)?$; Giờ trả phòng, định dạng HH:mm:ss. |
| `cancellationPolicy` | `string` | Không | Loại chính sách hủy (FLEXIBLE, MODERATE, NON_REFUNDABLE). |
| `freeCancellationHours` | `int32` | Không | minimum=0; maximum=720; Số giờ hủy miễn phí (hoàn 100%) trước giờ nhận phòng. |
| `partialRefundHours` | `int32` | Không | minimum=0; maximum=719; Số giờ hủy hoàn một phần (chính sách MODERATE). |
| `partialRefundPercent` | `int32` | Không | minimum=0; maximum=99; Phần trăm hoàn tiền ở bậc hoàn một phần (1-99%). |
| `version` | `int64` | Có | Version đã đọc từ API quản lý; lệch với dữ liệu hiện tại thì trả 409. |

Schema đầy đủ và cấu trúc lồng nhau: [schemas/components.yaml](../../schemas/components.yaml).

## Yêu cầu mẫu

```http
PATCH /api/v1/management/hotels/11111111-1111-4111-8111-111111111111 HTTP/1.1
Host: localhost:8080
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "name": "Khách sạn Minh Họa",
  "description": "Thông tin minh họa.",
  "address": "123 Đường Minh Họa, Đà Nẵng",
  "contactPhone": "+84901234567",
  "contactEmail": "customer@example.com",
  "latitude": 10,
  "longitude": 10,
  "starRating": 4,
  "checkInTime": "14:00:00",
  "checkOutTime": "12:00:00",
  "cancellationPolicy": "FLEXIBLE",
  "freeCancellationHours": 1,
  "partialRefundHours": 1,
  "partialRefundPercent": 1,
  "version": 0
}
```

Các ID/token trong ví dụ phải được thay bằng giá trị hợp lệ của môi trường đang dùng.

## Phản hồi mẫu

Ví dụ cấu trúc dữ liệu minh họa; không phải kết quả đã gọi API trên môi trường triển khai.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "message": "Cập nhật thông tin khách sạn thành công.",
  "data": {
    "id": "11111111-1111-4111-8111-111111111111",
    "ownerId": "11111111-1111-4111-8111-111111111111",
    "cityId": "11111111-1111-4111-8111-111111111111",
    "name": "Khách sạn Minh Họa",
    "slug": "khach-san-minh-hoa",
    "description": "Thông tin minh họa.",
    "address": "123 Đường Minh Họa, Đà Nẵng",
    "contactPhone": "+84901234567",
    "contactEmail": "customer@example.com",
    "latitude": 10,
    "longitude": 10,
    "starRating": 4,
    "checkInTime": "14:00:00",
    "checkOutTime": "12:00:00",
    "cancellationPolicy": "FLEXIBLE",
    "freeCancellationHours": 1,
    "partialRefundHours": 1,
    "partialRefundPercent": 1,
    "status": "ACTIVE",
    "createdAt": "2026-12-05T10:00:00Z",
    "updatedAt": "2026-12-05T10:00:00Z",
    "version": 0,
    "accessLevel": "Minh họa"
  }
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `403`, `404`, `409`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/hotel/api/controller/ManagementHotelController.java:131` (đường dẫn tương đối từ backend).
- [UC-031 — Cập nhật thông tin và chính sách khách sạn](../../../usecase/hotel/UC-031-update-hotel.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
