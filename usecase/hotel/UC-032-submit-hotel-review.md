# UC-032 — Gửi hồ sơ khách sạn để xét duyệt

[Mục lục module Hotel](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-032 |
| Mục tiêu | Đề nghị quản trị viên xét duyệt công khai khách sạn lần đầu. |
| Tác nhân chính | Chủ khách sạn |
| Điều kiện trước | Owner hiện tại hoạt động, đã xác minh, có HOTEL_OWNER và không có ADMIN; hotel DRAFT, đủ điều kiện chuẩn bị mở bán và có expectedVersion hiện tại. |
| Kết quả | Có hồ sơ PENDING với snapshot dữ liệu/ảnh; hotel vẫn DRAFT và chưa tự được công khai. |

## Sơ đồ Use Case

![UML UC-032 — Gửi hồ sơ khách sạn để xét duyệt](diagrams/UC-032-submit-hotel-review.svg)

[Nguồn PlantUML](diagrams/UC-032-submit-hotel-review.puml)

## Luồng chính

1. Owner hoàn thiện tên, địa chỉ, liên hệ, loại phòng hợp lệ và ít nhất một phòng vật lý đang khai thác.
2. Owner gửi yêu cầu duyệt với expectedVersion.
3. Hệ thống khóa hotel, kiểm điều kiện và hồ sơ đang chờ, rồi lưu snapshot cùng các ảnh tham chiếu.

## Ngoại lệ và ràng buộc

- Mỗi hotel chỉ một hồ sơ PENDING; đang chờ thì các luồng sửa nội dung liên quan bị chặn.
- Sai phiên bản, chưa đủ dữ liệu/phòng hoặc trạng thái không phải DRAFT: không tạo hồ sơ.
- Manager/Admin không gửi hồ sơ thay Owner. Đủ điều kiện hồ sơ không tự chứng minh có giá bán, hợp đồng hiệu lực và phòng trống cho mọi kỳ ở.

## Tham chiếu

- API: `POST /api/v1/management/hotels/{hotelId}/review-requests`.
- Quy tắc: `HT-03`, `HT-04`, `HT-06` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `hotel/api/controller/HotelReviewController.java`, `hotel/application/usecase/impl/HotelReviewService.java`, `hotel/domain/service/HotelPublishReadiness.java`, `hotel/domain/model/HotelReviewRequest.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
