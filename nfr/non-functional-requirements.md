# Yêu cầu phi chức năng

> Phiên bản tài liệu 1.2-draft, ngày 07/12/2026. Mục tiêu nghiệm thu đề xuất cho đồ án StayHub; đã bổ sung [báo cáo đo local Run 01 (06/12/2026)](reports/2026-12-06-local-01/README.md) và [báo cáo kiểm chứng lại Run 02 (07/12/2026)](reports/2026-12-07-local-02/README.md). Ngưỡng yêu cầu giữ nguyên. Backend HEAD `7de8d7d`, Frontend HEAD `562aeb8`.

## 1. Phạm vi và nguyên tắc

Áp dụng cho backend, frontend và hạ tầng phục vụ các luồng cốt lõi của hệ thống đặt phòng. Mỗi yêu cầu có mã ổn định, kịch bản, tiêu chí đo, cách kiểm chứng, hướng đáp ứng và truy vết. Quy tắc nghiệp vụ xác định hành vi; NFR xác định chất lượng trong điều kiện tải, cạnh tranh hoặc sự cố.

Các ngưỡng số là lựa chọn đề xuất của dự án cho môi trường E1, không phải giá trị bắt buộc từ ISO/OWASP/WCAG. Chúng chưa phải SLA thương mại hoặc số đo production. Thay đổi mục tiêu phải ghi phiên bản, lý do và mở lần đo mới.

Must là điều kiện bắt buộc để nghiệm thu phạm vi tương ứng; Should là mục tiêu ưu tiên có thể được ghi nhận ngoại lệ kèm lý do và giới hạn. Hiện cả 20 yêu cầu đều CHUA_NGHIEM_THU; có source/test hỗ trợ không thay báo cáo kiểm chứng.

## 2. Cách đo dùng chung

- Môi trường E1, dữ liệu D1 và tải L1 được định nghĩa tại [kế hoạch kiểm chứng](verification-plan.md#e1). Không so sánh trực tiếp hai kết quả khác cấu hình hoặc bộ dữ liệu.
- p95/p99 là percentile thời gian từng nhóm/endpoint; độ trễ API dùng http_req_duration của k6 (gửi + chờ + nhận, không gồm DNS/TCP/TLS ban đầu). Request timeout/lỗi vẫn phải có thống kê, không lọc ra để làm đẹp kết quả.
- Tỷ lệ lỗi ngoài dự kiến = request sai status/body, 5xx, timeout hoặc lỗi mạng / tổng request thực gửi. Các test âm/chủ động cạnh tranh có bộ kết quả mong đợi riêng; không trộn vào benchmark đường thành công.
- dropped_iterations phải bằng 0 trong L1. Mất mẫu vì không đủ VU hoặc nghẽn hệ thống làm lần đo không đáp ứng tải; phải xác định nguyên nhân và chạy lại.
- Mỗi NFR có một TC-NFR tương ứng; lưu bằng chứng theo [mẫu nghiệm thu](acceptance-report-template.md). NFR thiếu chứng cứ không được ghi DAT.

## 3. Danh mục

| Mã | Yêu cầu | Nhóm | Ưu tiên | Kiểm chứng |
| --- | --- | --- | --- | --- |
| [NFR-001](#nfr-001) | Thời gian phản hồi tra cứu và báo giá | Hiệu năng | Should | [TC-NFR-001](verification-plan.md#tc-nfr-001) |
| [NFR-002](#nfr-002) | Thời gian phản hồi ghi dữ liệu và đăng nhập | Hiệu năng | Should | [TC-NFR-002](verification-plan.md#tc-nfr-002) |
| [NFR-003](#nfr-003) | Giới hạn thử đăng nhập sai | Bảo mật / giới hạn lạm dụng | Must | [TC-NFR-003](verification-plan.md#tc-nfr-003) |
| [NFR-004](#nfr-004) | Toàn vẹn đặt phòng khi có cạnh tranh | Tin cậy / toàn vẹn | Must | [TC-NFR-004](verification-plan.md#tc-nfr-004) |
| [NFR-005](#nfr-005) | Không lặp tác động khi gửi lại yêu cầu | Tin cậy / toàn vẹn | Must | [TC-NFR-005](verification-plan.md#tc-nfr-005) |
| [NFR-006](#nfr-006) | Phát hiện cập nhật từ phiên bản cũ | Tin cậy / toàn vẹn | Must | [TC-NFR-006](verification-plan.md#tc-nfr-006) |
| [NFR-007](#nfr-007) | Phân quyền và cách ly phạm vi dữ liệu | Bảo mật | Must | [TC-NFR-007](verification-plan.md#tc-nfr-007) |
| [NFR-008](#nfr-008) | Bảo vệ thông tin xác thực và vòng đời phiên | Bảo mật | Must | [TC-NFR-008](verification-plan.md#tc-nfr-008) |
| [NFR-009](#nfr-009) | Bảo vệ kênh truyền và cookie trên HTTPS | Bảo mật | Must | [TC-NFR-009](verification-plan.md#tc-nfr-009) |
| [NFR-010](#nfr-010) | Giới hạn đầu vào và kiểm nội dung upload | Bảo mật / tài nguyên | Must | [TC-NFR-010](verification-plan.md#tc-nfr-010) |
| [NFR-011](#nfr-011) | Khả dụng của dịch vụ web cốt lõi | Vận hành / tin cậy | Should | [TC-NFR-011](verification-plan.md#tc-nfr-011) |
| [NFR-012](#nfr-012) | Sao lưu và phục hồi dữ liệu | Vận hành / phục hồi | Must | [TC-NFR-012](verification-plan.md#tc-nfr-012) |
| [NFR-013](#nfr-013) | Lỗi dịch vụ ngoài và kết quả chưa xác định | Tin cậy / tích hợp | Must | [TC-NFR-013](verification-plan.md#tc-nfr-013) |
| [NFR-014](#nfr-014) | Chẩn đoán lỗi và bảo vệ dữ liệu trong log | Khả quan sát / bảo mật | Must | [TC-NFR-014](verification-plan.md#tc-nfr-014) |
| [NFR-015](#nfr-015) | Giám sát và cảnh báo có thể hành động | Khả quan sát / vận hành | Should | [TC-NFR-015](verification-plan.md#tc-nfr-015) |
| [NFR-016](#nfr-016) | Kiến trúc có thể kiểm thử và bảo trì | Khả bảo trì / kiểm thử | Must | [TC-NFR-016](verification-plan.md#tc-nfr-016) |
| [NFR-017](#nfr-017) | Triển khai và nâng cấp schema có kiểm chứng | Khả triển khai / phục hồi | Must | [TC-NFR-017](verification-plan.md#tc-nfr-017) |
| [NFR-018](#nfr-018) | Khả năng tiếp cận luồng cốt lõi | Tương tác | Should | [TC-NFR-018](verification-plan.md#tc-nfr-018) |
| [NFR-019](#nfr-019) | Tương thích trình duyệt và màn hình | Tương thích / tương tác | Should | [TC-NFR-019](verification-plan.md#tc-nfr-019) |
| [NFR-020](#nfr-020) | Ổn định tài nguyên khi vận hành kéo dài | Hiệu năng / tài nguyên | Should | [TC-NFR-020](verification-plan.md#tc-nfr-020) |

## 4. Đặc tả yêu cầu

### NFR-001

**Thời gian phản hồi tra cứu và báo giá**

Hệ thống phải trả kết quả tra cứu cốt lõi trong giới hạn độ trễ quy định khi chịu tải tham chiếu.

| Thuộc tính | Nội dung |
| --- | --- |
| Nhóm / mức ưu tiên | Hiệu năng / Should |
| Phụ trách theo vai trò | Backend / QA |
| Kích thích / điều kiện | E1, D1 và L1 trong kế hoạch kiểm chứng; các endpoint tìm kiếm, availability, thông tin hotel và quote hợp lệ; không tính tải file ảnh hoặc điều hướng sang cổng thanh toán. |
| Tiêu chí nghiệm thu | Mỗi endpoint được chọn có ít nhất 1.000 mẫu; p95 ≤ 1.000 ms, p99 ≤ 2.000 ms; tỷ lệ request lỗi ngoài dự kiến < 1%; dropped_iterations = 0. |
| Phương pháp đo và bằng chứng | Đo http_req_duration theo tag name ổn định cho từng endpoint; lưu JSON tổng hợp, dữ liệu thô và cấu hình chạy. Không chỉ báo cáo trung bình hoặc gộp mọi endpoint vào một percentile. |
| Hướng đáp ứng | Kiểm execution plan và index của query thật; giữ phân trang, gom truy vấn theo lô, kiểm N+1 và hạn chế dữ liệu trả. Đo lại trước/sau thay đổi; cache chỉ khi không làm sai dữ liệu khả dụng/giá theo thời điểm. |
| Truy vết | UC-029, UC-038, UC-060; PR-01, IV-01, IV-02. |
| Hiện trạng hỗ trợ | EVD-01, EVD-02 trong [đánh giá source](implementation-status.md). Trạng thái lượt local: **CHUA_DU_DIEU_KIEN**; phạm vi/giới hạn xem [báo cáo đo local ngày 06/12/2026](reports/2026-12-06-local-01/README.md). |
| Kịch bản kiểm chứng | [TC-NFR-001](verification-plan.md#tc-nfr-001) |

### NFR-002

**Thời gian phản hồi ghi dữ liệu và đăng nhập**

Hệ thống phải xử lý các thao tác ghi cốt lõi và đăng nhập nội bộ trong ngưỡng riêng của từng nhóm khi chịu tải tham chiếu.

| Thuộc tính | Nội dung |
| --- | --- |
| Nhóm / mức ưu tiên | Hiệu năng / Should |
| Phụ trách theo vai trò | Backend / QA |
| Kích thích / điều kiện | E1/D1/L1; tạo booking hợp lệ, PUT giá ngày trên fixture riêng và login email/mật khẩu đúng. Loại Google, SMTP, upload R2, tạo QR và hoàn gateway khỏi nhóm thời gian này; chúng theo NFR-013. |
| Tiêu chí nghiệm thu | Mỗi endpoint ≥ 1.000 mẫu: booking/đặt giá p95 ≤ 2.000 ms và p99 ≤ 4.000 ms; login p95 ≤ 2.500 ms và p99 ≤ 5.000 ms. Mỗi nhóm lỗi ngoài dự kiến < 1%; không mất iteration. |
| Phương pháp đo và bằng chứng | Tag write và auth, đồng thời tách từng operation. Đếm cả timeout/lỗi vào mẫu hiệu năng và báo tỷ lệ lỗi riêng; xác minh status/body và dữ liệu ghi sau chạy. |
| Hướng đáp ứng | Giữ transaction ngắn, thống nhất thứ tự khóa, theo dõi thời gian chờ DB/pool. Chọn ngân sách CPU phù hợp PBKDF2; không giảm chi phí băm chỉ để làm đẹp benchmark. |
| Truy vết | UC-001, UC-014, UC-059; IV-03, IV-04, PR-08. |
| Hiện trạng hỗ trợ | EVD-01, EVD-03 trong [đánh giá source](implementation-status.md). Trạng thái Run 02: **CHUA_DU_DIEU_KIEN** (đã sửa bug trùng mã booking ở `7de8d7d`, chưa chạy lại 3 lượt E1); xem [báo cáo Run 02](reports/2026-12-07-local-02/README.md). |
| Kịch bản kiểm chứng | [TC-NFR-002](verification-plan.md#tc-nfr-002) |

### NFR-003

**Giới hạn thử đăng nhập sai**

Hệ thống phải hạn chế việc thử mật khẩu liên tiếp bằng cửa sổ giới hạn có thể kiểm thử, không khóa vĩnh viễn tài khoản do cơ chế giới hạn này.

| Thuộc tính | Nội dung |
| --- | --- |
| Nhóm / mức ưu tiên | Bảo mật / giới hạn lạm dụng / Must |
| Phụ trách theo vai trò | Backend / vận hành |
| Kích thích / điều kiện | Gửi mật khẩu sai liên tiếp cho cùng cặp IP nguồn và email đã chuẩn hóa, trên môi trường kiểm thử riêng. |
| Tiêu chí nghiệm thu | Cho phép tối đa 10 lần thử sai trong 60 giây cho cùng cặp khóa; từ lần thứ 11 trong cửa sổ trả 429 và code được tài liệu hóa; sau khi cửa sổ hết phải thử lại được. Thông báo không tiết lộ email tồn tại. |
| Phương pháp đo và bằng chứng | Kiểm cửa sổ bằng clock điều khiển hoặc test có mốc thời gian; thử thêm cặp khóa khác, khóa hết hạn và địa chỉ qua proxy được tin cậy. Kiểm không phát sinh log chứa mật khẩu. |
| Hướng đáp ứng | Bổ sung bộ đếm và thời hạn ở lớp phù hợp, lấy IP theo cấu hình proxy tin cậy; tách cooldown gửi email khỏi giới hạn login. Khi có nhiều instance cần dùng bộ đếm chia sẻ hoặc cơ chế gateway tương đương. |
| Truy vết | UC-001; API auth/login và lỗi RATE_LIMIT_EXCEEDED. |
| Hiện trạng hỗ trợ | EVD-03, EVD-04 trong [đánh giá source](implementation-status.md). Trạng thái Run 02: **DAT** *(phạm vi local)*; phạm vi/bằng chứng xem [báo cáo Run 02](reports/2026-12-07-local-02/README.md). |
| Kịch bản kiểm chứng | [TC-NFR-003](verification-plan.md#tc-nfr-003) |

### NFR-004

**Toàn vẹn đặt phòng khi có cạnh tranh**

Hệ thống phải bảo toàn năng lực phục vụ và tính nguyên tử của giao dịch tạo booking khi nhiều yêu cầu tranh cùng phòng.

| Thuộc tính | Nội dung |
| --- | --- |
| Nhóm / mức ưu tiên | Tin cậy / toàn vẹn / Must |
| Phụ trách theo vai trò | Backend / QA |
| Kích thích / điều kiện | Fixture chỉ còn một phòng liên tục cho kỳ hai đêm; 100 request hợp lệ, khác idempotency key, đồng thời tranh phòng cuối; lặp 20 vòng với fixture độc lập. |
| Tiêu chí nghiệm thu | Mỗi vòng đúng 1 booking thành công, 99 phản hồi xung đột thiếu phòng đúng hợp đồng; 0 booking/item/giữ chỗ mồ côi hoặc vượt năng lực. Khi chèn lỗi giữa transaction phải rollback toàn bộ dữ liệu của lần tạo thất bại. |
| Phương pháp đo và bằng chứng | Đồng bộ điểm bắt đầu, dùng PostgreSQL thật, kiểm cả API và các bảng bookings/booking_items/inventory_reservations theo booking. Báo lỗi kỹ thuật/deadlock riêng, không gộp thành thiếu phòng hợp lệ. |
| Hướng đáp ứng | Duy trì khóa room type theo thứ tự, kiểm phân bổ liên tục dưới khóa, transaction chung và ràng buộc DB; mở rộng test 20 luồng hiện có tới tải nghiệm thu và lỗi rollback. |
| Truy vết | UC-014, UC-040, UC-041; IV-02, IV-03, IV-04. |
| Hiện trạng hỗ trợ | EVD-02 trong [đánh giá source](implementation-status.md). Trạng thái lượt local: **DAT**; phạm vi/giới hạn xem [báo cáo đo local ngày 06/12/2026](reports/2026-12-06-local-01/README.md). |
| Kịch bản kiểm chứng | [TC-NFR-004](verification-plan.md#tc-nfr-004) |

### NFR-005

**Không lặp tác động khi gửi lại yêu cầu**

Các luồng có hợp đồng gọi lại phải tránh ghi trùng booking hoặc tác động tài chính khi cùng yêu cầu được gửi lại.

| Thuộc tính | Nội dung |
| --- | --- |
| Nhóm / mức ưu tiên | Tin cậy / toàn vẹn / Must |
| Phụ trách theo vai trò | Backend / QA |
| Kích thích / điều kiện | Cùng người đặt gửi 20 request đồng thời với cùng Idempotency-Key/nội dung; một IPN hợp lệ được gửi lại 100 lần, gồm gửi đồng thời và sau restart. |
| Tiêu chí nghiệm thu | Một booking cho cùng key/nội dung; đổi nội dung với cùng key bị xung đột. IPN không tạo thêm lần xác nhận hoặc khoản hoàn trùng; mỗi payment tối đa 1 refund. Lỗi ghi refund phải rollback bản ghi thu tương ứng và xử lý lại an toàn. |
| Phương pháp đo và bằng chứng | So sánh ID và đếm bản ghi/chuyển trạng thái trước-sau; kiểm trường hợp tiền về muộn không khôi phục hold đã mất. Không suy rộng kết quả IPN thành bảo đảm gửi lệnh hoàn gateway đúng một lần. |
| Hướng đáp ứng | Dùng khóa booking trước payment, ràng buộc duy nhất và state transition trong transaction. Duy trì idempotency key theo người đặt và xử lý kết quả đã có; xử lý lệnh ngoại vi chưa rõ kết quả theo NFR-013. |
| Truy vết | UC-014, UC-052, UC-053, UC-055; PM-02, PM-05, PM-07, BK-03. |
| Hiện trạng hỗ trợ | EVD-02, EVD-05 trong [đánh giá source](implementation-status.md). Trạng thái lượt local: **DAT**; phạm vi/giới hạn xem [báo cáo đo local ngày 06/12/2026](reports/2026-12-06-local-01/README.md). |
| Kịch bản kiểm chứng | [TC-NFR-005](verification-plan.md#tc-nfr-005) |

### NFR-006

**Phát hiện cập nhật từ phiên bản cũ**

Endpoint có expectedVersion phải phát hiện xung đột thay vì ghi đè âm thầm dữ liệu đã được người khác thay đổi.

| Thuộc tính | Nội dung |
| --- | --- |
| Nhóm / mức ưu tiên | Tin cậy / toàn vẹn / Must |
| Phụ trách theo vai trò | Backend / QA |
| Kích thích / điều kiện | 20 request bật/tắt cùng voucher, cùng expectedVersion, bắt đầu đồng thời; mở rộng tới các tài nguyên có hợp đồng version khác. |
| Tiêu chí nghiệm thu | Trong vòng thử voucher đúng 1 lần ghi thành công, 19 lần trả 409; version tăng đúng theo hợp đồng và lịch sử không có hành động ma. 100% endpoint khai báo version có test phiên bản cũ phù hợp. |
| Phương pháp đo và bằng chứng | Đọc version trước, đồng bộ gửi, kiểm DB và mã xung đột. Danh sách endpoint/version được lấy từ API, không áp cơ chế này cho PUT rates chưa khai báo expectedVersion. |
| Hướng đáp ứng | Giữ optimistic locking hoặc UPDATE có điều kiện version, gắn ghi lịch sử trong cùng transaction; client đọc lại dữ liệu trước khi quyết định gửi tiếp. |
| Truy vết | UC-031, UC-037, UC-048, UC-055, UC-061; PV-08, PM-09, VC-02. |
| Hiện trạng hỗ trợ | EVD-05, EVD-06 trong [đánh giá source](implementation-status.md). Trạng thái lượt local: **CHUA_DU_DIEU_KIEN**; phạm vi/giới hạn xem [báo cáo đo local ngày 06/12/2026](reports/2026-12-06-local-01/README.md). |
| Kịch bản kiểm chứng | [TC-NFR-006](verification-plan.md#tc-nfr-006) |

### NFR-007

**Phân quyền và cách ly phạm vi dữ liệu**

Hệ thống phải kiểm quyền ở server cho mọi tài nguyên bảo vệ và không cho tài khoản ngoài phạm vi đọc hoặc sửa dữ liệu của người khác.

| Thuộc tính | Nội dung |
| --- | --- |
| Nhóm / mức ưu tiên | Bảo mật / Must |
| Phụ trách theo vai trò | Backend / QA |
| Kích thích / điều kiện | Ma trận khách A/B, Owner A/B, Manager, Receptionist, Admin, chưa đăng nhập, phân công bị thu hồi và tài khoản bị vô hiệu hóa; hai hotel độc lập. |
| Tiêu chí nghiệm thu | 100% trường hợp âm bị từ chối bằng 401/403/404, hoặc trả danh sách 200 đã lọc rỗng nếu đúng hợp đồng; không đổi dữ liệu và 0 response lộ nội dung ngoài phạm vi. Các trường hợp dương tương ứng vẫn dùng được, gồm ảnh/review công khai hợp lệ. |
| Phương pháp đo và bằng chứng | Đổi UUID ở path/body/query, thử quyền chỉ có trên FE, thu hồi phân công rồi gọi lại và kiểm tài chính/voucher riêng. Dùng snapshot DB để kiểm 0 side effect. |
| Hướng đáp ứng | Kết hợp JWT converter, controller và kiểm quan hệ hiện tại ở service; dùng DTO phù hợp cho công khai/cá nhân/quản lý. Không lấy nhãn URL management hoặc dữ liệu vai trò trên client thay kiểm server. |
| Truy vết | UC-015–019, UC-024, UC-037, UC-047–057, UC-061; PV-07, PM-08, VC-01. |
| Hiện trạng hỗ trợ | EVD-03, EVD-04, EVD-05 trong [đánh giá source](implementation-status.md). Trạng thái lượt local: **CHUA_DU_DIEU_KIEN**; phạm vi/giới hạn xem [báo cáo đo local ngày 06/12/2026](reports/2026-12-06-local-01/README.md). |
| Kịch bản kiểm chứng | [TC-NFR-007](verification-plan.md#tc-nfr-007) |

### NFR-008

**Bảo vệ thông tin xác thực và vòng đời phiên**

Hệ thống phải bảo vệ bí mật đăng nhập và thi hành vòng đời phiên theo cấu hình đã công bố.

| Thuộc tính | Nội dung |
| --- | --- |
| Nhóm / mức ưu tiên | Bảo mật / Must |
| Phụ trách theo vai trò | Backend / QA |
| Kích thích / điều kiện | Đăng ký/đổi mật khẩu/login/refresh/logout; refresh cũ được phát lại; JWT hết hạn hoặc auth_version không còn khớp. |
| Tiêu chí nghiệm thu | 0 mật khẩu hay opaque token gốc được lưu plaintext trong DB. Mật khẩu mới dùng PBKDF2-SHA256 với salt riêng ≥16 byte và ≥600.000 vòng theo cấu hình hiện tại; access TTL 15 phút, refresh TTL 7 ngày. Refresh xoay token, phát lại token đã thu hồi phải vô hiệu family; không kéo dài expiresAt gốc sau mỗi refresh. |
| Phương pháp đo và bằng chứng | Kiểm mẫu hash/metadata mà không đưa secret vào báo cáo, dùng clock điều khiển để kiểm hết hạn/rotation; kiểm request JWT sai phiên bản/tài khoản bị khóa và CSRF khi dùng cookie. |
| Hướng đáp ứng | Duy trì PasswordEncoder/opaque token hash, khóa token khi rotate và cập nhật auth_version. Giữ chính sách mật khẩu mới 8–128 ký tự; không thêm quy tắc ký tự phức tạp không có trong phạm vi hiện tại. |
| Truy vết | UC-001–006, UC-008; API auth/refresh và authentication.md. |
| Hiện trạng hỗ trợ | EVD-03, EVD-04 trong [đánh giá source](implementation-status.md). Trạng thái lượt local: **CHUA_DU_DIEU_KIEN**; phạm vi/giới hạn xem [báo cáo đo local ngày 06/12/2026](reports/2026-12-06-local-01/README.md). |
| Kịch bản kiểm chứng | [TC-NFR-008](verification-plan.md#tc-nfr-008) |

### NFR-009

**Bảo vệ kênh truyền và cookie trên HTTPS**

Trên môi trường công khai, dữ liệu phiên và nghiệp vụ phải truyền qua HTTPS với cookie xác thực được bảo vệ phù hợp.

| Thuộc tính | Nội dung |
| --- | --- |
| Nhóm / mức ưu tiên | Bảo mật / Must |
| Phụ trách theo vai trò | Vận hành / Backend |
| Kích thích / điều kiện | Gọi qua domain thật ở môi trường nghiệm thu sau gateway; truy cập bằng HTTP, TLS cũ và phiên đăng nhập HTTPS. |
| Tiêu chí nghiệm thu | HTTP được chuyển sang HTTPS, trừ health nội bộ đã định nghĩa; chỉ TLS 1.2/1.3 được chấp nhận. Cookie refresh có Secure/HttpOnly/SameSite=Lax và path đúng; cookie XSRF đọc được bởi client nhưng có Secure trên HTTPS. 0 auth cookie được gửi qua HTTP. |
| Phương pháp đo và bằng chứng | Kiểm certificate/redirect/protocol và Set-Cookie bằng trình duyệt hoặc client TLS; thử refresh có/không header CSRF. Ghi kết quả domain/gateway thực, không dùng cấu hình Nginx thay bằng chứng chạy. |
| Hướng đáp ứng | Cấu hình certificate/gateway, chuyển X-Forwarded-Proto qua proxy tin cậy, đặt AUTH_COOKIE_SECURE phù hợp môi trường công khai và giữ kiểm CSRF riêng của AuthCookieManager. |
| Truy vết | UC-001, UC-004, UC-006; API authentication.md. |
| Hiện trạng hỗ trợ | EVD-04, EVD-07 trong [đánh giá source](implementation-status.md). Trạng thái lượt local: **CHUA_DU_DIEU_KIEN**; phạm vi/giới hạn xem [báo cáo đo local ngày 06/12/2026](reports/2026-12-06-local-01/README.md). |
| Kịch bản kiểm chứng | [TC-NFR-009](verification-plan.md#tc-nfr-009) |

### NFR-010

**Giới hạn đầu vào và kiểm nội dung upload**

Hệ thống phải kiểm kiểu, miền giá trị và dung lượng đầu vào để từ chối dữ liệu không hợp lệ trước khi tạo tác động nghiệp vụ.

| Thuộc tính | Nội dung |
| --- | --- |
| Nhóm / mức ưu tiên | Bảo mật / tài nguyên / Must |
| Phụ trách theo vai trò | Backend / QA |
| Kích thích / điều kiện | JSON thiếu/sai kiểu, ngày/số lượng sai; upload rỗng, quá 5 MiB, ảnh quá 16.000.000 pixel, định dạng không hỗ trợ hoặc bytes khác tên tệp. |
| Tiêu chí nghiệm thu | 100% fixture sai được từ chối bằng mã đã tài liệu hóa và 0 dữ liệu nghiệp vụ bị ghi sai. Tệp quá giới hạn trả 413 khi tới lớp giới hạn tương ứng; nội dung không hỗ trợ trả 415; ảnh vượt pixel trả 400. JPEG/PNG/WebP hợp lệ trong giới hạn vẫn xử lý được. |
| Phương pháp đo và bằng chứng | Test biên tại giới hạn và ngay trên giới hạn; kiểm ở gateway, multipart parser và service vì mỗi lớp có thể chặn trước. Kiểm DB/R2 metadata sau lỗi; cleanup upload không được coi là transaction nguyên tử với kho tệp. |
| Hướng đáp ứng | Giữ Bean Validation và kiểm liên trường ở domain/service; cấu hình giới hạn multipart và gateway khớp media limit; dùng ImageIoInspector đọc nội dung thực và giới hạn pixel. |
| Truy vết | UC-014, UC-047, UC-050, UC-059, UC-060; MD-01, PR-04. |
| Hiện trạng hỗ trợ | EVD-01, EVD-08 trong [đánh giá source](implementation-status.md). Trạng thái lượt local: **CHUA_DU_DIEU_KIEN**; phạm vi/giới hạn xem [báo cáo đo local ngày 06/12/2026](reports/2026-12-06-local-01/README.md). |
| Kịch bản kiểm chứng | [TC-NFR-010](verification-plan.md#tc-nfr-010) |

### NFR-011

**Khả dụng của dịch vụ web cốt lõi**

Dịch vụ web cốt lõi phải đạt mức khả dụng mục tiêu trong cửa sổ quan sát đã định nghĩa.

| Thuộc tính | Nội dung |
| --- | --- |
| Nhóm / mức ưu tiên | Vận hành / tin cậy / Should |
| Phụ trách theo vai trò | Vận hành |
| Kích thích / điều kiện | Probe ngoài gateway mỗi 30 giây, theo dõi liên tục 30 ngày: trang frontend, actuator health và API cities; thành công trong 5 giây và đúng nội dung kỳ vọng. |
| Tiêu chí nghiệm thu | Availability ≥99,0%, tính số lần probe đạt đầy đủ / tổng lần probe dự kiến. Probe thiếu/lỗi/timeout không được tính là đạt; bảo trì có kế hoạch vẫn được tính. Chưa đủ 30 ngày thì báo cửa sổ thực và chưa nghiệm thu SLO 30 ngày. |
| Phương pháp đo và bằng chứng | Lưu kết quả probe có timestamp; uptime phải qua đường công khai và API phụ thuộc DB. SLO này đo luồng web cơ bản, không thay báo cáo mức sẵn sàng riêng của VNPay/R2/SMTP. |
| Hướng đáp ứng | Vận hành health check, restart policy, cảnh báo, tài nguyên và quy trình sự cố; xác định các điểm lỗi đơn của Compose/VPS, bổ sung dự phòng khi cần thay vì giả định đã có HA. |
| Truy vết | UC-029, UC-038 và luồng truy cập chung. |
| Hiện trạng hỗ trợ | EVD-07, EVD-09 trong [đánh giá source](implementation-status.md). Trạng thái lượt local: **CHUA_DU_DIEU_KIEN**; phạm vi/giới hạn xem [báo cáo đo local ngày 06/12/2026](reports/2026-12-06-local-01/README.md). |
| Kịch bản kiểm chứng | [TC-NFR-011](verification-plan.md#tc-nfr-011) |

### NFR-012

**Sao lưu và phục hồi dữ liệu**

Hệ thống phải khôi phục được dữ liệu và cấu hình cần thiết từ bản sao lưu độc lập theo mục tiêu RPO/RTO.

| Thuộc tính | Nội dung |
| --- | --- |
| Nhóm / mức ưu tiên | Vận hành / phục hồi / Must |
| Phụ trách theo vai trò | Vận hành / Backend |
| Kích thích / điều kiện | Mất DB/host giả lập trên môi trường phục hồi riêng, có dữ liệu D1 và bộ ảnh kiểm thử đã biết; phục hồi từ bản sao lưu ngoài host bị mất. |
| Tiêu chí nghiệm thu | RPO ≤24 giờ; RTO ≤60 phút từ khi bắt đầu tình huống mất dịch vụ tới khi DB, cấu hình và các luồng smoke/ảnh mẫu hoạt động. Mỗi ngày có một chu kỳ sao lưu hoàn tất, giữ tối thiểu 7 bản ngày; có ít nhất một lần diễn tập phục hồi thành công trước nghiệm thu. |
| Phương pháp đo và bằng chứng | Đo thời điểm bản sao lưu nhất quán và dữ liệu đã phục hồi; kiểm FK, booking/payment/refund, snapshot, checksum ảnh mẫu và truy cập qua ứng dụng. File backup tạo được chưa đủ bằng chứng phục hồi. |
| Hướng đáp ứng | Tổ chức pg_dump dạng phục hồi phù hợp, mã hóa/kiểm quyền và bản sao ngoài host; quản lý cấu hình bí mật qua kênh riêng. Sao lưu/phiên bản hoặc bản sao đối tượng R2 phải ghép được với metadata DB theo mốc phục hồi. |
| Truy vết | Toàn bộ booking, payment, media; UC-014, UC-047, UC-053, UC-055. |
| Hiện trạng hỗ trợ | EVD-10 trong [đánh giá source](implementation-status.md). Trạng thái lượt local: **CHUA_DU_DIEU_KIEN**; phạm vi/giới hạn xem [báo cáo đo local ngày 06/12/2026](reports/2026-12-06-local-01/README.md). |
| Kịch bản kiểm chứng | [TC-NFR-012](verification-plan.md#tc-nfr-012) |

### NFR-013

**Lỗi dịch vụ ngoài và kết quả chưa xác định**

Khi dịch vụ ngoài treo/lỗi hoặc kết quả chưa xác định, hệ thống phải kết thúc chờ trong giới hạn và không ghi nhận thành công nghiệp vụ sai.

| Thuộc tính | Nội dung |
| --- | --- |
| Nhóm / mức ưu tiên | Tin cậy / tích hợp / Must |
| Phụ trách theo vai trò | Backend / vận hành |
| Kích thích / điều kiện | Test double VNPay/Google/SMTP/R2 phản hồi chậm, mất kết nối, 5xx và trường hợp gateway đã nhận lệnh nhưng ghi kết quả DB thất bại. |
| Tiêu chí nghiệm thu | Mỗi request đồng bộ của fixture lỗi kết thúc trong ≤45 giây; 0 booking/hoàn tiền được ghi thành công chỉ từ Return URL hoặc timeout. Lệnh tài chính chưa rõ kết quả phải có dấu vết bền vững để đối soát, không tự gửi lại như một lệnh mới chưa kiểm tra. |
| Phương pháp đo và bằng chứng | Đo thời gian đầu-cuối riêng khỏi L1, kiểm DB và lịch sử lệnh/trace khi tiêm lỗi ở từng bước. Cần kiểm cả thời gian cleanup/retry của SDK, không chỉ timeout một lần gọi. |
| Hướng đáp ứng | Giữ timeout theo dependency, thêm deadline toàn request/giới hạn retry và dấu vết đối soát khi cần; tách cleanup dài khỏi đường phản hồi. Hoàn gateway nằm ngoài transaction DB nên cần cơ chế theo dõi kết quả chưa chốt. |
| Truy vết | UC-001, UC-047, UC-050, UC-052, UC-053, UC-055; PM-05–11. |
| Hiện trạng hỗ trợ | EVD-05, EVD-08, EVD-11 trong [đánh giá source](implementation-status.md). Trạng thái Run 02: **CHUA_DU_DIEU_KIEN** (đã khắc phục lỗi đối soát upload trên S3 test double với `media_cleanup_tasks`; còn thiếu diễn tập lỗi VNPay/Google/SMTP và refund gateway); xem [báo cáo Run 02](reports/2026-12-07-local-02/README.md). |
| Kịch bản kiểm chứng | [TC-NFR-013](verification-plan.md#tc-nfr-013) |

### NFR-014

**Chẩn đoán lỗi và bảo vệ dữ liệu trong log**

Lỗi API và hành động quan trọng phải có dấu vết đủ để chẩn đoán mà không làm lộ thông tin xác thực hoặc dữ liệu nhạy cảm ngoài phạm vi.

| Thuộc tính | Nội dung |
| --- | --- |
| Nhóm / mức ưu tiên | Khả quan sát / bảo mật / Must |
| Phụ trách theo vai trò | Backend / vận hành |
| Kích thích / điều kiện | Lỗi validation/401/403/404/409/500, IPN, cập nhật hoàn tiền và thao tác có lịch sử; request mang chuỗi bí mật đánh dấu trong môi trường test. |
| Tiêu chí nghiệm thu | 100% lỗi MVC/security thuộc hợp đồng chung có code/traceId; traceId lỗi 500 đối chiếu được bản ghi log tương ứng. 0 password, JWT, refresh/reset token, cookie phiên hoặc secret provider xuất hiện trong log/báo cáo công khai. Log chẩn đoán truy vấn được tối thiểu 14 ngày; lịch sử tài chính trong DB không bị xóa theo thời hạn log này. |
| Phương pháp đo và bằng chứng | Đối chiếu response với log và quét chuỗi đánh dấu ở app/gateway/CI; kiểm quyền truy cập kho log và dữ liệu công khai. IPN dùng ACK riêng, không ép theo schema ProblemDetail. |
| Hướng đáp ứng | Giữ ProblemDetailFactory và log theo trace, che trường nhạy cảm ở mọi lớp; cấu hình nơi lưu/log rotation/retention. Duy trì refund_actions và lịch sử nghiệp vụ theo transaction riêng. |
| Truy vết | API conventions/error-codes; UC-024, UC-053, UC-055. |
| Hiện trạng hỗ trợ | EVD-05, EVD-09 trong [đánh giá source](implementation-status.md). Trạng thái lượt local: **CHUA_DU_DIEU_KIEN**; phạm vi/giới hạn xem [báo cáo đo local ngày 06/12/2026](reports/2026-12-06-local-01/README.md). |
| Kịch bản kiểm chứng | [TC-NFR-014](verification-plan.md#tc-nfr-014) |

### NFR-015

**Giám sát và cảnh báo có thể hành động**

Sự cố khả dụng, tỷ lệ lỗi và cạn dung lượng phải được phát hiện và phát thông báo tới kênh vận hành đã cấu hình.

| Thuộc tính | Nội dung |
| --- | --- |
| Nhóm / mức ưu tiên | Khả quan sát / vận hành / Should |
| Phụ trách theo vai trò | Vận hành |
| Kích thích / điều kiện | Dừng backend/DB, tăng 5xx có kiểm soát hoặc mô phỏng dung lượng đĩa vượt ngưỡng trong môi trường test. |
| Tiêu chí nghiệm thu | Có thông báo trong ≤5 phút khi 3 probe liên tiếp lỗi, hoặc 5xx >1% trong 5 phút với tối thiểu 100 request, hoặc đĩa >85% trong 5 phút. Thông báo có môi trường, dịch vụ, thời điểm, điều kiện và liên kết hướng dẫn xử lý; có sự kiện phục hồi. |
| Phương pháp đo và bằng chứng | Kích hoạt từng điều kiện, lưu timestamp lỗi/điều kiện đủ và thông báo; với điều kiện cửa sổ, tính 5 phút phát cảnh báo từ thời điểm điều kiện đã đủ. Probe vẫn được tính độc lập cho SLO availability. |
| Hướng đáp ứng | Bổ sung collector/dashboard/alerting phù hợp, metric theo route mẫu thay UUID; hạn chế truy cập metrics nội bộ và phân công người xử lý. Health endpoint đơn lẻ không thực hiện đầy đủ chức năng cảnh báo. |
| Truy vết | NFR-011, NFR-013, NFR-020; vận hành toàn hệ thống. |
| Hiện trạng hỗ trợ | EVD-09, EVD-12 trong [đánh giá source](implementation-status.md). Trạng thái lượt local: **CHUA_DU_DIEU_KIEN**; phạm vi/giới hạn xem [báo cáo đo local ngày 06/12/2026](reports/2026-12-06-local-01/README.md). |
| Kịch bản kiểm chứng | [TC-NFR-015](verification-plan.md#tc-nfr-015) |

### NFR-016

**Kiến trúc có thể kiểm thử và bảo trì**

Thay đổi mã phải được kiểm chứng tự động bằng các kiểm tra phù hợp và không phá vỡ ranh giới module đã định nghĩa.

| Thuộc tính | Nội dung |
| --- | --- |
| Nhóm / mức ưu tiên | Khả bảo trì / kiểm thử / Must |
| Phụ trách theo vai trò | Backend / Frontend / QA |
| Kích thích / điều kiện | Mỗi pull request hoặc bản ứng viên phát hành, trên môi trường CI đã ghi Java/Node/PostgreSQL và dependency tương ứng. |
| Tiêu chí nghiệm thu | 0 lỗi build/format/lint/typecheck, 0 test thất bại trong suite áp dụng; các test trọng yếu thực sự được chạy với số test >0. ModularityTests có 0 vi phạm; source thay đổi quy tắc quan trọng phải có case hồi quy tương ứng. |
| Phương pháp đo và bằng chứng | Lưu commit, lệnh, exit code, báo cáo test và điều kiện Docker/Testcontainers. Suite bị skip hoặc test count=0 không được báo đạt. |
| Hướng đáp ứng | Dùng cổng module công khai, giữ domain/use case kiểm thử được, dependency tái lập và chạy CI clean verify; FE chạy npm run check. Chọn case rủi ro thực thay vì đặt một tỷ lệ coverage hình thức cho toàn dự án. |
| Truy vết | Tất cả module và các luồng tiền/phòng/quyền. |
| Hiện trạng hỗ trợ | EVD-13 trong [đánh giá source](implementation-status.md). Trạng thái Run 02: **DAT** (`1.141` BE test & `688` FE test qua, CI PR #50 & PR #47 SUCCESS); xem [báo cáo Run 02](reports/2026-12-07-local-02/README.md). |
| Kịch bản kiểm chứng | [TC-NFR-016](verification-plan.md#tc-nfr-016) |

### NFR-017

**Triển khai và nâng cấp schema có kiểm chứng**

Bản phát hành phải tái lập được từ image đã kiểm thử và nâng cấp schema mà không sửa/xóa migration đã áp dụng.

| Thuộc tính | Nội dung |
| --- | --- |
| Nhóm / mức ưu tiên | Khả triển khai / phục hồi / Must |
| Phụ trách theo vai trò | Vận hành / Backend |
| Kích thích / điều kiện | Ứng viên FE/BE được ghim digest; kiểm DB mới và DB theo baseline của bản đang chạy trước khi triển khai. |
| Tiêu chí nghiệm thu | 0 migration cũ bị thay nội dung/xóa/đổi tên; 0 lỗi migrate/validate ở hai tình huống DB. Sau deploy phải qua health công khai và smoke nghiệp vụ trước khi công nhận bản phát hành; bản ghi release có hai digest và commit liên quan. Diễn tập phục hồi bản trước hoặc phục hồi dữ liệu đáp ứng NFR-012. |
| Phương pháp đo và bằng chứng | Đối chiếu Flyway history với baseline DB thực, chạy fresh/upgrade smoke và ghi image digest đang chạy; tiêm lỗi để xác minh không ghi nhận release thành công khi public route lỗi. |
| Hướng đáp ứng | Duy trì CI migration guard và deploy/health/snapshot scripts; ghi rõ chiến lược rollback ứng dụng khi schema tương thích, hoặc forward-fix/restore khi không tương thích. Không bật out-of-order như bước mặc định để che lỗi thứ tự. |
| Truy vết | Mọi module có migration; NFR-012, NFR-016. |
| Hiện trạng hỗ trợ | EVD-07, EVD-10, EVD-13 trong [đánh giá source](implementation-status.md). Trạng thái lượt local: **CHUA_DU_DIEU_KIEN**; phạm vi/giới hạn xem [báo cáo đo local ngày 06/12/2026](reports/2026-12-06-local-01/README.md). |
| Kịch bản kiểm chứng | [TC-NFR-017](verification-plan.md#tc-nfr-017) |

### NFR-018

**Khả năng tiếp cận luồng cốt lõi**

Các luồng đăng nhập, tìm/chọn phòng, tạo booking và quản lý đơn phải dùng được bằng bàn phím và truyền đạt được thông tin biểu mẫu/lỗi cho công nghệ hỗ trợ.

| Thuộc tính | Nội dung |
| --- | --- |
| Nhóm / mức ưu tiên | Tương tác / Should |
| Phụ trách theo vai trò | Frontend / QA |
| Kích thích / điều kiện | Kiểm luồng cốt lõi trên trang đầy đủ và trạng thái modal/lỗi; áp bộ tiêu chí A/AA được chọn từ WCAG 2.2 trong TC-NFR-018. |
| Tiêu chí nghiệm thu | 0 nút/ô nhập quan trọng không có accessible name, 0 bẫy bàn phím, focus nhìn thấy và thứ tự hợp lý; lỗi gắn với ô nhập, text thường có tương phản ≥4,5:1 và text lớn ≥3:1. 0 lỗi critical/serious còn mở trong bộ quét đã chọn, đồng thời qua kiểm tra thủ công tương ứng. |
| Phương pháp đo và bằng chứng | Dùng kiểm tự động kèm bàn phím và screen reader; lưu trang/trạng thái/viewport/công cụ. Bộ tiêu chí này là phạm vi chọn lọc, chỉ tuyên bố tuân thủ WCAG AA toàn bộ khi đã kiểm đầy đủ các tiêu chí áp dụng. |
| Hướng đáp ứng | Dùng thành phần semantic, label, mô tả lỗi, quản lý focus khi mở/đóng dialog và thiết kế tương phản; đưa case vào hồi quy FE. |
| Truy vết | UC-001, UC-029, UC-038, UC-014, UC-018; luồng client/management. |
| Hiện trạng hỗ trợ | EVD-14 trong [đánh giá source](implementation-status.md). Trạng thái Run 02: **CHUA_DU_DIEU_KIEN** (`0` lỗi axe serious/critical trên 20/20 tổ hợp Chromium; còn thiếu kiểm thủ công bàn phím/screen reader); xem [báo cáo Run 02](reports/2026-12-07-local-02/README.md). |
| Kịch bản kiểm chứng | [TC-NFR-018](verification-plan.md#tc-nfr-018) |

### NFR-019

**Tương thích trình duyệt và màn hình**

Các luồng cốt lõi phải hoạt động nhất quán trên ma trận trình duyệt và kích thước màn hình nghiệm thu.

| Thuộc tính | Nội dung |
| --- | --- |
| Nhóm / mức ưu tiên | Tương thích / tương tác / Should |
| Phụ trách theo vai trò | Frontend / QA |
| Kích thích / điều kiện | Chrome/Edge hai phiên bản ổn định gần nhất, Firefox ổn định tại thời điểm đo; Android Chrome và iOS Safari bản đang kiểm. Viewport rộng 360, 390, 768 và 1366 px; zoom desktop 200%. |
| Tiêu chí nghiệm thu | 100% case cốt lõi của ma trận qua; 0 lỗi chặn nhập, chọn phòng, xác nhận hoặc thao tác đơn. Không mất nút/nội dung quan trọng; không tràn ngang toàn trang ngoài vùng bảng được thiết kế cuộn riêng. Có số phiên bản và thiết bị thực/emulation trong báo cáo. |
| Phương pháp đo và bằng chứng | Chạy cùng fixture và case trên từng cặp trình duyệt/viewport, đối chiếu API network và ảnh bằng chứng; môi trường chưa kiểm phải ghi chưa đánh giá. |
| Hướng đáp ứng | Giữ layout linh hoạt, kiểm form/ngày/tiền, route guard và cookie cross-browser theo cấu hình thực; duy trì regression cho các luồng chính. |
| Truy vết | UC-001, UC-014–019, UC-029, UC-038, UC-052. |
| Hiện trạng hỗ trợ | EVD-14 trong [đánh giá source](implementation-status.md). Trạng thái Run 02: **CHUA_DU_DIEU_KIEN** (`0` tràn ngang trên 21/21 case Chromium 360/390/768/1366 px; còn thiếu Edge/Firefox/thiết bị thật và zoom 200%); xem [báo cáo Run 02](reports/2026-12-07-local-02/README.md). |
| Kịch bản kiểm chứng | [TC-NFR-019](verification-plan.md#tc-nfr-019) |

### NFR-020

**Ổn định tài nguyên khi vận hành kéo dài**

Hệ thống phải xử lý tải kéo dài trong ngân sách tài nguyên tham chiếu mà không cạn bộ nhớ, kết nối hoặc luồng thực thi.

| Thuộc tính | Nội dung |
| --- | --- |
| Nhóm / mức ưu tiên | Hiệu năng / tài nguyên / Should |
| Phụ trách theo vai trò | Backend / vận hành / QA |
| Kích thích / điều kiện | Soak 2 giờ ở E1/D1, cùng tỷ lệ L1 sau warm-up; dữ liệu phát sinh do tạo booking được ghi nhận riêng, không coi tăng dữ liệu nghiệp vụ là rò bộ nhớ. |
| Tiêu chí nghiệm thu | 0 OOM, 0 restart ngoài kế hoạch, tỷ lệ lỗi <1%, không mất iteration; RSS backend p95 trong cửa sổ đo ≤1,8 GiB khi giới hạn container 2 GiB. Kết nối DB không vượt giới hạn pool được cấu hình và số luồng không vượt ngân sách đã ghi trong cấu hình chạy. |
| Phương pháp đo và bằng chứng | Lấy mẫu CPU/RSS/heap/GC/thread/pool/đĩa mỗi 10 giây, ghi trước/sau soak và đối chiếu latency. Nếu đổi cấu hình hoặc dữ liệu thì mở run mới, không ghép số liệu từ hai cấu hình. |
| Hướng đáp ứng | Chốt heap/giới hạn container và DB pool, theo dõi query dài, tránh lưu kết quả/stream không giải phóng; phân trang và khóa có thời hạn phù hợp. Giữ headroom cho JVM native memory thay vì gán toàn bộ container cho heap. |
| Truy vết | NFR-001, NFR-002, NFR-011, NFR-015. |
| Hiện trạng hỗ trợ | EVD-01, EVD-09, EVD-12 trong [đánh giá source](implementation-status.md). Trạng thái lượt local: **CHUA_DU_DIEU_KIEN**; phạm vi/giới hạn xem [báo cáo đo local ngày 06/12/2026](reports/2026-12-06-local-01/README.md). |
| Kịch bản kiểm chứng | [TC-NFR-020](verification-plan.md#tc-nfr-020) |

## 5. Tài liệu liên quan

- [API](../api/README.md), [xác thực](../api/authentication.md), [quy ước API](../api/conventions.md).
- [Business rules](../business/module-scope-and-rules-draft.md), [ERD](../database/erd.md), [từ điển dữ liệu](../database/data-dictionary.md).
- Use Case: [Auth](../usecase/auth/README.md), [Booking](../usecase/booking/README.md), [Hotel](../usecase/hotel/README.md), [Inventory](../usecase/inventory/README.md), [Media](../usecase/media/README.md), [Payment](../usecase/payment/README.md), [Pricing](../usecase/pricing/README.md).

## 6. Cơ sở tham khảo

Cách tổ chức thuộc tính chất lượng tham khảo [ISO/IEC 25010:2023](https://www.iso.org/standard/78176.html); kiểm chứng bảo mật tham khảo [OWASP ASVS 5.0.0](https://asvs.owasp.org/). Đây là bộ yêu cầu theo phạm vi đồ án, không phải tuyên bố chứng nhận hoặc bao phủ toàn bộ tiêu chuẩn.
NFR-018 chọn một số tiêu chí A/AA từ [WCAG 2.2](https://www.w3.org/TR/WCAG22/); kiểm một tập con hoặc chỉ quét tự động chưa đủ kết luận conformance toàn site. Định nghĩa metric/threshold theo [k6 built-in metrics](https://grafana.com/docs/k6/latest/using-k6/metrics/reference/) và [k6 thresholds](https://grafana.com/docs/k6/latest/using-k6/thresholds/).
