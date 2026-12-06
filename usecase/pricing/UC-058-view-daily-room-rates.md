# UC-058 — Xem bảng giá phòng theo ngày

[Mục lục module Pricing](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-058 |
| Mục tiêu | Xem giá riêng và giá hiệu lực từng ngày của loại phòng để chuẩn bị/cập nhật giá bán. |
| Tác nhân chính | Chủ khách sạn, Quản lý khách sạn, Quản trị viên (xem [quy ước tác nhân](README.md#tác-nhân-và-quyền)). |
| Điều kiện trước | Đã đăng nhập; là Admin, Owner hiện tại hoặc Manager ACTIVE đúng hotel. Hotel không LOCKED; loại phòng ACTIVE và thuộc hotel. Có startDate/endDate hợp lệ; đọc giá không yêu cầu kỳ tra cứu phải ở tương lai. |
| Kết quả | Trả từng mốc ngày với price, hasRate, effectivePrice, source và thời điểm cập nhật giá riêng khi hợp lệ; không tạo thêm bản ghi giá. |

## Sơ đồ Use Case

![UML UC-058 — Xem bảng giá phòng theo ngày](diagrams/UC-058-view-daily-room-rates.svg)

[Nguồn PlantUML](diagrams/UC-058-view-daily-room-rates.puml)

## Luồng chính

1. Người quản lý chọn hotel, loại phòng và khoảng ngày cần xem.
2. Hệ thống kiểm quyền, trạng thái hotel/loại phòng và đọc các giá riêng đã có trong khoảng.
3. Hệ thống trả đủ các ngày, chọn giá riêng nếu có, nếu không thì giá cơ bản và cho biết nguồn RATE/BASE/NONE.

## Ngoại lệ và ràng buộc

- Receptionist bị từ chối 403; người ngoài/hotel không tồn tại trả 404. DRAFT/SUSPENDED vẫn được chuẩn bị giá; LOCKED chặn cả đọc và ghi giá, kể cả Admin.
- Khoảng đọc [startDate, endDate] tính cả hai đầu; endDate không trước startDate. Code kiểm chênh lệch tối đa 90 ngày, nên có thể trả 91 mốc ngày.
- hasRate cho biết có giá riêng hợp lệ, không có nghĩa ngày không bán được nếu false. Chỉ thiếu giá riêng mới dùng base_price; giá riêng có nhưng không dương không được che bằng giá cơ bản, source=NONE và effectivePrice=null.
- Giá hiệu lực không bảo đảm còn phòng hoặc khách được nhận sớm/trả muộn. Thay giá cơ bản là cập nhật loại phòng ở module Hotel; UC này chỉ đọc.

## Tham chiếu

- API: `GET /api/v1/management/hotels/{hotelId}/room-types/{roomTypeId}/rates`.
- Quy tắc: `PR-01`, `PV-07` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `pricing/api/controller/ManagementRateController.java`, `pricing/application/service/GetRoomRatesService.java`, `pricing/application/service/PricingManagementAccess.java`, `pricing/domain/model/DailyRate.java`, `pricing/domain/service/NightlyPriceResolver.java`, `pricing/infrastructure/integration/PricingHotelAdapter.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
