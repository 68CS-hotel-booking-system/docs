# UC-037 — Phân công và thu hồi nhân sự khách sạn

[Mục lục module Hotel](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-037 |
| Mục tiêu | Cấp hoặc thu hồi phân công vận hành của tài khoản tại từng hotel. |
| Tác nhân chính | Chủ khách sạn, Quản lý khách sạn |
| Điều kiện trước | Người thao tác hoạt động, đã xác minh, là Owner hoặc Manager của hotel và không có ADMIN; tài khoản đích/phân công đáp ứng điều kiện của thao tác. |
| Kết quả | Lưu phân công ACTIVE/REVOKED theo hotel và phiên bản cập nhật; quyền vận hành được kiểm theo phân công hiện tại. |

## Sơ đồ Use Case

![UML UC-037 — Phân công và thu hồi nhân sự khách sạn](diagrams/UC-037-manage-hotel-members.svg)

[Nguồn PlantUML](diagrams/UC-037-manage-hotel-members.puml)

## Luồng chính

1. Người quản lý xem nhân sự của hotel, nhập email/vai trò để phân công hoặc chọn phân công cần đổi trạng thái.
2. Hệ thống kiểm quyền người thao tác, tài khoản đích và các phân công đang hoạt động.
3. Hệ thống tạo/kích hoạt lại phân công hoặc cập nhật ACTIVE/REVOKED theo expectedVersion, rồi trả kết quả.

## Ngoại lệ và ràng buộc

- Owner phân công Manager hoặc Receptionist; Manager chỉ phân công/quản lý Receptionist, không quản lý Manager khác hoặc tự sửa mình. Admin/Receptionist không quản lý nhân sự.
- Khi thêm: tài khoản đích phải hoạt động, đã xác minh; không là Owner hotel, chính người thao tác hoặc có ADMIN. Một tài khoản tối đa một phân công ACTIVE tại cùng hotel.
- Thêm lại cùng vai trò đã thu hồi kích hoạt bản ghi cũ. Đổi vai trò bằng thu hồi rồi phân công vai trò khác; đổi trạng thái cần expectedVersion, lệch trả HOTEL_MEMBER_VERSION_CONFLICT.
- Vai trò này nằm trong hotel_members; không phải cấp HOTEL_MANAGER/RECEPTIONIST thành vai trò toàn hệ thống qua module Auth.

## Tham chiếu

- API: `GET /api/v1/management/staff-hotels`.
- API: `GET /api/v1/management/hotels/{hotelId}/members`.
- API: `POST /api/v1/management/hotels/{hotelId}/members`.
- API: `PATCH /api/v1/management/hotels/{hotelId}/members/{memberId}`.
- Quy tắc: `ST-01`, `ST-02`, `ST-03`, `ST-04`, `ST-05` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `hotel/api/controller/HotelStaffController.java`, `hotel/application/usecase/impl/HotelStaffService.java`, `hotel/infrastructure/persistence/adapter/JdbcHotelMemberStore.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
