# UC-061 — Quản lý voucher khách sạn

[Mục lục module Pricing](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-061 |
| Mục tiêu | Owner tạo mã giảm giá của hotel, theo dõi lượt dùng và bật/tắt chương trình. |
| Tác nhân chính | Chủ khách sạn (xem [quy ước tác nhân](README.md#tác-nhân-và-quyền)). |
| Điều kiện trước | Owner hiện tại hoạt động, đã xác minh email, có HOTEL_OWNER và không có ADMIN. Mã/voucher thuộc đúng hotel; thay enabled cần expectedVersion của voucher. |
| Kết quả | Tạo voucher enabled=true với điều khoản cố định; tra cứu trạng thái/lượt chiếm hoặc cập nhật enabled và version. Áp dụng mã cho khách qua báo giá/booking. |

## Sơ đồ Use Case

![UML UC-061 — Quản lý voucher khách sạn](diagrams/UC-061-manage-hotel-vouchers.svg)

[Nguồn PlantUML](diagrams/UC-061-manage-hotel-vouchers.puml)

## Luồng chính

1. Owner mở danh sách voucher, xem trạng thái và số lượt đang chiếm.
2. Owner nhập mã, tên, loại/mức giảm, giá trị đơn tối thiểu, thời hạn và giới hạn lượt để tạo; hoặc chọn bật/tắt voucher đã có cùng expectedVersion.
3. Hệ thống kiểm quyền Owner, dữ liệu và mã trùng/phạm vi; lưu chương trình hoặc trạng thái bật/tắt rồi trả kết quả.

## Ngoại lệ và ràng buộc

- Mã trim/chuyển chữ hoa, dài 3–30, chỉ A–Z/0–9/_/-, bắt đầu bằng chữ hoặc số; duy nhất trong hotel. Tên 1–100 ký tự sau trim; endsAt sau startsAt và còn ở tương lai khi tạo, usageLimit từ 1 đến 1.000.000.
- PERCENT là phần trăm nguyên 1–99 và có thể có maxDiscountAmount; FIXED là số tiền nguyên dương và không dùng trần riêng. minOrderAmount xét tiền phòng trước giảm; phần trăm làm tròn xuống đồng, áp trần và giảm tối đa roomAmount−1.
- Mỗi báo giá/booking dùng tối đa một mã cùng hotel. Hiệu lực theo startsAt≤now<endsAt, không theo ngày ở; occupiedUses gồm USED và RESERVED chưa hết hạn. Quote chỉ kiểm lượt; tạo booking mới giữ lượt, sau đó thanh toán/hủy xử lý vòng đời redemption.
- Chỉ được đổi enabled sau tạo, không sửa điều khoản hoặc xóa bằng controller hiện tại. Version voucher cũ trả xung đột; Admin/Manager/Receptionist không quản lý. Tắt mã không tự đổi snapshot hoặc hủy lượt đã giữ hợp lệ của booking cũ.

## Tham chiếu

- API: `GET /api/v1/management/hotels/{hotelId}/vouchers`.
- API: `POST /api/v1/management/hotels/{hotelId}/vouchers`.
- API: `PATCH /api/v1/management/hotels/{hotelId}/vouchers/{voucherId}`.
- Quy tắc: `VC-01`, `VC-02`, `VC-03`, `VC-04`, `VC-05`, `VC-06`, `VC-07`, `VC-08`, `VC-09`, `VC-10` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `pricing/voucher/api/controller/VoucherController.java`, `pricing/voucher/application/usecase/impl/VoucherService.java`, `pricing/voucher/domain/model/Voucher.java`, `pricing/voucher/application/result/VoucherResult.java`, `pricing/voucher/infrastructure/integration/VoucherAccessAdapter.java`, `pricing/voucher/infrastructure/persistence/repository/VoucherRedemptionJpaRepository.java`, `pricing/voucher/infrastructure/config/VoucherConfig.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
