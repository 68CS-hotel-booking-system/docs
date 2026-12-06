# UC-039 — Xem lịch phòng và lịch chặn

[Mục lục module Inventory](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-039 |
| Mục tiêu | Theo dõi phòng vật lý, lịch chặn, lịch gán và số phòng vận hành/đã giữ/còn lại theo ngày. |
| Tác nhân chính | Nhân sự vận hành (xem [quy ước tác nhân](README.md#tác-nhân-và-quyền)). |
| Điều kiện trước | Đã đăng nhập; là Admin, Owner hiện tại hoặc thành viên ACTIVE đúng khách sạn (Manager/Receptionist); dữ liệu thuộc đúng hotel. Có ngày đầu/cuối để xem lịch phòng; có thể lọc loại phòng. |
| Kết quả | Trả lịch theo loại phòng/phòng vật lý hoặc danh sách lịch chặn; không thay đổi tồn và phân công. |

## Sơ đồ Use Case

![UML UC-039 — Xem lịch phòng và lịch chặn](diagrams/UC-039-view-room-calendar.svg)

[Nguồn PlantUML](diagrams/UC-039-view-room-calendar.puml)

## Luồng chính

1. Nhân sự chọn khách sạn, khoảng ngày và loại phòng cần theo dõi.
2. Hệ thống kiểm quyền hotel, dữ liệu ngày và tập hợp phòng, lịch chặn ACTIVE, phân công đang hiệu lực cùng số lượng theo ngày.
3. Nhân sự xem chi tiết lịch hoặc lọc danh sách lịch chặn theo loại phòng/phòng/ngày.

## Ngoại lệ và ràng buộc

- Khoảng lịch phòng gồm cả ngày đầu và cuối; endDate không trước startDate. Code kiểm chênh lệch hai ngày tối đa 90, nên có thể trả 91 mốc ngày khi tính cả hai đầu.
- Lịch phòng hiện chỉ trả các loại phòng ACTIVE; loại phòng lọc không có/đã ngừng bán bị từ chối. Danh sách lịch chặn có thể giữ cả bản ghi RELEASED để tra cứu lịch sử.
- Tổng còn lại từng ngày không bảo đảm có một phòng liên tục suốt kỳ ở; phải dùng UC-038/báo giá để kiểm kỳ cụ thể. API trả Cache-Control: no-store.

## Tham chiếu

- API: `GET /api/v1/management/hotels/{hotelId}/room-calendar`.
- API: `GET /api/v1/management/hotels/{hotelId}/room-blocks`.
- Quy tắc: `PV-07`, `IV-01`, `IV-02`, `BL-03` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `inventory/api/controller/ManagementRoomBlockController.java`, `inventory/application/usecase/impl/GetRoomCalendarService.java`, `inventory/application/usecase/impl/ListRoomBlocksService.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
