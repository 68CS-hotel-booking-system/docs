# UC-035 — Thiết lập danh mục loại phòng

[Mục lục module Hotel](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-035 |
| Mục tiêu | Tạo hoặc chỉnh loại phòng, sức chứa, giá cơ bản và trạng thái sử dụng để phục vụ bán phòng. |
| Tác nhân chính | Chủ khách sạn, Quản lý khách sạn |
| Điều kiện trước | Owner/Manager đúng hotel, không có ADMIN; không có hồ sơ PENDING. Riêng tạo mới còn yêu cầu vai trò toàn hệ thống HOTEL_OWNER. |
| Kết quả | Lưu loại phòng mới hoặc cấu hình đã cập nhật; dữ liệu booking cũ vẫn đọc snapshot. |

## Sơ đồ Use Case

![UML UC-035 — Thiết lập danh mục loại phòng](diagrams/UC-035-manage-room-types.svg)

[Nguồn PlantUML](diagrams/UC-035-manage-room-types.puml)

## Luồng chính

1. Người quản lý xem danh mục và chọn tạo mới hoặc chỉnh một loại phòng.
2. Hệ thống kiểm quyền hiệu lực của thao tác, phạm vi hotel và dữ liệu sức chứa/giá.
3. Hệ thống lưu loại phòng và trả kết quả cấu hình.

## Ngoại lệ và ràng buộc

- Manager chỉ có phân công không được tạo mới qua endpoint hiện tại; cần đồng thời HOTEL_OWNER. Manager thông thường vẫn được cập nhật. Admin qua được lớp quyền URL tạo mới nhưng bị requireEditableHotel từ chối.
- maxAdults≥1, maxChildren≥0, maxOccupancy≥1; từng giới hạn thành phần không vượt maxOccupancy. Giá cơ bản cấu hình không âm; giá bán hiệu lực vẫn phải dương.
- Tạo mới hiện khởi tạo basePrice=0 và maxOccupancy tối thiểu 2, không nhỏ hơn từng giới hạn thành phần. Cần cấu hình giá hợp lệ trước khi bán.
- Tắt active không xóa lịch sử; giá theo ngày/báo giá thuộc Pricing, tiện ích và ảnh được cấu hình qua các chức năng liên quan.

## Tham chiếu

- API: `GET /api/v1/management/hotels/{hotelId}/room-types`.
- API: `POST /api/v1/management/hotels/{hotelId}/room-types`.
- API: `PATCH /api/v1/management/hotels/{hotelId}/room-types/{roomTypeId}`.
- Quy tắc: `HT-01`, `HT-02`, `PR-05`, `PR-01` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `hotel/api/controller/ManagementRoomTypeController.java`, `hotel/application/usecase/impl/CreateRoomTypeService.java`, `hotel/application/usecase/impl/UpdateRoomTypeService.java`, `hotel/application/usecase/impl/HotelManagementAccess.java`, `hotel/domain/model/RoomType.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
