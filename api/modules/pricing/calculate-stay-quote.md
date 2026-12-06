# Báo giá lưu trú chi tiết trước khi đặt phòng

`POST /api/v1/hotels/{hotelId}/quote`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Không yêu cầu đăng nhập. Hotel ACTIVE; mỗi loại phòng ACTIVE và thuộc hotel; kỳ ở hợp lệ, danh sách hạng mục không rỗng và mỗi đêm có giá bán dương.
- Quote không giữ phòng/lượt voucher và không kiểm tồn hay hợp đồng; Booking tính lại trước khi tạo đơn. Giờ dự kiến không tính phụ thu.
- URL được SecurityConfig cho phép gọi không có Bearer; service vẫn kiểm điều kiện dữ liệu/quyền riêng nếu có.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `hotelId` | path | `uuid` | Có |  |

## Body đầu vào

Content-Type: `application/json`. Body bắt buộc.

| Trường | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- |
| `checkIn` | `date` | Có |  |
| `checkOut` | `date` | Có |  |
| `expectedCheckInTime` | `string` | Không | pattern=^\d{2}:\d{2}(:\d{2}(\.\d+)?)?$ |
| `expectedCheckOutTime` | `string` | Không | pattern=^\d{2}:\d{2}(:\d{2}(\.\d+)?)?$ |
| `items` | `QuoteItemRequest[]` | Có | minItems=1 |
| `voucherCode` | `string` | Không | maxLength=30 |

Schema đầy đủ và cấu trúc lồng nhau: [schemas/components.yaml](../../schemas/components.yaml).

## Yêu cầu mẫu

```http
POST /api/v1/hotels/11111111-1111-4111-8111-111111111111/quote HTTP/1.1
Host: localhost:8080
Content-Type: application/json

{
  "checkIn": "2026-12-10",
  "checkOut": "2026-12-12",
  "expectedCheckInTime": "14:00:00",
  "expectedCheckOutTime": "12:00:00",
  "items": [
    {
      "roomTypeId": "11111111-1111-4111-8111-111111111111",
      "quantity": 1,
      "adults": 2,
      "children": 0
    }
  ],
  "voucherCode": null
}
```

Các ID/token trong ví dụ phải được thay bằng giá trị hợp lệ của môi trường đang dùng.

## Phản hồi mẫu

Ví dụ cấu trúc dữ liệu minh họa; không phải kết quả đã gọi API trên môi trường triển khai.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "message": "Báo giá lưu trú thành công.",
  "data": {
    "hotelId": "11111111-1111-4111-8111-111111111111",
    "checkIn": "2026-12-10",
    "checkOut": "2026-12-12",
    "days": 3,
    "nights": 2,
    "standardCheckInTime": "14:00:00",
    "standardCheckOutTime": "12:00:00",
    "expectedCheckInTime": "14:00:00",
    "expectedCheckOutTime": "12:00:00",
    "currency": "VND",
    "roomSubtotalAmount": 2000000,
    "earlyCheckInSurchargeAmount": 0,
    "lateCheckOutSurchargeAmount": 0,
    "extraGuestSurchargeAmount": 0,
    "surchargeAmount": 0,
    "subtotalAmount": 2000000,
    "discountAmount": 0,
    "totalAmount": 2000000,
    "items": [
      {
        "roomTypeId": "11111111-1111-4111-8111-111111111111",
        "roomTypeName": "Phòng Deluxe",
        "quantity": 1,
        "adults": 2,
        "children": 0,
        "extraGuests": 0,
        "roomSubtotalAmount": 2000000,
        "earlyCheckInSurchargeAmount": 0,
        "lateCheckOutSurchargeAmount": 0,
        "extraGuestSurchargeAmount": 0,
        "surchargeAmount": 0,
        "subtotalAmount": 2000000,
        "nightlyPrices": [
          {
            "stayDate": "2026-12-10",
            "unitPrice": 1000000
          },
          {
            "stayDate": "2026-12-11",
            "unitPrice": 1000000
          }
        ]
      }
    ],
    "cancellationPolicy": "FLEXIBLE",
    "freeCancellationHours": 1,
    "partialRefundHours": 1,
    "partialRefundPercent": 1
  }
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `404`, `409`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/pricing/api/controller/PublicQuoteController.java:55` (đường dẫn tương đối từ backend).
- [UC-060 — Báo giá kỳ lưu trú](../../../usecase/pricing/UC-060-calculate-stay-quote.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
