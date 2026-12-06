# Mẫu báo cáo nghiệm thu NFR

Mỗi lần chạy tạo một báo cáo riêng bằng bản sao mẫu này. Để trống số đo chưa có; không điền kết quả minh họa như số đo thật. Quyền truy cập artifact cần phù hợp dữ liệu; loại secret/PII trước khi chia sẻ.

## 1. Nhận diện lần kiểm chứng

| Trường | Giá trị cần điền |
| --- | --- |
| Run ID / người thực hiện | |
| Ngày giờ bắt đầu/kết thúc, múi giờ | |
| NFR / TC / phiên bản mục tiêu | |
| Commit BE / FE / infra và image digests | |
| OS / Java / Node / PostgreSQL / browser / công cụ | |
| CPU / RAM / heap / pool / thread / topology | |
| Dữ liệu D1, snapshot/seed ID, số hàng trước/sau | |
| Tải/arrival rate/VU/duration hoặc mô tả kích thích | |
| Provider thật/test double, delay và fault config | |
| Sai khác E1/D1/L1 | |
| Vị trí raw data, log đã che secret và report | |

## 2. Kết quả tổng hợp

| NFR | TC | Ngưỡng / điều kiện phải đạt | Giá trị quan sát | Kết luận | Bằng chứng |
| --- | --- | --- | --- | --- | --- |
| NFR-001 | TC-NFR-001 | Theo [đặc tả](non-functional-requirements.md#nfr-001) | Chưa có số đo | CHUA_NGHIEM_THU | |
| NFR-002 | TC-NFR-002 | Theo [đặc tả](non-functional-requirements.md#nfr-002) | Chưa có số đo | CHUA_NGHIEM_THU | |
| NFR-003 | TC-NFR-003 | Theo [đặc tả](non-functional-requirements.md#nfr-003) | Chưa có số đo | CHUA_NGHIEM_THU | |
| NFR-004 | TC-NFR-004 | Theo [đặc tả](non-functional-requirements.md#nfr-004) | Chưa có số đo | CHUA_NGHIEM_THU | |
| NFR-005 | TC-NFR-005 | Theo [đặc tả](non-functional-requirements.md#nfr-005) | Chưa có số đo | CHUA_NGHIEM_THU | |
| NFR-006 | TC-NFR-006 | Theo [đặc tả](non-functional-requirements.md#nfr-006) | Chưa có số đo | CHUA_NGHIEM_THU | |
| NFR-007 | TC-NFR-007 | Theo [đặc tả](non-functional-requirements.md#nfr-007) | Chưa có số đo | CHUA_NGHIEM_THU | |
| NFR-008 | TC-NFR-008 | Theo [đặc tả](non-functional-requirements.md#nfr-008) | Chưa có số đo | CHUA_NGHIEM_THU | |
| NFR-009 | TC-NFR-009 | Theo [đặc tả](non-functional-requirements.md#nfr-009) | Chưa có số đo | CHUA_NGHIEM_THU | |
| NFR-010 | TC-NFR-010 | Theo [đặc tả](non-functional-requirements.md#nfr-010) | Chưa có số đo | CHUA_NGHIEM_THU | |
| NFR-011 | TC-NFR-011 | Theo [đặc tả](non-functional-requirements.md#nfr-011) | Chưa có số đo | CHUA_NGHIEM_THU | |
| NFR-012 | TC-NFR-012 | Theo [đặc tả](non-functional-requirements.md#nfr-012) | Chưa có số đo | CHUA_NGHIEM_THU | |
| NFR-013 | TC-NFR-013 | Theo [đặc tả](non-functional-requirements.md#nfr-013) | Chưa có số đo | CHUA_NGHIEM_THU | |
| NFR-014 | TC-NFR-014 | Theo [đặc tả](non-functional-requirements.md#nfr-014) | Chưa có số đo | CHUA_NGHIEM_THU | |
| NFR-015 | TC-NFR-015 | Theo [đặc tả](non-functional-requirements.md#nfr-015) | Chưa có số đo | CHUA_NGHIEM_THU | |
| NFR-016 | TC-NFR-016 | Theo [đặc tả](non-functional-requirements.md#nfr-016) | Chưa có số đo | CHUA_NGHIEM_THU | |
| NFR-017 | TC-NFR-017 | Theo [đặc tả](non-functional-requirements.md#nfr-017) | Chưa có số đo | CHUA_NGHIEM_THU | |
| NFR-018 | TC-NFR-018 | Theo [đặc tả](non-functional-requirements.md#nfr-018) | Chưa có số đo | CHUA_NGHIEM_THU | |
| NFR-019 | TC-NFR-019 | Theo [đặc tả](non-functional-requirements.md#nfr-019) | Chưa có số đo | CHUA_NGHIEM_THU | |
| NFR-020 | TC-NFR-020 | Theo [đặc tả](non-functional-requirements.md#nfr-020) | Chưa có số đo | CHUA_NGHIEM_THU | |

## 3. Chi tiết phép đo

Với hiệu năng, ghi riêng từng endpoint: số mẫu, throughput thực, p50/p95/p99/max, lỗi status/body, timeout, lỗi mạng và dropped iterations. Đính kèm cả ba run; không chỉ lấy run tốt nhất.

Với toàn vẹn/quyền, ghi đầu vào, trạng thái trước/sau, số bản ghi liên quan, kết quả từng request và mã lỗi. Với backup, ghi t0/t1, mốc dữ liệu nhất quán và phép kiểm ảnh/DB. Với availability, ghi tổng probe dự kiến/đạt/lỗi/thiếu cùng cửa sổ thực.

## 4. Sai lệch và kết luận

| Sai lệch | Ảnh hưởng | Must/Should | Hướng xử lý | Người theo dõi / hạn dự kiến | Bằng chứng kiểm lại |
| --- | --- | --- | --- | --- | --- |
| | | | | | |

Kết luận dùng DAT, KHONG_DAT hoặc CHUA_DU_DIEU_KIEN theo quy ước README. Chỉ kết luận DAT khi đủ mọi tiêu chí trong đúng phạm vi; nếu thay ngưỡng hoặc môi trường, ghi lại phiên bản và lý do thay đổi thay vì sửa ngược kết quả cũ.
