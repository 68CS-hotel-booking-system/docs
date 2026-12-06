# Pricing — Các Use Case trọng tâm

> Bộ chọn lọc 4 Use Case quan trọng, nối tiếp Payment từ UC-058 đến UC-061. Đối chiếu backend HEAD `8489b76`, ngày 05/12/2026.

## Phạm vi

Tập trung vào xem/đặt giá riêng từng ngày, báo giá lưu trú và quản lý voucher hotel. pricing.voucher là phần thuộc module Pricing nên được mô tả trong bộ này; tạo/bật/tắt voucher được gom thành một UC.

Giá cơ bản và sức chứa thuộc thiết lập loại phòng ở [Hotel — UC-035](../hotel/README.md). Tìm kiếm/khả dụng thuộc [Inventory](../inventory/README.md); tạo đơn và chụp giá thuộc [Booking](../booking/README.md); thu/hoàn thuộc [Payment](../payment/README.md).

## Sơ đồ tổng

![UML Use Case trọng tâm module Pricing](diagrams/pricing-overview.svg)

[Mở SVG đầy đủ](diagrams/pricing-overview.svg) · [Nguồn PlantUML](diagrams/pricing-overview.puml)

## Danh sách Use Case

| Mã | Use Case | Tác nhân chính |
| --- | --- | --- |
| [UC-058](UC-058-view-daily-room-rates.md) | Xem bảng giá phòng theo ngày | Chủ khách sạn, Quản lý khách sạn, Quản trị viên |
| [UC-059](UC-059-set-daily-room-rates.md) | Thiết lập giá phòng theo ngày | Chủ khách sạn, Quản lý khách sạn, Quản trị viên |
| [UC-060](UC-060-calculate-stay-quote.md) | Báo giá kỳ lưu trú | Người tìm phòng |
| [UC-061](UC-061-manage-hotel-vouchers.md) | Quản lý voucher khách sạn | Chủ khách sạn |

## Tác nhân và quyền

- **Người tìm phòng**: khách chưa đăng nhập hoặc đã đăng nhập dùng báo giá công khai; không cần có booking trước.
- **Owner / Manager / Admin**: được xem và thiết lập giá ngày khi đúng phạm vi hotel. Manager dựa phân công ACTIVE, không cần authority HOTEL_OWNER bổ sung; Receptionist không có quyền quản lý giá.
- **Owner quản lý voucher**: phải là chủ hiện tại, hoạt động/đã xác minh, có HOTEL_OWNER và không có ADMIN. Manager, Receptionist và Admin không quản lý voucher chỉ nhờ quyền quản lý giá.
- Giá có thể được chuẩn bị khi hotel DRAFT/SUSPENDED; LOCKED chặn xem/ghi giá, kể cả Admin. Quyền giá và quyền sửa hồ sơ Hotel là các nhánh kiểm riêng, không suy diễn điều kiện của nhánh này sang nhánh khác.

## Quy ước nghiệp vụ

| Thao tác | Quy ước ngày | Ví dụ |
| --- | --- | --- |
| GET bảng giá | [startDate, endDate], tính cả hai đầu | 10/12/2026 đến 12/12/2026 trả ngày 10, 11, 12. |
| PUT đặt giá | [startDate, endDateExclusive); bỏ ngày cuối thì chỉ ghi startDate | 10/12/2026 đến trước 12/12/2026 ghi ngày 10, 11. |
| POST báo giá | [checkIn, checkOut), từ 1 đến 30 đêm | Nhận 10/12/2026, trả 12/12/2026 tính 2 đêm. |

- Ngày nghiệp vụ theo Asia/Ho_Chi_Minh. Giới hạn đọc/ghi hiện kiểm chênh lệch đến ngày cuối được tính: lần lượt tối đa 90/365, tương ứng có thể có 91/366 mốc ngày nếu tính cả hai đầu; từng UC ghi rõ hành vi này.
- Giá một đêm ưu tiên room_rates; chỉ khi vắng giá riêng mới dùng room_types.base_price. Giá được chọn phải dương; giá riêng không hợp lệ không được che bằng giá cơ bản. GET không tự sinh giá riêng khi dùng giá cơ bản.
- Tiền hạng mục = quantity × tổng đơn giá các đêm. Tổng trước giảm bằng tổng tiền phòng; phụ thu nhận sớm/trả muộn/thêm người hiện là 0. Voucher giảm một lần ở mức toàn báo giá/booking; tổng sau giảm = tổng tiền phòng − giảm giá.
- Quote chỉ tính tiền/sức chứa/voucher, chưa kiểm tồn phòng hoặc hợp đồng nhận đơn, không giữ phòng hay lượt voucher. Đến khi tạo booking, Booking kiểm lại và lưu snapshot trong transaction giữ tồn/lượt mã.
- Giá ngày không có expectedVersion trong request hiện tại; bật/tắt voucher dùng version của chính voucher. Thay giá/chương trình không tự tính lại snapshot booking cũ.
- Voucher mới có điều khoản cố định và bật sẵn; sau tạo chỉ đổi enabled. Trạng thái hiển thị PAUSED/EXPIRED/SCHEDULED/EXHAUSTED/ACTIVE được suy ra từ enabled, thời gian và lượt chiếm.
- Không có API công khai liệt kê voucher cho khách; mã đã biết được nhập qua voucherCode của quote/booking. Reserve/consume/release voucher và tra giá nội bộ theo lô là xử lý hỗ trợ, không tách thành UC người dùng riêng.
- Sơ đồ UML dùng actor ngoài ranh giới, elip mục tiêu và liên kết không mũi tên; không biểu diễn thứ tự xử lý. Đăng nhập là điều kiện trước cho các UC quản lý. SVG nhúng trong Markdown, .puml là nguồn chỉnh sửa.

## Căn cứ và kiểm chứng

- [Business rules](../../business/module-scope-and-rules-draft.md) · [ERD](../../database/erd.md) · [Từ điển dữ liệu](../../database/data-dictionary.md) · [Auth](../auth/README.md).
- Đối chiếu ManagementRateController/PublicQuoteController/VoucherController, các service giá, PricingManagementAccess, NightlyPriceResolver, VoucherService/domain, adapter phạm vi và cấu hình transaction.
- Các UC có xử lý trong source hiện tại. Lượt này kiểm nội dung, liên kết và kết xuất sơ đồ; chưa chạy lại API/test backend hoặc xác nhận trên môi trường triển khai.

Xuất lại sơ đồ bằng Java và PlantUML:

```powershell
java -jar <duong-dan-plantuml.jar> -charset UTF-8 -tsvg -nometadata "diagrams/*.puml"
```
