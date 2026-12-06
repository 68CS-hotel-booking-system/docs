# Đặc tả API StayHub

Tài liệu API HTTP của backend, đối chiếu source HEAD `8489b76` ngày 05/12/2026. Bộ này bao phủ **134 method/path từ 49 controller**, chia 8 nhóm tài liệu. `user` là nhóm API người dùng của module Identity; voucher nằm trong Pricing, khiếu nại/đánh giá nằm trong Booking.

## Base URL

| Môi trường | Giá trị |
| --- | --- |
| Local mặc định | `http://localhost:8080/api/v1` |
| Host gốc dùng trong OpenAPI | `http://localhost:8080` |
| Đổi cổng local | Biến `SERVER_PORT`; mặc định 8080 trong application.yaml |
| Staging / production | Dùng host triển khai thực tế; bộ tài liệu chưa xác minh URL môi trường này. |

Các file endpoint ghi đường dẫn đầy đủ `/api/v1/...`. Khi dùng host gốc, nối nguyên đường dẫn đó; khi đã cấu hình base URL chứa `/api/v1`, chỉ nối phần còn lại để tránh lặp prefix.

## Cách đọc

1. Đọc [quy ước](conventions.md), [xác thực và phân quyền](authentication.md).
2. Chọn module, mở file endpoint để xem tham số, body, mẫu HTTP đầu vào/đầu ra, lỗi và Use Case liên quan.
3. Tra [mã lỗi](error-codes.md), [schema dùng chung](schemas/README.md) khi cần tích hợp hoặc kiểm dữ liệu.
4. Mở [OpenAPI gốc](openapi.yaml) bằng công cụ hỗ trợ `$ref` nhiều file; tham chiếu con ở `modules/*/openapi.yaml` và `schemas/components.yaml`.

## Module

| Nhóm tài liệu | Số endpoint | Mục lục |
| --- | --- | --- |
| auth | 9 | [README](modules/auth/README.md) |
| user | 11 | [README](modules/user/README.md) |
| hotel | 44 | [README](modules/hotel/README.md) |
| booking | 20 | [README](modules/booking/README.md) |
| inventory | 13 | [README](modules/inventory/README.md) |
| pricing | 6 | [README](modules/pricing/README.md) |
| media | 15 | [README](modules/media/README.md) |
| payment | 16 | [README](modules/payment/README.md) |

## Cấu trúc

```text
api/
├── README.md
├── conventions.md
├── error-codes.md
├── authentication.md
├── openapi.yaml
├── modules/
│   ├── auth/         # README, OpenAPI con, từng endpoint .md
│   ├── user/
│   ├── hotel/
│   ├── booking/
│   ├── inventory/
│   ├── pricing/      # gồm voucher
│   ├── media/
│   └── payment/
├── schemas/
│   ├── README.md
│   ├── components.yaml
│   ├── user.md
│   ├── pagination.md
│   ├── error.md
│   ├── tokens.md
│   └── common.md
└── changelog.md
```

## OpenAPI và Swagger runtime

`openapi.yaml` dùng OpenAPI 3.0.3, là snapshot biên soạn từ controller/DTO và ràng buộc source. File gốc tham chiếu từng Path Item trong OpenAPI module; schema được dùng chung từ components.yaml. Không thêm thông tin deployment hoặc phiên bản phát hành backend chưa được kiểm chứng.

Backend có Springdoc. Khi ứng dụng đã chạy và được cấu hình đầy đủ, có thể đối chiếu `GET /v3/api-docs`, `GET /v3/api-docs.yaml` và `/swagger-ui/index.html` trên cùng host. Chỉ có annotation Swagger chưa đủ chứng minh nghiệp vụ đã triển khai; ví dụ `POST /api/v1/admin/users` hiện vẫn trả 501 trong service.

## Trạng thái kiểm chứng

- Method/path, tham số, cấu trúc DTO, mã lỗi, quyền controller và liên kết Use Case được đối chiếu source. Các ví dụ request/response dùng ID, token và dữ liệu giả để minh họa cấu trúc.
- Kiểm tra tài liệu gồm độ phủ endpoint, JSON/schema ví dụ, liên kết Markdown và `$ref` YAML. Chưa gọi toàn bộ endpoint trên ứng dụng đang chạy, chưa xác nhận gửi mail, R2 hoặc giao dịch VNPay thực.
- Lượt biên soạn này chưa xác minh build backend: Maven offline thiếu parent Spring Boot 4.1.1 trong cache. Điều này không được ghi nhận thành kiểm thử API thành công.
- Xem [changelog](changelog.md) và [Use Case](../usecase/auth/README.md) để theo dõi phiên bản tài liệu và bối cảnh nghiệp vụ.
