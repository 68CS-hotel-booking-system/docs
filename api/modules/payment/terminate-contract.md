# Chấm dứt hợp đồng (DRAFT/ACTIVE → TERMINATED)

`POST /api/v1/admin/hotels/{hotelId}/contracts/{contractId}/terminate`

[Mục lục module](README.md) · [Quy ước](../../conventions.md) · [Xác thực](../../authentication.md)

## Quyền và điều kiện

- Điều kiện tại controller: `hasRole('ADMIN')`. Các điều kiện nghiệp vụ/phạm vi riêng được ghi ở dưới và trong Use Case liên quan.
- Đã đăng nhập. Các lệnh tạo/kích hoạt/chấm dứt/gia hạn yêu cầu ADMIN ở controller; đọc hợp đồng yêu cầu Admin hoặc đúng Owner hiện tại của hotel.

## Tham số

| Tên | Vị trí | Kiểu | Bắt buộc | Ràng buộc / mô tả |
| --- | --- | --- | --- | --- |
| `hotelId` | path | `uuid` | Có |  |
| `contractId` | path | `uuid` | Có |  |

Endpoint không nhận JSON body theo chữ ký controller.

## Yêu cầu mẫu

```http
POST /api/v1/admin/hotels/11111111-1111-4111-8111-111111111111/contracts/11111111-1111-4111-8111-111111111111/terminate HTTP/1.1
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
  "message": "Chấm dứt hợp đồng thành công.",
  "data": {
    "id": "11111111-1111-4111-8111-111111111111",
    "contractCode": "Minh họa",
    "hotelId": "11111111-1111-4111-8111-111111111111",
    "ownerUserId": "11111111-1111-4111-8111-111111111111",
    "commissionRate": 10,
    "commissionBasis": "BEFORE_DISCOUNT",
    "startsAt": "2026-12-05T10:00:00Z",
    "endsAt": "2026-12-31T10:00:00Z",
    "status": "TERMINATED",
    "createdByUserId": "11111111-1111-4111-8111-111111111111",
    "createdAt": "2026-12-05T10:00:00Z",
    "updatedAt": "2026-12-05T10:00:00Z"
  }
}
```

## Lỗi

[Danh mục lỗi theo module và HTTP status](../../error-codes.md). Lỗi MVC dùng `application/problem+json`; mã cụ thể phụ thuộc nhánh kiểm tra của endpoint.

HTTP đã khai báo/đối chiếu và lỗi giao thức cơ bản: `400`, `401`, `403`, `404`, `409`, `500`. Các lỗi nghiệp vụ khác được mô tả trong danh mục lỗi và Use Case liên quan; không coi mọi mã của module là có thể phát sinh ở mọi endpoint.

## Căn cứ

- Controller: `src/main/java/com/team/hotelbooking/payment/api/controller/AdminContractController.java:182` (đường dẫn tương đối từ backend).
- [UC-056 — Quản lý hợp đồng hoa hồng](../../../usecase/payment/UC-056-manage-hotel-contracts.md).
- Snapshot source: `8489b76`, đối chiếu 05/12/2026; validation DTO và controller được trích từ source, điều kiện bổ sung xem service/Use Case.
