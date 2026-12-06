# UC-056 — Quản lý hợp đồng hoa hồng

[Mục lục module Payment](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-056 |
| Mục tiêu | Admin thiết lập/vận hành hợp đồng hoa hồng; Owner hiện tại tra cứu các thỏa thuận của khách sạn mình. |
| Tác nhân chính | Quản trị viên, Chủ khách sạn (xem [quy ước tác nhân](README.md#tác-nhân-và-quyền)). |
| Điều kiện trước | Đã đăng nhập. Các lệnh tạo/kích hoạt/chấm dứt/gia hạn yêu cầu ADMIN ở controller; đọc hợp đồng yêu cầu Admin hoặc đúng Owner hiện tại của hotel. |
| Kết quả | Có hợp đồng/thay đổi trạng thái hợp lệ hoặc hợp đồng kế tiếp có liên kết gia hạn; điều khoản cũ và snapshot booking trước giữ nguyên. |

## Sơ đồ Use Case

![UML UC-056 — Quản lý hợp đồng hoa hồng](diagrams/UC-056-manage-hotel-contracts.svg)

[Nguồn PlantUML](diagrams/UC-056-manage-hotel-contracts.puml)

## Luồng chính

1. Admin hoặc Owner xem hợp đồng hotel, lọc trạng thái và phân trang; Owner dừng ở thao tác tra cứu.
2. Admin nhập hợp đồng mới hoặc chọn kích hoạt, chấm dứt, gia hạn một hợp đồng hiện có.
3. Hệ thống kiểm hotel/Owner, tỷ lệ/kỳ hiệu lực và trạng thái; ngăn hợp đồng ACTIVE chồng kỳ tại cùng hotel.
4. Hệ thống lưu thay đổi; gia hạn tạo hợp đồng kế tiếp và liên kết với bản gốc, không sửa đè điều khoản đã ký.

## Ngoại lệ và ràng buộc

- Owner hợp đồng mới phải khớp Owner hotel; tỷ lệ 0–100%, tối đa hai chữ số thập phân; căn cứ cho hợp đồng mới là AFTER_DISCOUNT. startsAt<endsAt và endsAt còn trong tương lai.
- Tạo chỉ DRAFT hoặc ACTIVE (mặc định DRAFT); kích hoạt chỉ DRAFT chưa hết hạn; chấm dứt chỉ DRAFT/ACTIVE. ACTIVE không đồng nghĩa đang hiệu lực nếu kỳ bắt đầu còn ở tương lai.
- Không gia hạn bản DRAFT; hợp đồng kế tiếp bắt đầu từ hoặc sau endsAt của bản gốc. Không có API sửa điều khoản hợp đồng cũ. Owner/Manager/Receptionist không được thực hiện lệnh ghi hợp đồng.
- Đọc danh sách diễn giải ACTIVE đã hết hạn thành EXPIRED. Mã hợp đồng mới tự sinh HD-năm-số thứ tự; không yêu cầu số liên tiếp. Booking cũ giữ snapshot, còn booking mới cần hợp đồng hiệu lực ACTIVE và đúng căn cứ.

## Tham chiếu

- API: `GET /api/v1/finance/hotels/{hotelId}/contracts`.
- API: `POST /api/v1/admin/hotels/{hotelId}/contracts`.
- API: `POST /api/v1/admin/hotels/{hotelId}/contracts/{contractId}/activate`.
- API: `POST /api/v1/admin/hotels/{hotelId}/contracts/{contractId}/terminate`.
- API: `POST /api/v1/admin/hotels/{hotelId}/contracts/{contractId}/renewals`.
- Quy tắc: `FN-01`, `FN-02`, `FN-03`, `FN-04`, `FN-05`, `FN-10` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `payment/api/controller/AdminContractController.java`, `payment/api/controller/FinanceContractController.java`, `payment/application/service/CreateContractService.java`, `payment/application/service/GetContractsService.java`, `payment/application/usecase/impl/ActivateContractService.java`, `payment/application/usecase/impl/TerminateContractService.java`, `payment/application/usecase/impl/RenewContractService.java`, `payment/domain/model/HotelContract.java`, `payment/infrastructure/config/PaymentConfig.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
