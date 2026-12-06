# UC-036 — Thiết lập danh mục phòng vật lý

[Mục lục module Hotel](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-036 |
| Mục tiêu | Tạo phòng có số/tầng/loại phòng và cập nhật thông tin hoặc kỳ hoạt động của phòng. |
| Tác nhân chính | Chủ khách sạn, Quản lý khách sạn |
| Điều kiện trước | Owner/Manager đúng hotel, không có ADMIN khi ghi nội dung; không có hồ sơ PENDING. Tạo mới yêu cầu thêm HOTEL_OWNER và loại phòng đang hoạt động. |
| Kết quả | Lưu phòng mới hoặc thông tin/kỳ hoạt động đã sửa; ngừng phòng chỉ thành công khi vẫn phục vụ được các đơn liên quan. |

## Sơ đồ Use Case

![UML UC-036 — Thiết lập danh mục phòng vật lý](diagrams/UC-036-manage-physical-rooms.svg)

[Nguồn PlantUML](diagrams/UC-036-manage-physical-rooms.puml)

## Luồng chính

1. Người quản lý xem danh mục, chọn thêm phòng hoặc chỉnh số phòng/tầng/trạng thái hoạt động.
2. Hệ thống kiểm quyền, hotel/loại phòng, số phòng và khoảng khai thác.
3. Khi ngừng sử dụng, hệ thống khóa loại phòng và kiểm phương án phân bổ cho các booking đang chiếm năng lực.
4. Hệ thống lưu thay đổi hoặc rollback nếu làm mất khả năng phục vụ.

## Ngoại lệ và ràng buộc

- Tạo mới có cùng hạn chế quyền như UC-035: Manager cần thêm HOTEL_OWNER; Admin bị chặn ghi nội dung. Phòng không thuộc hotel hoặc số phòng trùng: từ chối.
- Ngày kết thúc khai thác nếu có phải sau bắt đầu. Tạo phòng mặc định bắt đầu tại now và readiness DIRTY khi không truyền.
- active=false đặt operationalUntil=now; active=true bỏ mốc kết thúc. Không cho ngừng phòng chưa tới thời điểm bắt đầu hoặc khiến thiếu phương án phục vụ.
- UC này tập trung danh mục/phạm vi khai thác. Trạng thái buồng phòng, gán phòng và check-in/out thuộc Inventory; trường status=maintenance của PATCH Hotel chỉ lưu DIRTY, không tự tạo room_block.

## Tham chiếu

- API: `GET /api/v1/management/hotels/{hotelId}/rooms`.
- API: `POST /api/v1/management/hotels/{hotelId}/rooms`.
- API: `PATCH /api/v1/management/hotels/{hotelId}/rooms/{roomId}`.
- Quy tắc: `HT-10`, `HT-08`, `IV-02` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `hotel/api/controller/ManagementRoomController.java`, `hotel/application/usecase/impl/CreateRoomService.java`, `hotel/application/usecase/impl/UpdateRoomService.java`, `hotel/application/usecase/impl/HotelManagementAccess.java`, `hotel/domain/model/Room.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
