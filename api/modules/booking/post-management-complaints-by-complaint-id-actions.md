# Tiếp nhận xử lý, phản hồi, giải quyết hoặc từ chối khiếu nại

`POST /api/v1/management/complaints/{complaintId}/actions`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Điều kiện tại controller: `hasAnyRole('ADMIN','HOTEL_OWNER')`. Các điều kiện nghiệp vụ/phạm vi riêng được ghi ở dưới và trong Use Case liên quan.
- Tài khoản hoạt động, đã xác minh và có ADMIN hoặc HOTEL_OWNER; khiếu nại thuộc phạm vi; có expectedVersion và phản hồi hợp lệ khi ghi.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `complaintId` | path | `uuid` | Có |  |

## Body đầu vào

Content-Type: `application/json`. Body bắt buộc.

| Trường | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- |
| `status` | `booking_complaint_domain_model_Complaint_Status` | Có |  |
| `response` | `string` | Có | minLength=1; maxLength=2000 |
| `expectedVersion` | `int64` | Có |  |

Schema đầy đủ và cấu trúc lồng nhau: [schemas/components.yaml](../../schemas/components.yaml).

## Yêu cầu mẫu

```http
POST /api/v1/management/complaints/11111111-1111-4111-8111-111111111111/actions HTTP/1.1
Host: localhost:8080
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "status": "OPEN",
  "response": "Đã tiếp nhận và xử lý yêu cầu.",
  "expectedVersion": 0
}
```

Các ID/token trong ví dụ phải được thay bằng giá trị hợp lệ của môi trường đang dùng.

## Phản hồi mẫu

Ví dụ cấu trúc dữ liệu minh họa; không phải kết quả đã gọi API trên môi trường triển khai.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "message": "Đã cập nhật xử lý khiếu nại.",
  "data": {
    "complaint": {
      "id": "11111111-1111-4111-8111-111111111111",
      "bookingId": "11111111-1111-4111-8111-111111111111",
      "hotelId": "11111111-1111-4111-8111-111111111111",
      "category": "Minh họa",
      "content": "Nội dung phản hồi minh họa đủ thông tin.",
      "status": "OPEN",
      "createdAt": "2026-12-05T10:00:00Z",
      "updatedAt": "2026-12-05T10:00:00Z",
      "version": 0,
      "history": [
        {
          "id": "11111111-1111-4111-8111-111111111111",
          "actorRole": "Minh họa",
          "fromStatus": "Minh họa",
          "toStatus": "Minh họa",
          "response": "Đã tiếp nhận và xử lý yêu cầu.",
          "createdAt": "2026-12-05T10:00:00Z",
          "version": 0
        }
      ]
    },
    "hotelName": "Khách sạn Minh Họa",
    "bookingCode": "BK-DEMO-001",
    "bookerName": "Nguyễn Văn An",
    "bookerEmail": "customer@example.com",
    "bookerPhone": "+84901234567"
  }
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `403`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/booking/complaint/api/controller/ManagementComplaintController.java:79` (đường dẫn tương đối từ backend).
- [UC-024 — Tiếp nhận và xử lý khiếu nại](../../../usecase/booking/UC-024-handle-complaint.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
