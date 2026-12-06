# UC-038 — Tìm phòng và kiểm tra khả dụng

[Mục lục module Inventory](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-038 |
| Mục tiêu | Tìm khách sạn phù hợp và tra cứu loại phòng còn khả dụng cùng giá tham khảo cho kỳ ở. |
| Tác nhân chính | Người tìm phòng (xem [quy ước tác nhân](README.md#tác-nhân-và-quyền)). |
| Điều kiện trước | Không yêu cầu đăng nhập. Tra cứu khả dụng tại một hotel phải có ngày nhận/trả hợp lệ; tìm kiếm có thể bỏ cả hai ngày. |
| Kết quả | Trả danh sách khách sạn hoặc khả dụng theo loại phòng; chưa giữ phòng và chưa tạo booking. |

## Sơ đồ Use Case

![UML UC-038 — Tìm phòng và kiểm tra khả dụng](diagrams/UC-038-search-room-availability.svg)

[Nguồn PlantUML](diagrams/UC-038-search-room-availability.puml)

## Luồng chính

1. Người tìm phòng nhập địa phương, số khách, bộ lọc và kỳ ở khi cần.
2. Hệ thống tìm khách sạn phù hợp; khi có ngày, kiểm khả dụng và giá hợp lệ cho toàn kỳ ở.
3. Người dùng chọn hotel và tra cứu availability theo ngày, số phòng, người lớn/trẻ em để xem loại phòng và giá ước tính.

## Ngoại lệ và ràng buộc

- Ngày nghiệp vụ theo giờ Việt Nam; kỳ ở [checkIn, checkOut), từ 1 đến 30 đêm và không nhận từ quá khứ. Tìm kiếm phải truyền đủ cặp ngày hoặc bỏ cả hai; bộ lọc sai bị từ chối.
- Có ngày: cần phương án dùng phòng liên tục và giá dương mọi đêm. Không có ngày: chỉ lọc tĩnh; totalPrice=null, giá tham khảo có thể null khi base_price không hợp lệ và không lọc giá.
- Search đánh giá đề nghị cho một phòng với tổng guests; không thay cho kiểm đủ số phòng/người của báo giá Booking. Giá availability ước tính cho một phòng cả kỳ, không phải tổng tiền của quantity phòng.
- Không có kết quả hoặc available=false không phải lỗi giữ chỗ. Kết quả có thể thay đổi trước khi tạo booking; Booking/Pricing kiểm lại giá và năng lực dưới khóa.

## Tham chiếu

- API: `GET /api/v1/hotels/search`.
- API: `GET /api/v1/hotels/{hotelId}/availability`.
- Quy tắc: `PV-03`, `PV-05`, `IV-01`, `IV-02`, `PR-01` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `inventory/api/controller/HotelSearchController.java`, `inventory/api/controller/AvailabilityController.java`, `inventory/application/usecase/impl/SearchHotelsService.java`, `inventory/application/service/CheckAvailabilityService.java`, `inventory/infrastructure/persistence/adapter/JpaInventoryQueryAdapter.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
