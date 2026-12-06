# UC-060 — Báo giá kỳ lưu trú

[Mục lục module Pricing](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-060 |
| Mục tiêu | Tính tiền theo đêm cho các loại phòng/số lượng, kiểm sức chứa và áp mã voucher hợp lệ nếu có trước khi đặt. |
| Tác nhân chính | Người tìm phòng (xem [quy ước tác nhân](README.md#tác-nhân-và-quyền)). |
| Điều kiện trước | Không yêu cầu đăng nhập. Hotel ACTIVE; mỗi loại phòng ACTIVE và thuộc hotel; kỳ ở hợp lệ, danh sách hạng mục không rỗng và mỗi đêm có giá bán dương. |
| Kết quả | Trả giá từng đêm, tiền phòng từng hạng mục, tổng trước/sau giảm và giờ/chính sách tham khảo; không tạo booking, giữ phòng hoặc giữ lượt voucher. |

## Sơ đồ Use Case

![UML UC-060 — Báo giá kỳ lưu trú](diagrams/UC-060-calculate-stay-quote.svg)

[Nguồn PlantUML](diagrams/UC-060-calculate-stay-quote.puml)

## Luồng chính

1. Người tìm phòng gửi checkIn/checkOut và các items gồm roomTypeId, quantity, tổng adults/children của hạng mục; có thể thêm giờ dự kiến và voucherCode.
2. Hệ thống kiểm kỳ ở, hotel/loại phòng và sức chứa theo số lượng; xác định giá riêng hoặc giá cơ bản cho từng đêm.
3. Hệ thống tính tiền mỗi hạng mục = quantity × tổng đơn giá các đêm, cộng tiền phòng và trừ một voucher hợp lệ ở mức toàn báo giá nếu được gửi.
4. Hệ thống trả báo giá; khi khách tạo booking, Booking tính lại giá và giữ tồn theo quy trình riêng.

## Ngoại lệ và ràng buộc

- Kỳ ở [checkIn, checkOut), từ 1 đến 30 đêm, ngày nhận không trong quá khứ theo giờ Việt Nam. Hotel/loại phòng không phù hợp hoặc có đêm chưa có giá dương: không trả báo giá thành công.
- Với Q phòng: Q≥1, adults≥Q, children≥0; adults≤Q×maxAdults, children≤Q×maxChildren và tổng khách≤Q×maxOccupancy. Số người trong items là tổng của hạng mục, không phải số người mỗi phòng.
- Phụ thu nhận sớm/trả muộn/thêm người hiện bằng 0; giờ dự kiến chỉ là ghi chú, không đổi số đêm hoặc tự bảo đảm dịch vụ đó. Mã sai, tắt/chưa tới/hết hạn, hết lượt hoặc chưa đạt minOrderAmount thì từ chối áp dụng, không âm thầm bỏ mã.
- Luồng quote không kiểm tồn phòng hay hợp đồng nhận đơn. Báo giá thành công chưa bảo đảm đặt được; Inventory kiểm khả dụng, Booking kiểm lại giá/phòng/hợp đồng. quotedTotalAmount gửi khi tạo booking lệch tổng tính lại thì có thể trả PRICE_CHANGED.

## Tham chiếu

- API: `POST /api/v1/hotels/{hotelId}/quote`.
- Quy tắc: `PV-03`, `PV-05`, `PR-01`, `PR-02`, `PR-03`, `PR-04`, `PR-06`, `PR-07`, `PR-08`, `VC-04`, `VC-05` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `pricing/api/controller/PublicQuoteController.java`, `pricing/api/dto/request/CalculateStayQuoteRequest.java`, `pricing/application/usecase/impl/CalculateStayQuoteService.java`, `pricing/domain/service/NightlyPriceResolver.java`, `pricing/infrastructure/config/PricingConfig.java`, `pricing/infrastructure/integration/PricingHotelAdapter.java`, `pricing/voucher/application/usecase/impl/VoucherService.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
