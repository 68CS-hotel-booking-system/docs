# UC-033 — Xét duyệt hồ sơ mở bán khách sạn

[Mục lục module Hotel](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-033 |
| Mục tiêu | Kiểm tra hồ sơ đã gửi và quyết định duyệt công khai hoặc từ chối có lý do. |
| Tác nhân chính | Quản trị viên |
| Điều kiện trước | Admin hoạt động, đã xác minh; hồ sơ PENDING, hotel DRAFT; có expectedVersion của hồ sơ. |
| Kết quả | Duyệt: hồ sơ APPROVED và hotel ACTIVE trong cùng transaction. Từ chối: hồ sơ REJECTED, hotel giữ DRAFT để Owner sửa/gửi lại. |

## Sơ đồ Use Case

![UML UC-033 — Xét duyệt hồ sơ mở bán khách sạn](diagrams/UC-033-review-hotel-publication.svg)

[Nguồn PlantUML](diagrams/UC-033-review-hotel-publication.puml)

## Luồng chính

1. Admin xem danh sách hồ sơ và mở snapshot cần xét duyệt.
2. Admin chọn duyệt hoặc nhập lý do từ chối, gửi expectedVersion.
3. Hệ thống kiểm quyền, trạng thái/phiên bản; khi duyệt kiểm lại điều kiện chuẩn bị mở bán rồi lưu quyết định và thay đổi liên quan.

## Ngoại lệ và ràng buộc

- Hồ sơ đã quyết định hoặc version cũ: từ chối cập nhật; không sửa lại quyết định cũ qua luồng này.
- Từ chối bắt buộc lý do; không đủ điều kiện mở bán thì không duyệt.
- API approve theo hotel là đường tương thích, vẫn yêu cầu hồ sơ PENDING. Hotel ACTIVE còn phải có hợp đồng hiệu lực phù hợp và đáp ứng giá/khả dụng để nhận booking mới.

## Tham chiếu

- API: `GET /api/v1/admin/hotel-review-requests`.
- API: `GET /api/v1/hotel-review-requests/{requestId}`.
- API: `POST /api/v1/admin/hotel-review-requests/{requestId}/approve`.
- API: `POST /api/v1/admin/hotel-review-requests/{requestId}/reject`.
- API: `PATCH /api/v1/management/hotels/{hotelId}/approve`.
- Quy tắc: `HT-03`, `HT-05`, `HT-09` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `hotel/api/controller/HotelReviewController.java`, `hotel/api/controller/AdminHotelController.java`, `hotel/application/usecase/impl/HotelReviewService.java`, `hotel/application/usecase/impl/HotelSalesLifecycle.java`, `hotel/domain/model/HotelReviewRequest.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
