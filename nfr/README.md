# Yêu cầu phi chức năng

Bộ tài liệu xác định chất lượng cần nghiệm thu cho đồ án StayHub. Đối chiếu source mới nhất ngày **07/12/2026**; backend `7de8d7d` (PR #50), frontend `562aeb8` (PR #47), infrastructure `5cf0768`.

## Cấu trúc và cách đọc

| Tài liệu | Mục đích |
| --- | --- |
| [non-functional-requirements.md](non-functional-requirements.md) | 20 NFR có mục tiêu đo được, mức ưu tiên, vai trò phụ trách, cách đo/hướng đáp ứng và truy vết. |
| [verification-plan.md](verification-plan.md) | Môi trường, dữ liệu, tải và 20 kịch bản TC-NFR để kiểm chứng. |
| [implementation-status.md](implementation-status.md) | Cơ chế đã thấy trong source, test có sẵn, khoảng trống và giới hạn chứng cứ. |
| [acceptance-report-template.md](acceptance-report-template.md) | Mẫu ghi lần chạy, số đo, bằng chứng, kết luận và sai lệch. |
| [Báo cáo đo local 06/12/2026 (Run 01)](reports/2026-12-06-local-01/README.md) | Số đo API, raw k6, concurrency/IPN/fault, restore, browser, lỗi phát hiện và trạng thái từng NFR ban đầu. |
| [Báo cáo kiểm chứng lại 07/12/2026 (Run 02)](reports/2026-12-07-local-02/README.md) | Kiểm chứng lại sau khi sửa các lỗi Run 01 (CI/test, login throttle, mã booking, đối soát upload commit trễ, browser/axe-core). |

Đọc yêu cầu trước, sau đó chốt cấu hình lần kiểm chứng, thực hiện TC và điền báo cáo. Kết quả thực thi nằm trong báo cáo theo mã run; các yêu cầu và ngưỡng vẫn được quản lý riêng.

## Quy ước trạng thái

- **CHUA_NGHIEM_THU**: chưa có bộ bằng chứng phù hợp để kết luận.
- **DAT**: tất cả tiêu chí của NFR qua trong đúng phạm vi/cấu hình ghi trong báo cáo.
- **KHONG_DAT**: có tiêu chí không đạt hoặc kiểm chứng phát hiện sai lệch.
- **CHUA_DU_DIEU_KIEN**: không đủ môi trường, thời gian quan sát hoặc dữ liệu; không được đổi thành DAT.

Mức hỗ trợ source được ghi riêng: **CO_CO_CHE**, **MOT_PHAN**, **CAN_BO_SUNG**, **CHUA_DANH_GIA**. Có test hoặc cấu hình không có nghĩa yêu cầu đã đạt; không dùng kết quả cũ khác commit/môi trường thay kết quả nghiệm thu.

## Trạng thái tài liệu

Ngưỡng hiệu năng, 99,0% availability, RPO/RTO và các mục tiêu vận hành là **đề xuất cho đồ án**, không phải số đo thực tế. Đã thực hiện [báo cáo đo local Run 01 (06/12/2026)](reports/2026-12-06-local-01/README.md) và [báo cáo kiểm chứng lại Run 02 (07/12/2026)](reports/2026-12-07-local-02/README.md): sau khi sửa và merge PR #50 (`backend-api`) và PR #47 (`frontend`), số NFR `KHONG_DAT` đã giảm từ **5 về 0** (`NFR-003` và `NFR-016` đạt `DAT` trong phạm vi kiểm chứng Run 02; `NFR-013`, `NFR-018`, `NFR-019` hết lỗi tự động/S3 test double và chuyển sang `CHUA_DU_DIEU_KIEN` do còn thiếu kiểm trên môi trường/thiết bị/provider ngoài). Chưa chạy lại 3 lượt E1, soak 2 giờ hoặc availability 30 ngày. Xem từng báo cáo để phân biệt kết quả từng case với kết luận toàn NFR.

Danh sách chia theo rủi ro thực của đặt phòng: hiệu năng, toàn vẹn khi cạnh tranh, an toàn phiên/quyền, tích hợp thanh toán, phục hồi và vận hành; phần frontend có phạm vi tiếp cận và tương thích luồng cốt lõi. Các tham chiếu ISO/OWASP/WCAG và phạm vi áp dụng được dẫn trong tài liệu yêu cầu.
