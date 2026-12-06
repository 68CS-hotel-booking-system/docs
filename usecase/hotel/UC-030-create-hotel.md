# UC-030 — Tạo hồ sơ khách sạn

[Mục lục module Hotel](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-030 |
| Mục tiêu | Khởi tạo khách sạn ở trạng thái bản nháp để chuẩn bị nội dung và gửi duyệt. |
| Tác nhân chính | Chủ khách sạn, Quản trị viên |
| Điều kiện trước | Tài khoản hoạt động, đã xác minh email; Owner tự tạo cho mình hoặc Admin chỉ định Owner hợp lệ; địa phương tồn tại. |
| Kết quả | Có hotel DRAFT, Owner và slug được xác định; chưa công khai hoặc nhận booking chỉ nhờ tạo hồ sơ. |

## Sơ đồ Use Case

![UML UC-030 — Tạo hồ sơ khách sạn](diagrams/UC-030-create-hotel.svg)

[Nguồn PlantUML](diagrams/UC-030-create-hotel.puml)

## Luồng chính

1. Người tạo nhập thông tin khách sạn và chọn địa phương; Admin chỉ định Owner khi tạo cho người khác.
2. Hệ thống kiểm tài khoản, Owner, dữ liệu và ít nhất một kênh liên hệ điện thoại/email.
3. Hệ thống tạo hotel DRAFT với slug duy nhất, giờ nhận/trả và chính sách hủy mặc định rồi trả kết quả.

## Ngoại lệ và ràng buộc

- Owner đích phải hoạt động, đã xác minh và có HOTEL_OWNER. Người không phải Admin không được chỉ định Owner khác.
- Admin chỉ có ADMIN không được mặc định làm Owner khi bỏ ownerId; luồng tự tạo yêu cầu HOTEL_OWNER.
- Tên, địa chỉ, liên hệ hoặc địa phương sai: từ chối; tạo hồ sơ không tự duyệt hoặc tự tạo hợp đồng.

## Tham chiếu

- API: `POST /api/v1/management/hotels`.
- Quy tắc: `HT-01`, `HT-02` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `hotel/api/controller/AdminHotelController.java`, `hotel/application/usecase/impl/CreateHotelService.java`, `hotel/domain/model/Hotel.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
