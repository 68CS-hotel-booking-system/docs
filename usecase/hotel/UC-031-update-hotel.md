# UC-031 — Cập nhật thông tin và chính sách khách sạn

[Mục lục module Hotel](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-031 |
| Mục tiêu | Hoàn thiện hoặc cập nhật hồ sơ khách sạn, thông tin liên hệ, giờ chuẩn và chính sách hủy cho đơn mới. |
| Tác nhân chính | Chủ khách sạn, Quản lý khách sạn |
| Điều kiện trước | Có phiên hợp lệ; là Owner hiện tại hoặc Manager ACTIVE đúng hotel, không có ADMIN; không có hồ sơ PENDING; có version đã đọc. |
| Kết quả | Lưu thông tin hợp lệ với version mới; giữ nguyên các snapshot của booking cũ. |

## Sơ đồ Use Case

![UML UC-031 — Cập nhật thông tin và chính sách khách sạn](diagrams/UC-031-update-hotel.svg)

[Nguồn PlantUML](diagrams/UC-031-update-hotel.puml)

## Luồng chính

1. Người quản lý mở hồ sơ và đọc version hiện tại.
2. Người quản lý sửa các thông tin/chính sách được hỗ trợ rồi gửi version.
3. Hệ thống kiểm quyền, tình trạng hồ sơ duyệt, dữ liệu và phiên bản rồi lưu thay đổi.

## Ngoại lệ và ràng buộc

- Admin không sửa nội dung thay Owner; Receptionist không được sửa. Ngoài phạm vi hoặc không tồn tại: trả lỗi tương ứng.
- Có hồ sơ PENDING: REVIEW_PENDING; version cũ: CONCURRENT_UPDATE. Body chỉ có version không đủ dữ liệu cập nhật.
- Trường thông tin cơ bản không gửi/null được giữ; chuỗi rỗng không phải lệnh xóa. Cấu hình hủy được kiểm theo FLEXIBLE/MODERATE/NON_REFUNDABLE; tham số bỏ trống trong nhóm chính sách có thể lấy mặc định của loại đó.
- Không đổi Owner, slug hoặc trạng thái mở bán bằng request sửa hồ sơ này.

## Tham chiếu

- API: `GET /api/v1/management/hotels/{hotelId}`.
- API: `PATCH /api/v1/management/hotels/{hotelId}`.
- Quy tắc: `HT-06`, `HT-07`, `PV-08` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `hotel/api/controller/ManagementHotelController.java`, `hotel/application/usecase/impl/UpdateHotelService.java`, `hotel/application/usecase/impl/HotelManagementAccess.java`, `hotel/domain/model/Hotel.java`, `hotel/domain/model/CancellationPolicy.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
