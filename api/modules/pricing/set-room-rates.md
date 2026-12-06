# Đặt giá phòng một ngày hoặc khoảng ngày

`PUT /api/v1/management/hotels/{hotelId}/room-types/{roomTypeId}/rates`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Điều kiện tại controller: `isAuthenticated()`. Các điều kiện nghiệp vụ/phạm vi riêng được ghi ở dưới và trong Use Case liên quan.
- Đã đăng nhập; là Admin, Owner hiện tại hoặc Manager ACTIVE đúng hotel. Hotel không LOCKED; loại phòng ACTIVE và thuộc hotel. startDate không trước ngày nghiệp vụ hiện tại, amount là số nguyên dương; endDateExclusive nếu gửi phải sau startDate.
- Dải ghi [startDate,endDateExclusive); bỏ endDateExclusive thì chỉ ghi startDate. API hiện không có expectedVersion.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `hotelId` | path | `uuid` | Có |  |
| `roomTypeId` | path | `uuid` | Có |  |

## Body đầu vào

Content-Type: `application/json`. Body bắt buộc.

| Trường | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- |
| `startDate` | `date` | Có | Ngày bắt đầu áp dụng giá (YYYY-MM-DD) |
| `endDateExclusive` | `date` | Không | Ngày kết thúc không bao gồm (YYYY-MM-DD). Nếu để trống, giá sẽ được đặt cho đúng ngày startDate. |
| `amount` | `int64` | Có | minimum=1; Giá phòng mỗi đêm bằng VND (số nguyên dương) |
| `currency` | `string` | Không | Đơn vị tiền tệ (mặc định VND) |

Schema đầy đủ và cấu trúc lồng nhau: [schemas/components.yaml](../../schemas/components.yaml).

## Yêu cầu mẫu

```http
PUT /api/v1/management/hotels/11111111-1111-4111-8111-111111111111/room-types/11111111-1111-4111-8111-111111111111/rates HTTP/1.1
Host: localhost:8080
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "startDate": "2026-12-10",
  "endDateExclusive": "2026-12-12",
  "amount": 1000000,
  "currency": "VND"
}
```

Các ID/token trong ví dụ phải được thay bằng giá trị hợp lệ của môi trường đang dùng.

## Phản hồi mẫu

Ví dụ cấu trúc dữ liệu minh họa; không phải kết quả đã gọi API trên môi trường triển khai.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "message": "Thiết lập giá thành công.",
  "data": {
    "hotelId": "11111111-1111-4111-8111-111111111111",
    "roomTypeId": "11111111-1111-4111-8111-111111111111",
    "currency": "VND",
    "startDate": "2026-12-10",
    "endDate": "2026-12-12",
    "rates": [
      {
        "date": "2026-12-10",
        "price": 1000000,
        "hasRate": true,
        "updatedAt": "2026-12-05T10:00:00Z",
        "effectivePrice": 1000000,
        "source": "BASE"
      }
    ]
  }
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `403`, `404`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/pricing/api/controller/ManagementRateController.java:122` (đường dẫn tương đối từ backend).
- [UC-059 — Thiết lập giá phòng theo ngày](../../../usecase/pricing/UC-059-set-daily-room-rates.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
