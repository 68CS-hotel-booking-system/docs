# UC-020 — Tra cứu khách đặt phòng của Owner

[Mục lục module Booking](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-020 |
| Mục tiêu | Tìm danh sách người đặt và thống kê booking trong các khách sạn hiện thuộc Owner. |
| Tác nhân chính | Chủ khách sạn |
| Điều kiện trước | Đăng nhập bằng tài khoản hoạt động, đã xác minh và có HOTEL_OWNER. |
| Kết quả | Trả một dòng tổng hợp mỗi customer trong phạm vi hotel hiện thuộc Owner, có liên hệ snapshot và các thống kê đặt phòng. |
| Trạng thái triển khai | Có xử lý trong source; chưa chạy lại kiểm thử ở lần viết tài liệu này |

## Sơ đồ Use Case

![Sơ đồ UML UC-020 — Tra cứu khách đặt phòng của Owner](diagrams/UC-020-list-hotel-customers.svg)

[Nguồn PlantUML](diagrams/UC-020-list-hotel-customers.puml)

## Luồng chính

1. Owner mở danh sách khách và nhập từ khóa nếu cần.
2. Hệ thống xác định các hotel hiện thuộc Owner từ danh tính đăng nhập.
3. Hệ thống tổng hợp booking theo customer, lấy liên hệ người đặt từ booking mới nhất trong phạm vi và áp tìm kiếm/phân trang.
4. Hệ thống trả số đơn, số hotel, số đơn hoàn tất và lần đặt gần nhất cùng thông tin liên hệ.

## Ngoại lệ và ràng buộc

- Không có HOTEL_OWNER hoặc tài khoản không đủ điều kiện: từ chối. ADMIN đơn thuần không có quyền endpoint này.
- Không có hotel/booking phù hợp: trả danh sách rỗng; từ khóa tối đa 100 ký tự.
- Dữ liệu theo người đặt, không phải danh bạ mọi người lưu trú. Thống kê hiện tính các booking trong phạm vi, không giới hạn chỉ CHECKED_OUT và không lấy liên hệ từ profile hiện tại.
- Tài khoản đồng thời ADMIN và HOTEL_OWNER vẫn chịu phạm vi Owner tại endpoint này; không mở toàn hệ thống chỉ do có ADMIN.

## Tham chiếu

- API: `GET /api/v1/management/customers`.
- Quy tắc: `PV-07`, `PV-08` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source backend: `booking/api/controller/HotelCustomerController.java`, `booking/application/usecase/impl/ListHotelCustomersService.java`, `booking/infrastructure/integration/HotelCustomerAdapter.java`.
- Mốc đối chiếu: 05/12/2026, backend HEAD `8489b76`; đường Java tương đối với `src/main/java/com/team/hotelbooking/`.
