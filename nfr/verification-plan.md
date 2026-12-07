# Kế hoạch kiểm chứng NFR

## 1. Nguyên tắc

Mỗi NFR có một TC-NFR; tiêu chí chính thức nằm ở [đặc tả yêu cầu](non-functional-requirements.md). Mục tiêu số và cấu hình dưới đây là đề xuất nghiệm thu cho đồ án, chưa phải số đo hoặc năng lực đã được xác nhận của VPS hiện tại.

Chỉ dùng môi trường kiểm thử có DB/tài khoản/provider test tách khỏi dữ liệu vận hành. Tài liệu này là kế hoạch. Đã thực hiện một phần tại [báo cáo đo local Run 01 (06/12/2026)](reports/2026-12-06-local-01/README.md) và kiểm chứng lại sau sửa lỗi tại [báo cáo Run 02 (07/12/2026)](reports/2026-12-07-local-02/README.md); các mục thiếu điều kiện và sai khác E1/D1/L1 được ghi trong báo cáo. Các lượt local dùng provider giả lập, không phải giao dịch VNPay/R2 thực.

## 2. Môi trường, dữ liệu và tải

### E1

| Thành phần | Profile tham chiếu đề xuất |
| --- | --- |
| Host ứng dụng/DB | Linux, 4 vCPU, 8 GiB RAM, SSD; ghi phiên bản OS/container engine và cấu hình thực vào báo cáo. |
| Backend | Java 21, image/commit cố định; giới hạn 2 vCPU và 2 GiB RAM, heap tối đa 1 GiB đề xuất để còn phần native; ghi pool DB/thread/timeouts thực dùng. |
| PostgreSQL | PostgreSQL 17, ngân sách 2 vCPU / 3 GiB RAM; dữ liệu D1 và index theo đúng migration. |
| Gateway / frontend | Cùng topology triển khai cần nghiệm thu, HTTPS bật; ghi digest FE/BE và cấu hình proxy. |
| Máy sinh tải | Máy riêng tối thiểu 2 vCPU / 2 GiB; cùng mạng kiểm thử, đồng hồ đồng bộ; ghi vị trí mạng và độ trễ cơ sở. |
| Provider | Phép đo L1 không dùng thao tác chờ provider. NFR-013 dùng test double có thể điều khiển delay/lỗi; thử tích hợp thật là lần riêng có tài khoản sandbox/fixture phù hợp. |

Đây không phải cấu hình đã thấy sẵn trong Compose. Nếu chỉ có môi trường khác E1, vẫn lưu kết quả để khảo sát nhưng ghi rõ sai khác và không tự đánh dấu đạt mục tiêu E1. Giữ một cấu hình trong toàn bộ lần chạy; sau thay đổi cấu hình mở mã run mới.

### D1

- 50 hotel ACTIVE và hợp đồng AFTER_DISCOUNT hiệu lực, 250 loại phòng ACTIVE, tổng 5.000 phòng vật lý. Giá dương đầy đủ 90 ngày; sức chứa và readiness/operational interval hợp lệ theo fixture.
- Ít nhất 20.000 booking lịch sử có hạng mục/giá đêm/trạng thái nhất quán, nằm ngoài kỳ dùng cho benchmark; thêm tập payment/refund cho kiểm tài chính. Ghi chính xác số hàng và phạm vi thời gian đã nạp.
- 200 khách hoạt động/đã xác minh; tối thiểu hai Owner và hai hotel độc lập để kiểm cách ly, tài khoản Manager/Receptionist/Admin và một số tài khoản bị khóa/thu hồi phân công.
- Chọn D = ngày nghiệp vụ hiện tại +14; booking benchmark ở [D,D+2), quantity=1, không voucher, phân bổ tài nguyên đủ phòng. Ghi nhận lượng booking mới và hold hết hạn, không bỏ qua 409 phát sinh vì fixture hết phòng.
- PUT rates dùng tập loại phòng riêng để không tự làm thay đổi tổng giá của fixture booking đang đo. GET bảng giá/availability và tìm kiếm ghi rõ bộ lọc, page/size, số hotel khớp.
- Bộ ảnh kiểm thử có ảnh hợp lệ/không hợp lệ, tệp tại biên 5 MiB và pixel, cùng 10 ảnh mẫu có checksum cho phục hồi. Tệp ảnh và DB phải tham chiếu cùng bộ fixture.

D1 là bộ dữ liệu cần chuẩn bị cho nghiệm thu, không phải mô tả dữ liệu seed đã tồn tại trong repository. Sau nạp phải kiểm FK, snapshot, số hàng và kịch bản dương trước khi chạy tải. Dữ liệu báo cáo dùng giả lập, không đưa secret hoặc thông tin khách thật vào artifact.

### L1

1. Warm-up 2 phút trong lần riêng; không gộp số warm-up vào kết quả nghiệm thu.
2. Đo ổn định 30 phút ở **20 request/giây**: read 16 req/s, write 3 req/s, auth 1 req/s. Mỗi iteration dùng đúng một HTTP request chính; các request phụ phải có budget/tag riêng và được ghi nhận.
3. Read gồm tìm kiếm, availability, chi tiết hotel và quote theo fixture. Write phân bổ đều PUT rates và tạo booking (mỗi loại trung bình 1,5 req/s). Auth là login hợp lệ; không gọi liên tục refresh bằng cùng token cũ.
4. Đề xuất pre-allocated 60 VU, tối đa 120 VU để duy trì arrival rate; số VU thực và dropped_iterations phải được lưu. 60 VU không có nghĩa 60 request luôn chạy đồng thời.
5. Mỗi endpoint được chọn có tối thiểu 1.000 mẫu. Cần fixture đủ và phân bổ arrival rate để đạt mẫu, không tạo tổng percentile che một endpoint ít mẫu/chậm.
6. Lặp 3 lần độc lập từ cùng snapshot fixture. Từng lần phải qua tiêu chí; không lấy trung bình ba p95 rồi kết luận đạt. Nếu một run sai cấu hình, lưu lý do loại và thay bằng một run đầy đủ.

Tỷ lệ lỗi ngoài dự kiến được kiểm từ status và nội dung theo fixture; 5xx/timeout/lỗi mạng luôn là lỗi. Test âm và tranh phòng được chạy riêng, trong đó 401/403/404/409 dự kiến là kết quả đúng của case đó.

### Mẫu threshold cho k6

Đây là phần cấu hình tham khảo cần ghép với bộ request/fixture và arrival rate của L1, chưa phải một load script hoàn chỉnh có trong repo:

```javascript
export const options = {
  thresholds: {
    'http_req_duration{nfr:read}': ['p(95)<=1000', 'p(99)<=2000'],
    'http_req_duration{nfr:write}': ['p(95)<=2000', 'p(99)<=4000'],
    'http_req_duration{nfr:auth}': ['p(95)<=2500', 'p(99)<=5000'],
    'http_req_failed{nfr:read}': ['rate<0.01'],
    'http_req_failed{nfr:write}': ['rate<0.01'],
    'http_req_failed{nfr:auth}': ['rate<0.01'],
    dropped_iterations: ['count==0'],
  },
};
```

Đặt thêm threshold/tag theo từng endpoint, dùng tên route mẫu thay UUID. Kiểm nội dung thành công và đếm lỗi nghiệp vụ ngoài dự kiến bằng metric/check tương ứng; http_req_failed mặc định không thay kiểm nội dung body. Ngưỡng phải có exit code/báo cáo, không chỉ có câu lệnh check. Tham khảo [k6 thresholds](https://grafana.com/docs/k6/latest/using-k6/thresholds/) và [dropped iterations](https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/dropped-iterations/).

RSS ở NFR-020 là bộ nhớ resident của tiến trình Java backend, lấy từ procfs hoặc metric tương đương và quy về GiB. Memory usage của docker stats/cgroup cần được ghi tên riêng nếu bao gồm cache/thành phần khác; không thay trực tiếp cho RSS mà không nêu cách quy đổi.

Một mẫu availability gồm ba request frontend, actuator health và API cities thực hiện cùng kỳ 30 giây; mẫu chỉ đạt khi cả ba trả đúng kết quả trong 5 giây mỗi request. Mất dữ liệu collector vẫn được ghi là mẫu chưa đạt. Chu kỳ backup cần có dư địa cho thời gian tạo/chuyển bản sao, để tuổi mốc dữ liệu khôi phục nhất quán luôn đáp ứng RPO 24 giờ, không chỉ có lịch gọi job mỗi 24 giờ.

## 3. Kịch bản kiểm chứng

### TC-NFR-001

**Thời gian phản hồi tra cứu và báo giá** — [NFR-001](non-functional-requirements.md#nfr-001).

| Mục | Nội dung |
| --- | --- |
| Chuẩn bị | Chuẩn bị E1/D1, các bộ lọc hợp lệ và request tra cứu/quote được gắn tag cố định. |
| Thực hiện | Chạy L1 ba lần; giữ nguyên tham số/cấu hình; lưu mẫu từng endpoint. |
| Kiểm tra | So percentile/số mẫu/tỷ lệ lỗi và iteration với NFR-001. |
| Bằng chứng phải lưu | Summary + dữ liệu thô k6, cấu hình tải, snapshot dữ liệu, CPU/DB query và digest. |

### TC-NFR-002

**Thời gian phản hồi ghi dữ liệu và đăng nhập** — [NFR-002](non-functional-requirements.md#nfr-002).

| Mục | Nội dung |
| --- | --- |
| Chuẩn bị | Fixture booking đủ năng lực; tập PUT rates riêng; tài khoản login đúng, provider không thuộc request đo. |
| Thực hiện | Chạy write/auth trong L1; kiểm status/body và số bản ghi sau tạo. |
| Kiểm tra | Dùng ngưỡng riêng write/auth; mẫu lỗi/timeout không bị loại; đối chiếu tính đúng dữ liệu. |
| Bằng chứng phải lưu | Metric theo endpoint, fixture cấp phát, báo cáo DB và ba run độc lập. |

### TC-NFR-003

**Giới hạn thử đăng nhập sai** — [NFR-003](non-functional-requirements.md#nfr-003).

| Mục | Nội dung |
| --- | --- |
| Chuẩn bị | Cửa sổ rate limit xác định; đồng hồ test điều khiển; cặp IP/email và cặp đối chứng. |
| Thực hiện | Gửi 11 lần sai trong 60 giây, đổi cặp khóa, rồi tiến clock qua hạn và thử lại. |
| Kiểm tra | Lần 11 bị 429; cửa sổ phục hồi; không khóa vĩnh viễn hoặc lộ việc email tồn tại. |
| Bằng chứng phải lưu | Request/response được che bí mật, timestamp/key đã ẩn danh và kết quả bộ đếm. |

### TC-NFR-004

**Toàn vẹn đặt phòng khi có cạnh tranh** — [NFR-004](non-functional-requirements.md#nfr-004).

| Mục | Nội dung |
| --- | --- |
| Chuẩn bị | Một room type chỉ còn 1 phòng liên tục 2 đêm; toàn bộ request khác nhau đều hợp lệ và chưa hết hold. |
| Thực hiện | Dùng barrier cho 100 request; lặp 20 fixture/vòng; thêm một vòng tiêm lỗi ở bước giữa transaction. |
| Kiểm tra | Đếm đúng 1 thành công/vòng, các lần còn lại thiếu phòng; kiểm 0 mồ côi và rollback. Test 20 luồng sẵn có chỉ là điểm khởi đầu. |
| Bằng chứng phải lưu | Báo cáo concurrency, kết quả SQL theo booking và failure injection. |

### TC-NFR-005

**Không lặp tác động khi gửi lại yêu cầu** — [NFR-005](non-functional-requirements.md#nfr-005).

| Mục | Nội dung |
| --- | --- |
| Chuẩn bị | Fixture key và callback ký hợp lệ bằng secret test, gồm callback đến muộn; kiểm nguồn số tiền và hạn. |
| Thực hiện | Gửi đồng thời/gọi lại như NFR; restart giữa đợt; ép lỗi ghi refund rồi gửi lại IPN. |
| Kiểm tra | Không thêm booking/confirm/refund trùng; lịch sử thu đến muộn giữ đúng trạng thái. Không gọi refund provider thật cho case replay IPN. |
| Bằng chứng phải lưu | Số hàng DB trước/sau, mã ACK, ID giao dịch, test report và trace được che secret. |

### TC-NFR-006

**Phát hiện cập nhật từ phiên bản cũ** — [NFR-006](non-functional-requirements.md#nfr-006).

| Mục | Nội dung |
| --- | --- |
| Chuẩn bị | Voucher enabled ban đầu và version biết trước; danh sách các endpoint version lấy từ OpenAPI. |
| Thực hiện | 20 request cùng version thay cùng trạng thái, rồi đọc lại; thêm test stale cho các tài nguyên còn lại. |
| Kiểm tra | Một write vòng voucher; 409 các request cũ; không có lịch sử ma. Endpoint không có expectedVersion không được gán tiêu chí này. |
| Bằng chứng phải lưu | Version DB trước/sau, response và danh sách endpoint đã bao phủ. |

### TC-NFR-007

**Phân quyền và cách ly phạm vi dữ liệu** — [NFR-007](non-functional-requirements.md#nfr-007).

| Mục | Nội dung |
| --- | --- |
| Chuẩn bị | Ma trận actor/tài nguyên hai hotel, dữ liệu cá nhân A/B, trạng thái khóa và phân công thu hồi. |
| Thực hiện | Gọi từng request dương/âm, hoán đổi UUID và thử quyền không có ở server, bao gồm public media/review. |
| Kiểm tra | Mọi case theo hợp đồng và 0 thay đổi ngoài phạm vi; thử 404 có chủ ý để tránh lộ tài nguyên. |
| Bằng chứng phải lưu | Ma trận quyền có kết quả từng dòng, body đã ẩn PII và DB diff theo fixture. |

### TC-NFR-008

**Bảo vệ thông tin xác thực và vòng đời phiên** — [NFR-008](non-functional-requirements.md#nfr-008).

| Mục | Nội dung |
| --- | --- |
| Chuẩn bị | Tài khoản test, token family và thời điểm hết hạn xác định; metadata/hash kiểm qua quyền kiểm thử. |
| Thực hiện | Kiểm hash, login/refresh, token cũ, JWT hết hạn/auth_version sai và CSRF cookie. |
| Kiểm tra | So đủ tiêu chí vòng đời/hash của NFR; kiểm cả trường hợp dương sau rotation. |
| Bằng chứng phải lưu | Metadata kiểm hash không có plaintext, token fingerprint, kết quả clock và test report. |

### TC-NFR-009

**Bảo vệ kênh truyền và cookie trên HTTPS** — [NFR-009](non-functional-requirements.md#nfr-009).

| Mục | Nội dung |
| --- | --- |
| Chuẩn bị | Domain/certificate/gateway nghiệm thu và account test; HTTP/HTTPS, TLS protocol và Set-Cookie. |
| Thực hiện | Thử HTTP, TLS cũ và HTTPS; ghi cookie flags, refresh có/thiếu CSRF tương ứng. |
| Kiểm tra | Đủ tiêu chí TLS/redirect/cookie; không có auth cookie truyền HTTP. |
| Bằng chứng phải lưu | Thông tin certificate/protocol và header đã che giá trị, không lưu private key. |

### TC-NFR-010

**Giới hạn đầu vào và kiểm nội dung upload** — [NFR-010](non-functional-requirements.md#nfr-010).

| Mục | Nội dung |
| --- | --- |
| Chuẩn bị | Bộ JSON/ảnh biên, ảnh bytes sai tên, quá byte/pixel; lưu checksum/loại tệp trước gửi. |
| Thực hiện | Gửi tại biên/ngoài biên qua gateway và trực tiếp đường test service nếu cần phân biệt lớp chặn. |
| Kiểm tra | Đúng status/code của lớp nhận request, fixture dương qua; kiểm 0 ghi dữ liệu sai và cleanup theo trạng thái. |
| Bằng chứng phải lưu | Bảng fixture, size/pixel/format, status/body, metadata DB/R2 và kết quả cleanup. |

### TC-NFR-011

**Khả dụng của dịch vụ web cốt lõi** — [NFR-011](non-functional-requirements.md#nfr-011).

| Mục | Nội dung |
| --- | --- |
| Chuẩn bị | Collector ngoài gateway, lịch probe 30 giây và cửa sổ 30 ngày; kỳ vọng frontend/health/API. |
| Thực hiện | Thu probe liên tục; đánh dấu bảo trì nhưng vẫn tính trong tổng; đối chiếu lần bị thiếu. |
| Kiểm tra | Tính good/scheduled; chưa đủ cửa sổ ghi CHUA_DU_DIEU_KIEN. |
| Bằng chứng phải lưu | Dữ liệu timestamp, kết quả từng probe, công thức SLO và khoảng trống giám sát. |

### TC-NFR-012

**Sao lưu và phục hồi dữ liệu** — [NFR-012](non-functional-requirements.md#nfr-012).

| Mục | Nội dung |
| --- | --- |
| Chuẩn bị | Bản sao lưu ngoài host, danh mục R2/cấu hình và máy phục hồi độc lập; fixture ảnh mẫu/checksum. |
| Thực hiện | Ghi t0 sự cố mô phỏng; restore DB/cấu hình/đối tượng cần thiết, chạy smoke và ghi t1 khi phục vụ được. |
| Kiểm tra | RTO=t1−t0; RPO từ mốc dữ liệu cuối khôi phục nhất quán so với t0; kiểm FK và luồng tiền/phòng/ảnh. |
| Bằng chứng phải lưu | Log sao lưu/restore đã che secret, thời điểm nhất quán, checklist dữ liệu và smoke report. |

### TC-NFR-013

**Lỗi dịch vụ ngoài và kết quả chưa xác định** — [NFR-013](non-functional-requirements.md#nfr-013).

| Mục | Nội dung |
| --- | --- |
| Chuẩn bị | Test double trả chậm/treo/5xx và điểm tiêm lỗi DB sau khi cổng nhận lệnh; không gọi tiền thật. |
| Thực hiện | Lần lượt tiêm lỗi VNPay, Google, SMTP, R2; đo cả xử lý retry/cleanup và dấu vết khi kết quả chưa chốt. |
| Kiểm tra | Không thành công giả, có đường đối soát và deadline toàn request đạt; thiếu cơ chế thì KHONG_DAT hoặc CHUA_DU_DIEU_KIEN theo lý do. |
| Bằng chứng phải lưu | Timeline phía ứng dụng/gateway giả, DB state, attempt/trace và số lần gửi. |

### TC-NFR-014

**Chẩn đoán lỗi và bảo vệ dữ liệu trong log** — [NFR-014](non-functional-requirements.md#nfr-014).

| Mục | Nội dung |
| --- | --- |
| Chuẩn bị | Chuỗi đánh dấu bí mật test và lỗi được chủ động kích hoạt; log app/gateway/CI và kho lưu lịch sử. |
| Thực hiện | Tạo lỗi/chuyển trạng thái, tìm theo traceId và quét chuỗi secret; kiểm dữ liệu công khai/retention. |
| Kiểm tra | Lỗi theo hợp đồng có trace, 500 khớp log; không lộ secret; truy vấn được log đủ 14 ngày. |
| Bằng chứng phải lưu | Mẫu log đã che dữ liệu, kết quả quét và chính sách/quyền kho log có kiểm chứng. |

### TC-NFR-015

**Giám sát và cảnh báo có thể hành động** — [NFR-015](non-functional-requirements.md#nfr-015).

| Mục | Nội dung |
| --- | --- |
| Chuẩn bị | Rule cảnh báo, ngưỡng, kênh nhận và người xử lý đã cấu hình; ghi đồng hồ hai bên. |
| Thực hiện | Mô phỏng outage, tỷ lệ 5xx và disk threshold; chờ cửa sổ đạt rồi đối chiếu sự kiện alert/recovery. |
| Kiểm tra | Đủ thông tin và thời gian gửi như NFR-015; một lần curl health thành công không thay case cảnh báo. |
| Bằng chứng phải lưu | Timeline trạng thái/rule/notification, config được che secret và sự kiện phục hồi. |

### TC-NFR-016

**Kiến trúc có thể kiểm thử và bảo trì** — [NFR-016](non-functional-requirements.md#nfr-016).

| Mục | Nội dung |
| --- | --- |
| Chuẩn bị | Môi trường CI với Java/Node/dependency/Docker; commit và suite phù hợp phạm vi thay đổi. |
| Thực hiện | Chạy backend clean verify, FE npm run check và ModularityTests theo pipeline. |
| Kiểm tra | Exit code đạt, có số test thực >0 cho suite quan trọng; skip/infrastructure lỗi không coi là pass. |
| Bằng chứng phải lưu | CI URL/commit, lệnh, test reports, số test/skip và kết quả module check. |

### TC-NFR-017

**Triển khai và nâng cấp schema có kiểm chứng** — [NFR-017](non-functional-requirements.md#nfr-017).

| Mục | Nội dung |
| --- | --- |
| Chuẩn bị | Bản image theo digest, snapshot schema cũ thực và DB trắng, bộ migration candidate. |
| Thực hiện | Chạy guard/fresh/upgrade, deploy lên môi trường nghiệm thu, kiểm public health/smoke; diễn tập lỗi/khôi phục. |
| Kiểm tra | Đủ tiêu chí bất biến/schema và release metadata; chỉ nhận release khi smoke qua. Không suy baseline Git là trạng thái DB VPS. |
| Bằng chứng phải lưu | Flyway history, diff migrations, hai digest, release snapshot và timeline phục hồi. |

### TC-NFR-018

**Khả năng tiếp cận luồng cốt lõi** — [NFR-018](non-functional-requirements.md#nfr-018).

| Mục | Nội dung |
| --- | --- |
| Chuẩn bị | Các trang/trạng thái luồng cốt lõi và dữ liệu test; công cụ quét, bàn phím, screen reader. |
| Thực hiện | Kiểm accessible name, keyboard/focus, label/lỗi và contrast; kết hợp quét tự động với kiểm thủ công. |
| Kiểm tra | Đạt bộ tiêu chí được chọn ở NFR-018; ghi phạm vi chọn lọc và lỗi còn mở. |
| Bằng chứng phải lưu | Ma trận trang/trạng thái/tiêu chí, ảnh hoặc video và báo cáo công cụ. |

### TC-NFR-019

**Tương thích trình duyệt và màn hình** — [NFR-019](non-functional-requirements.md#nfr-019).

| Mục | Nội dung |
| --- | --- |
| Chuẩn bị | Ma trận browser/thiết bị/viewport của NFR; ghi số phiên bản và cách emulation. |
| Thực hiện | Chạy cùng flow login/tìm/chọn/booking/quản lý đơn, thử zoom và kiểm hiển thị các action. |
| Kiểm tra | Mọi case ma trận đạt; browser chưa có thiết bị/engine kiểm ghi chưa đánh giá. |
| Bằng chứng phải lưu | Bảng từng môi trường, kết quả flow, ảnh và lỗi network/console liên quan. |

### TC-NFR-020

**Ổn định tài nguyên khi vận hành kéo dài** — [NFR-020](non-functional-requirements.md#nfr-020).

| Mục | Nội dung |
| --- | --- |
| Chuẩn bị | E1/D1, giới hạn container/heap/pool/thread ghi cụ thể, collector mẫu mỗi 10 giây. |
| Thực hiện | Warm-up rồi soak 2 giờ với cơ cấu L1; ghi lượng dữ liệu mới và việc hold hết hạn. |
| Kiểm tra | So RSS/error/iteration/restart/pool/thread với NFR, đối chiếu latency; không đổi limit giữa run. |
| Bằng chứng phải lưu | Series tài nguyên, GC/pool, lỗi/restart và số hàng DB trước/sau. |

## 4. Công cụ và lệnh kiểm tra dự kiến

Backend CI hiện chạy trên Ubuntu với wrapper; ví dụ đúng phạm vi mã nguồn backend:

```bash
bash ./mvnw --batch-mode --no-transfer-progress clean verify
```

Frontend đã có script tổng hợp:

```bash
npm run check
```

Các lệnh này kiểm build/test có sẵn, không thực hiện toàn bộ 20 TC. Bộ load test, kiểm browser, fault injection, backup/restore và hệ thống alert còn cần được chuẩn bị theo từng case; không có giả định rằng repo hiện đã có mọi script đó.

## 5. Kết luận và điều kiện dừng

Đánh giá từng NFR bằng [mẫu báo cáo](acceptance-report-template.md). Must không đạt phải có kết quả xử lý trước khi nghiệm thu phạm vi đó; Should chưa đạt được ghi thành sai lệch với ảnh hưởng và kế hoạch. Không có dữ liệu, thời gian hoặc môi trường phù hợp thì giữ CHUA_DU_DIEU_KIEN.

Khi fixture lỗi, provider gọi nhầm, backlog/mất mẫu hoặc cấu hình thay đổi, ghi run không hợp lệ và lý do. Sửa điều kiện đo rồi mở run mới; giữ dữ liệu run cũ để giải thích. Bất kỳ vi phạm toàn vẹn/quyền/secret nào là lỗi riêng cần xử lý, không được bỏ qua chỉ vì p95 đạt.
