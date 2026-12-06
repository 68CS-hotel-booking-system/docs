# UC-059 — Thiết lập giá phòng theo ngày

[Mục lục module Pricing](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-059 |
| Mục tiêu | Đặt hoặc thay giá riêng cho một ngày hay một dải ngày liên tục của loại phòng. |
| Tác nhân chính | Chủ khách sạn, Quản lý khách sạn, Quản trị viên (xem [quy ước tác nhân](README.md#tác-nhân-và-quyền)). |
| Điều kiện trước | Đã đăng nhập; là Admin, Owner hiện tại hoặc Manager ACTIVE đúng hotel. Hotel không LOCKED; loại phòng ACTIVE và thuộc hotel. startDate không trước ngày nghiệp vụ hiện tại, amount là số nguyên dương; endDateExclusive nếu gửi phải sau startDate. |
| Kết quả | Các ngày được chọn có giá riêng mới, người/thời điểm cập nhật; trả bảng giá đã lưu. Các ngày ngoài dải và snapshot booking cũ giữ nguyên. |

## Sơ đồ Use Case

![UML UC-059 — Thiết lập giá phòng theo ngày](diagrams/UC-059-set-daily-room-rates.svg)

[Nguồn PlantUML](diagrams/UC-059-set-daily-room-rates.puml)

## Luồng chính

1. Người quản lý chọn loại phòng, ngày bắt đầu, ngày cuối loại trừ nếu đặt theo dải và đơn giá áp dụng chung.
2. Hệ thống kiểm ngày, amount, quyền quản lý và loại phòng; đọc giá đang có để giữ createdAt của bản ghi cũ.
3. Hệ thống thêm hoặc cập nhật giá từng ngày trong một transaction; trả các ngày vừa ghi với nguồn RATE.

## Ngoại lệ và ràng buộc

- Bỏ endDateExclusive thì chỉ đặt cho startDate. Có ngày cuối thì áp dụng [startDate, endDateExclusive); response endDate là ngày cuối thực sự được cập nhật, tức endDateExclusive−1.
- Giá không dương, ngày quá khứ hoặc dải sai: từ chối. Giới hạn hiện kiểm chênh lệch từ ngày đầu đến ngày cuối thực tế tối đa 365; tính cả hai đầu có thể ghi 366 ngày.
- DRAFT/SUSPENDED được thiết lập; LOCKED bị chặn. Manager đủ quyền theo phân công đúng hotel, không cần thêm HOTEL_OWNER ở controller; Receptionist không được đặt giá. Cả lô ghi cùng transaction, lỗi thì rollback.
- currency bỏ trống mặc định VND và được chuẩn hóa chữ hoa; báo giá/thanh toán hiện dùng VND. API giá ngày không có expectedVersion hoặc lệnh xóa giá riêng; không dùng amount=0 làm cách xóa hay khóa bán phòng.

## Tham chiếu

- API: `PUT /api/v1/management/hotels/{hotelId}/room-types/{roomTypeId}/rates`.
- Quy tắc: `PR-01`, `PV-04`, `PV-08` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `pricing/api/controller/ManagementRateController.java`, `pricing/api/dto/request/SetRoomRatesRequest.java`, `pricing/application/service/SetRoomRatesService.java`, `pricing/application/service/PricingManagementAccess.java`, `pricing/infrastructure/config/PricingConfig.java`, `pricing/infrastructure/persistence/adapter/JpaRoomRateRepositoryAdapter.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
