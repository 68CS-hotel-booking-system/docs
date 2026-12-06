# UC-046 — Cập nhật trạng thái buồng phòng

[Mục lục module Inventory](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-046 |
| Mục tiêu | Ghi nhận phòng sẵn sàng bàn giao hoặc đang cần dọn để phục vụ việc nhận khách. |
| Tác nhân chính | Nhân sự vận hành (xem [quy ước tác nhân](README.md#tác-nhân-và-quyền)). |
| Điều kiện trước | Đã đăng nhập; là Admin, Owner hiện tại hoặc thành viên ACTIVE đúng khách sạn (Manager/Receptionist); dữ liệu thuộc đúng hotel. Có mã phòng vật lý và trạng thái READY hoặc DIRTY. |
| Kết quả | Lưu readiness cùng người/thời điểm cập nhật; không thay đổi lịch chặn hoặc kỳ khai thác. |

## Sơ đồ Use Case

![UML UC-046 — Cập nhật trạng thái buồng phòng](diagrams/UC-046-update-room-readiness.svg)

[Nguồn PlantUML](diagrams/UC-046-update-room-readiness.puml)

## Luồng chính

1. Nhân sự xác nhận tình trạng thực tế của phòng sau vệ sinh hoặc kiểm tra.
2. Nhân sự gửi READY hoặc DIRTY; hệ thống chuẩn hóa và kiểm quyền/phòng thuộc hotel.
3. Hệ thống lưu trạng thái và trả thông tin phòng; check-in sử dụng readiness hiện tại.

## Ngoại lệ và ràng buộc

- Chỉ nhận READY/DIRTY sau khi bỏ khoảng trắng và chuyển chữ hoa; trống/giá trị khác bị từ chối. Sai hotel hoặc phòng không tồn tại: không cập nhật.
- DIRTY không đồng nghĩa hết phòng cho mọi ngày tương lai; READY không xóa lịch chặn, lịch gán hoặc tự đổi booking sang CHECKED_IN.
- Không có vai trò Housekeeper riêng trong quyền hiện tại. Nếu cần ngừng bán phòng theo ngày, dùng UC-040; không dùng readiness thay lịch bảo trì.

## Tham chiếu

- API: `PATCH /api/v1/management/hotels/{hotelId}/rooms/{roomId}/readiness`.
- Quy tắc: `IV-09`, `BL-01`, `PV-07` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `inventory/api/controller/ManagementStayOperationController.java`, `inventory/application/usecase/impl/UpdateRoomReadinessService.java`, `inventory/infrastructure/integration/HotelCatalogAdapter.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
