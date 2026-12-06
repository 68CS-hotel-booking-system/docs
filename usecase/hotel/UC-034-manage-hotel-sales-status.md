# UC-034 — Quản lý trạng thái mở bán khách sạn

[Mục lục module Hotel](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-034 |
| Mục tiêu | Tạm ngừng/mở lại việc nhận đơn, hoặc quản trị khóa/gỡ khóa bán khi cần. |
| Tác nhân chính | Chủ khách sạn, Quản lý khách sạn, Quản trị viên |
| Điều kiện trước | Có phiên hợp lệ và đúng phạm vi hotel; tạm ngừng/mở lại dành cho Owner/Manager/Admin; khóa/gỡ khóa chỉ Admin. |
| Kết quả | Lưu trạng thái và lịch sử tác nhân/lý do; thay đổi khả năng nhận đơn mới, không tự hủy booking cũ. |

## Sơ đồ Use Case

![UML UC-034 — Quản lý trạng thái mở bán khách sạn](diagrams/UC-034-manage-hotel-sales-status.svg)

[Nguồn PlantUML](diagrams/UC-034-manage-hotel-sales-status.puml)

## Luồng chính

1. Người có quyền chọn thao tác phù hợp trạng thái hiện tại và cung cấp lý do khi cần.
2. Hệ thống khóa hotel, kiểm quyền/chuyển trạng thái; khi mở lại kiểm điều kiện chuẩn bị mở bán.
3. Hệ thống lưu trạng thái cùng lịch sử và trả kết quả.

## Ngoại lệ và ràng buộc

- Tạm ngừng ACTIVE→SUSPENDED; mở lại chỉ SUSPENDED→ACTIVE. Không mở DRAFT lần đầu hoặc vượt qua LOCKED bằng resume.
- Khóa/gỡ khóa yêu cầu lý do, tối đa 500 ký tự; Owner/Manager không có quyền này.
- Gỡ khóa không tự về ACTIVE: khóa từ DRAFT thì về DRAFT, các trường hợp đã công khai về SUSPENDED để mở lại đúng quy trình.
- Receptionist không được thay trạng thái bán; ngừng bán/khóa không tự hoàn tiền hoặc hủy các đơn đã nhận.

## Tham chiếu

- API: `POST /api/v1/management/hotels/{hotelId}/suspend`.
- API: `POST /api/v1/management/hotels/{hotelId}/resume`.
- API: `POST /api/v1/admin/hotels/{hotelId}/lock`.
- API: `POST /api/v1/admin/hotels/{hotelId}/unlock`.
- Quy tắc: `HT-07`, `HT-08` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `hotel/api/controller/ManagementHotelStatusController.java`, `hotel/api/controller/AdminHotelStatusController.java`, `hotel/application/usecase/impl/SuspendHotelService.java`, `hotel/application/usecase/impl/ResumeHotelService.java`, `hotel/application/usecase/impl/LockHotelService.java`, `hotel/application/usecase/impl/UnlockHotelService.java`, `hotel/domain/model/Hotel.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
