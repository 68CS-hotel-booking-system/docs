# API module payment

[Tổng quan API](../../README.md) · [OpenAPI module](openapi.yaml)

| Method | Endpoint | Tài liệu |
| --- | --- | --- |
| POST | `/api/v1/admin/hotels/{hotelId}/contracts/{contractId}/renewals` | [Gia hạn hợp đồng](renew-contract.md) |
| POST | `/api/v1/admin/hotels/{hotelId}/contracts` | [Tạo hợp đồng hoa hồng khách sạn (Admin)](create-contract.md) |
| POST | `/api/v1/admin/hotels/{hotelId}/contracts/{contractId}/activate` | [Kích hoạt hợp đồng (DRAFT → ACTIVE)](activate-contract.md) |
| POST | `/api/v1/admin/hotels/{hotelId}/contracts/{contractId}/terminate` | [Chấm dứt hợp đồng (DRAFT/ACTIVE → TERMINATED)](terminate-contract.md) |
| GET | `/api/v1/finance/hotels/{hotelId}/contracts` | [Tra cứu danh sách thỏa thuận hoa hồng của khách sạn](get-contracts.md) |
| GET | `/api/v1/finance/dashboard` | [Báo cáo tài chính](get-dashboard.md) |
| GET | `/api/v1/admin/customers` | [Danh sách — admin/customers](get-admin-customers.md) |
| GET | `/api/v1/management/refunds` | [Danh sách — management/refunds](get-management-refunds.md) |
| GET | `/api/v1/me/refunds` | [Danh sách — me/refunds](get-me-refunds.md) |
| GET | `/api/v1/management/refunds/{id}` | [Tra cứu — management/refunds/{id}](get-management-refunds-by-id.md) |
| GET | `/api/v1/me/refunds/{id}` | [Tra cứu — me/refunds/{id}](get-me-refunds-by-id.md) |
| POST | `/api/v1/admin/refunds/{id}/actions` | [Xử lý — admin/refunds/{id}/actions](post-admin-refunds-by-id-actions.md) |
| POST | `/api/v1/admin/refunds/{id}/vnpay-refund` | [Hoàn qua VNPay](vnpay-refund.md) |
| POST | `/api/v1/payments/bookings/{bookingId}/vnpay` | [Tạo hoặc lấy lại URL VNPAY đang chờ của đơn thuộc tài khoản hiện tại](post-payments-bookings-by-booking-id-vnpay.md) |
| GET | `/api/v1/payments/{paymentId}` | [Đọc trạng thái thanh toán của chính tài khoản hiện tại](get-payments-by-payment-id.md) |
| GET | `/api/v1/payments/vnpay/ipn` | [IPN server-to-server của VNPAY, xác thực bằng chữ ký HMAC-SHA512](ipn.md) |
