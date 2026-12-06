# UC-040 — Quản lý lịch chặn phòng

[Mục lục module Inventory](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-040 |
| Mục tiêu | Tạo, điều chỉnh hoặc giải phóng lịch ngừng bán của một phòng vật lý có lý do. |
| Tác nhân chính | Người quản lý lịch chặn (xem [quy ước tác nhân](README.md#tác-nhân-và-quyền)). |
| Điều kiện trước | Đã đăng nhập, có một quyền URL ADMIN/HOTEL_OWNER/HOTEL_MANAGER và qua kiểm tra phạm vi hotel (Admin hoặc Owner/thành viên ACTIVE). Tạo mới còn yêu cầu hotel/loại phòng đang hoạt động. |
| Kết quả | Tạo/sửa lịch ACTIVE hợp lệ hoặc đổi sang RELEASED; lưu người thao tác, thời điểm và lý do. |

## Sơ đồ Use Case

![UML UC-040 — Quản lý lịch chặn phòng](diagrams/UC-040-manage-room-blocks.svg)

[Nguồn PlantUML](diagrams/UC-040-manage-room-blocks.puml)

## Luồng chính

1. Người quản lý chọn phòng/ngày/lý do để tạo, hoặc mở lịch đã có để sửa hay giải phóng.
2. Hệ thống kiểm quyền; khi tạo/sửa kiểm ngày, chồng lấn và phương án phục vụ các giữ chỗ/đơn đã xác nhận.
3. Hệ thống lưu thay đổi; giải phóng giữ bản ghi lịch sử và ngừng hiệu lực chặn.

## Ngoại lệ và ràng buộc

- Lịch chặn [startDate, endDate] tính cả hai đầu, gắn một phòng; hai ngày bằng nhau chặn một đêm. Tạo không cho ngày đầu quá khứ, phòng đã ngừng phục vụ, trùng lịch ACTIVE hoặc làm mất phương án phục vụ.
- Sửa lịch đang diễn ra giữ nguyên ngày bắt đầu đã qua và không lùi ngày cuối về quá khứ; không đổi phòng qua API sửa. Lịch RELEASED không sửa tiếp; tạo/sửa/giải phóng đều cần lý do.
- Giải phóng lặp trả bản ghi đã RELEASED, không giải phóng thêm lần nữa. Manager chỉ có vai trò trong hotel_members chưa tự có authority HOTEL_MANAGER để qua controller; quyền vận hành không tự cấp quyền ghi lịch chặn.

## Tham chiếu

- API: `POST /api/v1/management/hotels/{hotelId}/room-blocks`.
- API: `PATCH /api/v1/management/hotels/{hotelId}/room-blocks/{blockId}`.
- API: `POST /api/v1/management/hotels/{hotelId}/room-blocks/{blockId}/release`.
- Quy tắc: `BL-01`, `BL-02`, `BL-03`, `BL-04`, `IV-02`, `IV-04` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `inventory/api/controller/ManagementRoomBlockController.java`, `inventory/application/usecase/impl/CreateRoomBlockService.java`, `inventory/application/usecase/impl/UpdateRoomBlockService.java`, `inventory/application/usecase/impl/ReleaseRoomBlockService.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
