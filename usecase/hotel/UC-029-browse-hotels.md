# UC-029 — Tra cứu và xem thông tin khách sạn

[Mục lục module Hotel](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-029 |
| Mục tiêu | Tìm khách sạn theo địa phương/từ khóa và xem thông tin, chính sách, loại phòng cùng tiện ích công khai. |
| Tác nhân chính | Người xem |
| Điều kiện trước | Không yêu cầu đăng nhập; khách sạn phải thỏa điều kiện công khai tương ứng của endpoint. |
| Kết quả | Trả danh sách hoặc thông tin công khai để người xem lựa chọn; không giữ phòng hoặc tạo đơn. |

## Sơ đồ Use Case

![UML UC-029 — Tra cứu và xem thông tin khách sạn](diagrams/UC-029-browse-hotels.svg)

[Nguồn PlantUML](diagrams/UC-029-browse-hotels.puml)

## Luồng chính

1. Người xem chọn địa phương/từ khóa và mở danh sách khách sạn.
2. Hệ thống trả danh sách phân trang của hotel ACTIVE có hợp đồng hiệu lực phù hợp.
3. Người xem mở hotel; hệ thống trả chi tiết và các loại phòng đang hoạt động cùng tiện ích.

## Ngoại lệ và ràng buộc

- Hotel không ACTIVE hoặc không tồn tại: không trả chi tiết; danh sách có thể rỗng.
- Chi tiết hotel ACTIVE vẫn có thể xem khi hết hợp đồng, với acceptingBookings=false. Xem thông tin hoặc loại phòng không bảo đảm còn phòng/giá bán cho kỳ ở.
- Từ khóa danh sách tối đa 100 ký tự. Tìm theo kỳ ở, kiểm khả dụng và báo giá là các chức năng phối hợp Inventory/Pricing, không được coi đã thực hiện khi xem danh mục.

## Tham chiếu

- API: `GET /api/v1/hotels`.
- API: `GET /api/v1/hotels/{hotelId}`.
- API: `GET /api/v1/hotels/{hotelId}/room-types`.
- Quy tắc: `HT-05`, `HT-09` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `hotel/api/controller/PublicHotelController.java`, `hotel/application/usecase/impl/ListPublicHotelsService.java`, `hotel/application/usecase/impl/GetPublicHotelService.java`, `hotel/application/usecase/impl/ListPublicRoomTypesService.java`, `hotel/infrastructure/persistence/adapter/JpaHotelRepositoryAdapter.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
