import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url));
const read=n=>JSON.parse(fs.readFileSync(path.join(dir,n),'utf8').replace(/^\uFEFF/,''));
const a=read('analysis.json'),load=read('load-run-metadata.json'),env=read('environment.json'),media=read('media-results.json'),browser=read('browser-results.json'),restore=read('restore-results.json');
const out=path.join(dir,'publish'),report=path.join(out,'reports/2026-12-06-local-01');fs.mkdirSync(path.join(report,'evidence'),{recursive:true});fs.mkdirSync(path.join(report,'screenshots'),{recursive:true});
const reasons=[
 ['001','CHUA_DU_DIEU_KIEN','Có số đo 30 phút / từng endpoint; chưa đủ 3 lượt độc lập trên E1.'],
 ['002','CHUA_DU_DIEU_KIEN','Có số đo booking/rates/login; giữ nguyên lỗi 500 trong tỷ lệ lỗi. Chưa đủ 3 lượt E1.'],
 ['003','KHONG_DAT','11 lần sai trong 2,315 giây đều 401; lần 11 không bị 429.'],
 ['004','DAT','Phạm vi local: 100 request ×20 vòng, mỗi vòng 1 booking/99 thiếu phòng; lỗi giữa transaction rollback sạch.'],
 ['005','DAT','Phạm vi local/provider giả: cùng key chỉ 1 booking, đổi nội dung trả 409; IPN/restart/thu muộn/rollback refund đều qua.'],
 ['006','CHUA_DU_DIEU_KIEN','Voucher 20 request: 1 ghi, 19×409, version 1; chưa lập đủ bằng chứng stale version cho 100% endpoint khai báo version.'],
 ['007','CHUA_DU_DIEU_KIEN','Các case chọn lọc 401/404 và đối chứng Owner 200 qua; chưa bao phủ toàn bộ ma trận actor/tài nguyên/thu hồi.'],
 ['008','CHUA_DU_DIEU_KIEN','PBKDF2 600.000 vòng/salt 16 byte, TTL, rotation/replay, đổi mật khẩu và CSRF đã kiểm; chưa đủ toàn bộ vòng đời/expiry/account-state theo kế hoạch.'],
 ['009','CHUA_DU_DIEU_KIEN','Đo HTTP local; chưa kiểm domain/gateway/certificate/TLS công khai.'],
 ['010','CHUA_DU_DIEU_KIEN','10/10 case media tại API/service qua với S3 test double; chưa kiểm giới hạn tại gateway triển khai và R2 thật.'],
 ['011','CHUA_DU_DIEU_KIEN','Chưa có cửa sổ 30 ngày và probe bên ngoài gateway.'],
 ['012','CHUA_DU_DIEU_KIEN','pg_restore 2,057 giây; checksum 6 bảng và smoke qua. Chưa đo RPO/RTO đầy đủ, bản sao ngoài máy, 7 ngày backup hoặc R2.'],
 ['013','KHONG_DAT','Mô phỏng PUT hoàn tất sau timeout: DB DELETED nhưng kho giả còn 1 object; chưa đối soát được kết quả chưa xác định.'],
 ['014','CHUA_DU_DIEU_KIEN','500 có code/traceId khớp log; chưa kiểm lưu log 14 ngày và toàn bộ điểm phát sinh bí mật.'],
 ['015','CHUA_DU_DIEU_KIEN','Chưa có collector/kênh cảnh báo được cấu hình để đo thời gian phát hiện và nhận cảnh báo.'],
 ['016','KHONG_DAT','Backend verify 885 test qua; frontend check còn 1 test lỗi trong 684 test.'],
 ['017','CHUA_DU_DIEU_KIEN','Fresh schema và hai migration-upgrade test qua; chưa thực hiện release/rollback qua topology triển khai công khai.'],
 ['018','KHONG_DAT','36/40 tổ hợp trang/viewport/browser có ít nhất 1 lỗi axe mức serious; có lỗi tương phản và label/name.'],
 ['019','KHONG_DAT','8/40 tổ hợp bị tràn ngang trên 360/390 px; thiếu các phiên bản/browser/device khác trong ma trận.'],
 ['020','CHUA_DU_DIEU_KIEN','Có RSS/thread/DB/restart trong 30 phút; chưa đủ soak 2 giờ.']
];
const statuses=reasons.map(([n,status,detail])=>({id:'NFR-'+n,status,detail}));
const names={search:'Tìm khách sạn',detail:'Chi tiết khách sạn',availability:'Phòng trống',quote:'Báo giá',booking:'Tạo booking',rates:'PUT giá phòng',login:'Đăng nhập'};
const order=['search','detail','availability','quote','booking','rates','login'];
const metrics=order.map(e=>a.endpoints.find(x=>x.endpoint===e));
const fmt=n=>Number(n).toFixed(2),dt=s=>new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',dateStyle:'short',timeStyle:'medium'}).format(new Date(s));
const thresholdRows=metrics.map(x=>{const read=['search','detail','availability','quote'].includes(x.endpoint),p95=read?1000:x.endpoint==='login'?2500:2000,p99=read?2000:x.endpoint==='login'?5000:4000;return {...x,p95TargetMs:p95,p99TargetMs:p99,localThresholdPass:x.samples>=1000&&x.p95Ms<=p95&&x.p99Ms<=p99&&x.errorRate<.01&&a.dropped===0};});
const result={runId:'2026-12-06-local-01',scope:'Local survey and selected functional acceptance; not E1/public deployment certification',generatedAt:new Date().toISOString(),statuses,metrics:thresholdRows,httpRequests:a.httpRequests,mainRequests:a.mainRequests,auxRequests:a.auxRequests,droppedIterations:a.dropped,resources:a.resources,afterCounts:load.afterCounts,backendTests:{tests:885,failures:0,errors:0,skipped:0},frontendTests:{tests:684,passed:683,failed:1},mediaCases:{passed:media.tests.filter(x=>x.pass).length,total:media.tests.length},browserScans:{total:40,seriousCases:36,horizontalOverflowCases:8},limits:load.deviations};
fs.writeFileSync(path.join(report,'results.json'),JSON.stringify(result,null,2));
fs.writeFileSync(path.join(report,'metrics.csv'),'endpoint,samples,p95_ms,p99_ms,unexpected_errors,error_percent,p95_target_ms,p99_target_ms,local_threshold_pass\n'+thresholdRows.map(x=>[x.endpoint,x.samples,x.p95Ms,x.p99Ms,x.unexpectedErrors,x.errorRate*100,x.p95TargetMs,x.p99TargetMs,x.localThresholdPass].join(',')).join('\n')+'\n');
const statusCounts=Object.fromEntries(['DAT','KHONG_DAT','CHUA_DU_DIEU_KIEN'].map(s=>[s,statuses.filter(x=>x.status===s).length]));
const text=`# Báo cáo đo NFR — 06/12/2026

**Run:** \`2026-12-06-local-01\` · **Phạm vi:** khảo sát local và kiểm chức năng chọn lọc.

Kết quả: **${statusCounts.DAT} NFR đạt trong phạm vi local, ${statusCounts.KHONG_DAT} không đạt, ${statusCounts.CHUA_DU_DIEU_KIEN} chưa đủ điều kiện nghiệm thu đầy đủ**. Các phép đo đã thực thi; ngưỡng yêu cầu giữ nguyên. Kết quả không chứng nhận E1, VPS, TLS công khai, availability 30 ngày hoặc soak 2 giờ.

## 1. Môi trường và phiên bản

| Thành phần | Giá trị thực |
| --- | --- |
| Host | Windows ${load.host.release}, ${load.host.cpu}, ${load.host.cpus} logical CPU, ${fmt(load.host.memoryBytes/2**30)} GiB RAM |
| Docker | Linux containers trên WSL2; engine 29.5.3; backend/DB/load generator dùng chung máy vật lý |
| Backend | Working tree BE HEAD \`${env.repositories[0].head.slice(0,7)}\`; Spring Boot 4.1.1; Temurin 21.0.13.1; 2 CPU / 2 GiB, heap tối đa 1 GiB |
| DB | PostgreSQL 17.10, 2 CPU / 3 GiB; DB riêng \`nfr\`, không dùng DB vận hành |
| Load generator | k6 2.4.0, 2 CPU / 2 GiB; image được giữ theo digest |
| Frontend | Working tree HEAD \`${env.repositories[1].head.slice(0,7)}\`, **có thay đổi chưa commit từ trước lần đo**; React 19.3.1, Vite 8.3.5, Vitest 5.0.5 |
| Browser/axe | Chrome 158.0.8127.108; Edge 158.0.4370.61; axe-core ${browser.axeVersion}; headless, 360/390/768/1366 ×900 px |
| Đường truy cập tải | HTTP trực tiếp backend trong mạng Docker; không có gateway/TLS/độ trễ Internet |
| Provider | VNPay merchant/khóa giả; DNS provider trỏ loopback. S3 là test double riêng. Không gửi giao dịch, lệnh hoàn hoặc tệp lên provider thật |

JAR SHA-256: \`${env.artifacts.backendJarSha256}\`. [Environment và trạng thái working tree](evidence/environment.json) ghi digest image và manifest source. Các kiểm khác chạy trên container/DB phục hồi riêng trong cùng host; đây cũng là sai khác với E1. Không sửa source sản phẩm để làm kết quả qua.

## 2. Dữ liệu và tải thực thi

- Dữ liệu chính: 50 hotel ACTIVE, 250 room type, 5.000 phòng, 200 khách đã xác minh, hai Owner và hợp đồng AFTER_DISCOUNT hiệu lực; 90 ngày giá dương.
- 20.000 booking lịch sử, 20.000 item, 40.000 giá đêm; các kỳ lịch sử cách kỳ benchmark. Đây là dữ liệu tổng hợp, không phải dữ liệu khách thật hay bộ đối soát tài chính hoàn chỉnh.
- Thêm fixture độc lập 1 hotel/1 room type/1 phòng cho tranh phòng: tổng trước tải 51 hotel, 251 room type, 5.001 phòng, 22.590 rate, 202 user. Chưa có bộ ảnh R2/Manager/Receptionist/Admin đầy đủ như D1.
- Kỳ benchmark: **20–22/12/2026**, 1 phòng, 2 người lớn, tổng 2.000.000 VND. Booking dùng room type 1–4; PUT rates dùng room type thứ 5 mỗi hotel.
- Warm-up 2 phút riêng; sau đó xóa booking warm-up khỏi DB đo. Bắt đầu lượt đo: **${dt(load.stages.find(x=>x.name==='survey-01').startedAt)}**, kết thúc: **${dt(load.stages.find(x=>x.name==='survey-01').finishedAt)}** (UTC+7).
- Một lượt **30 phút, 20 request chính/giây**: 16 đọc +3 ghi +1 login; booking/rates mỗi loại 1,5/s. 60 VU cấp trước, tối đa 120; không đồng nghĩa 60 request luôn đồng thời.
- ${a.mainRequests} request chính, ${a.auxRequests} login phụ cho setup/đổi access token gần hết hạn; tổng ${a.httpRequests} HTTP request của k6. Request phụ có tag riêng, không trộn vào percentile endpoint. Dropped iterations: **${a.dropped}**.
- Chỉ thực hiện **1 lượt**, thiếu 2 lượt độc lập còn lại của L1 và soak 2 giờ. Không dùng kết quả một lượt để đổi NFR-001/002/020 thành DAT đầy đủ.

## 3. Số đo API

Đơn vị latency: ms, gồm mẫu lỗi; percentile tính tuyến tính từ dữ liệu thô k6. Không gồm warm-up hay login phụ.

| API | Số mẫu | p95 | p99 | Lỗi ngoài dự kiến | Tỷ lệ lỗi | Ngưỡng local |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
${thresholdRows.map(x=>`| ${names[x.endpoint]} | ${x.samples} | ${fmt(x.p95Ms)} | ${fmt(x.p99Ms)} | ${x.unexpectedErrors} | ${fmt(x.errorRate*100)}% | ${x.localThresholdPass?'Qua':'Không qua'} |`).join('\n')}

Ngưỡng: đọc p95≤1.000/p99≤2.000; ghi p95≤2.000/p99≤4.000; login p95≤2.500/p99≤5.000; mỗi endpoint ≥1.000 mẫu, lỗi <1%, dropped=0. Các ngưỡng của lượt local không thay thế điều kiện E1/3 lượt.

**Lỗi tạo booking có thật:** lúc 12:48:16 UTC+7 trả 500, trace \`ece52cd3841349ed8b7e8a76f748ac3b\`. DB báo trùng \`BK-20261206-B3C6A0\` tại \`uq_bookings_booking_code\`; mã đã tồn tại từ request \`nfr-survey-01-344\`. \`CreateBookingService.generateBookingCode\` lấy 6 ký tự hex đầu UUID và chưa xử lý retry cho va chạm này. Mẫu lỗi được giữ trong bảng trên. [Log bằng chứng](evidence/booking-code-collision.log).

DB sau tải: ${JSON.stringify(load.afterCounts)}. Số booking thành công được đối chiếu với số request 201; lỗi kỹ thuật không được coi là thiếu phòng dự kiến.

[Metrics CSV](metrics.csv) · [Summary k6](evidence/survey-01-summary.json) · [Dữ liệu thô gzip](evidence/survey-01-raw.json.gz) · [Phân tích](evidence/analysis.json)

## 4. Kiểm toàn vẹn, phiên và upload

| Phép thử | Kết quả thực |
| --- | --- |
| 100 request tranh 1 phòng ×20 vòng | Mỗi vòng đúng 1×201 +99×409 INSUFFICIENT_INVENTORY; DB mỗi vòng 1 booking/1 item/2 hold |
| Lỗi giữa giữ chỗ đêm thứ hai | 500; 0 booking/item/hold sau rollback; bỏ trigger lỗi và gọi lại được 201 |
| 20 request cùng Idempotency-Key | Cùng một booking ID, đúng 1 hàng DB; đổi nội dung cùng key trả 409 IDEMPOTENCY_CONFLICT |
| 100 IPN thanh toán hợp lệ | Một ACK 00, 99 ACK 02; booking CONFIRMED, một lịch sử confirm, hai hold CONFIRMED, không refund |
| Thu muộn + lỗi ghi refund | Lỗi ghi refund trả ACK 99 và payment vẫn PENDING; bỏ lỗi rồi gửi 100 IPN: một ghi nhận thu, một refund, booking vẫn EXPIRED |
| Replay sau restart | 100 callback cho mỗi payment normal/late đều ACK 02; không thêm confirm/refund |
| 20 cập nhật voucher cùng version | Một 200, 19×409 VOUCHER_VERSION_CONFLICT; enabled=false, version=1 |
| Phân quyền chọn lọc | Không token/sai token 401; Customer/Owner ngoài hotel nhận 404; đúng Owner nhận 200; đọc booking khách khác nhận 404 |
| Mật khẩu/phiên | Hai mật khẩu mới có salt khác nhau, 16 byte; đối chiếu PBKDF2-SHA256 600.000 vòng khớp; token cũ sau đổi mật khẩu bị 401 |
| TTL/refresh/CSRF | Access TTL 900 s; refresh ~604.800 s; rotation không kéo dài expiresAt; replay thu hồi family; thiếu CSRF bị 400 đúng code hiện tại, cookie/header khớp trả 200 |
| Upload | 10/10 case qua trên API/service với kho giả: PNG/JPEG/WebP, đúng 5 MiB và 16M pixel nhận; vượt byte 413, vượt pixel/rỗng 400, text giả ảnh/SVG 415; case âm không thêm DB/object |

[Functional](evidence/functional-results.json) · [IPN/fault](evidence/payment-fault-results.json) · [Security](evidence/security-results.json) · [CSRF đối chiếu](evidence/csrf-recheck.json) · [Media](evidence/media-results.json)

## 5. Phục hồi, tài nguyên và chất lượng build

- Restore DB vào PostgreSQL thứ hai: **${fmt(restore.restoreTiming.restoreSeconds)} giây cho pg_restore**; checksum 6 bảng khớp, health/cities/hotel/login qua. Đây không phải RTO đầu-cuối. Không đo RPO, backup ngoài máy, 7 bản ngày hoặc phục hồi R2. [Bằng chứng](evidence/restore-results.json).
- RSS tiến trình backend trong lượt 30 phút: p95 **${fmt(a.resources.rssP95GiB)} GiB**, max ${fmt(a.resources.rssMaxGiB)} GiB, ${a.resources.samples} mẫu; lỗi lấy mẫu ${a.resources.failedSamples}; max ${a.resources.threadsMax} thread; restart ${a.resources.restartsMax}; OOM ${a.resources.oomObserved?'có':'không ghi nhận'}.
- RSS lấy \`/proc/1/status:VmRSS\`; \`docker stats\` được lưu riêng và không dùng thay RSS. DB max ${a.resources.dbConnectionsMax} kết nối gồm truy vấn monitor; max active ${a.resources.dbActiveMax}. Chưa đủ soak 2 giờ. [Mẫu tài nguyên](evidence/resources.jsonl).
- \`mvn verify\`: **885 test, 0 failure/error/skipped**, format 1.089 file không vi phạm; ModularityTests 3 test qua. Build JAR thành công. [Log](evidence/backend-verify.log).
- \`npm run check\`: lint 0 error/1 warning; typecheck qua; **683/684 test qua**, một test \`AppLayout.test.tsx:99\` đòi link \`/admin/users\` nhưng working tree render \`/admin/overview\`. Build độc lập qua trong 3,34 giây; không diễn giải build riêng thành toàn bộ check đã qua. [Test](evidence/frontend-check.log) · [Build](evidence/frontend-build.log).

## 6. Browser và accessibility

40 tổ hợp: 5 trang (home/login/forgot-password/search/hotel) ×4 viewport ×2 browser. Có **36 tổ hợp chứa lỗi serious**, 4 không có lỗi serious trong scan; không dùng số 4 này để chứng nhận toàn bộ trang đạt WCAG. Các incomplete của axe còn cần kiểm thủ công.

- Form login: \`.auth-modal-brand-name\` contrast **3,2:1**, \`.auth-switch-btn\` **3,51:1**, thấp hơn mục tiêu 4,5:1.
- Header có \`label-content-name-mismatch\`: accessible name chưa chứa đủ nội dung chữ hiển thị.
- Home/search ở 360/390 px tràn ngang trên cả Chrome/Edge: tổng **8 tổ hợp**. Mẫu 360 px có document scrollWidth **446 px**.
- Đăng nhập thật bằng tài khoản giả lập rồi chuyển \`/my-bookings\` đã qua ở cả hai browser sau khi sửa locator của script.
- Chưa kiểm hai phiên bản Chrome/Edge, Firefox, Android/iOS thật, 200% browser zoom, screen reader và toàn bộ checkout/payment keyboard flow.

[Browser JSON](evidence/browser-results.json) · [Đăng nhập đối chiếu](evidence/browser-login-recheck.json) · [Ảnh login desktop](screenshots/browser-chrome-login-1366.png) · [Ảnh home 360 px](screenshots/browser-chrome-home-360.png)

## 7. Lỗi dịch vụ ngoài chưa xác định

S3 test double nhận PUT và chỉ commit sau 45 giây. SDK thử ba lần; request API thất bại sau **${fmt(media.providerFault.elapsedMs/1000)} giây**, đáp ứng biên thời gian 45 giây của case này. Cleanup DELETE chạy trước khi các PUT đã nhận hoàn tất; DB chuyển metadata sang DELETED. Sau đợi thêm 45 giây, kho giả tăng từ **5 lên 6 object**, còn đúng **1 object có metadata DELETED**.

NFR-013 **không đạt trong mô hình lỗi này**: chưa thấy đối soát/cleanup bền vững xử lý được PUT hoàn tất muộn. Kết quả mô phỏng không khẳng định sự cố đã xảy ra trên R2 thật. [Timeline PUT/DELETE và trạng thái DB](evidence/media-results.json). Không suy rộng kiểm replay IPN thành bảo đảm lệnh refund gateway được gửi đúng một lần.

## 8. Kết luận từng NFR

DAT dưới đây chỉ áp dụng phạm vi local/provider giả đã nêu; KHONG_DAT là có tiêu chí vi phạm được đo; CHUA_DU_DIEU_KIEN không có nghĩa đã đạt.

| NFR | Trạng thái | Bằng chứng / phần còn thiếu |
| --- | --- | --- |
${statuses.map(x=>`| ${x.id} | ${x.status} | ${x.detail} |`).join('\n')}

## 9. Việc cần xử lý trước lần đo tiếp theo

1. Giảm khả năng trùng mã booking và xử lý va chạm unique bằng cơ chế sinh mã/retry phù hợp; thêm kiểm thử ép trùng mã. Giữ nguyên ràng buộc DB.
2. Bổ sung throttle login 10 lần sai/60 giây theo cặp IP/email và cửa sổ phục hồi; không thay cooldown gửi email cho yêu cầu này.
3. Bổ sung trạng thái/queue đối soát bền vững cho object upload chưa xác định; kiểm lại thứ tự PUT muộn và DELETE.
4. Đối chiếu chủ đích đường dẫn Admin rồi đồng bộ test/UI; sửa tương phản, accessible name và pagination gây document tràn ngang.
5. Chạy lại 3 lượt L1 từ cùng snapshot trên môi trường E1 tách máy sinh tải, rồi soak 2 giờ; kiểm TLS, backup ngoài máy, alert và browser/device còn thiếu. Availability 30 ngày cần cửa sổ quan sát riêng.

## 10. Bằng chứng và chạy lại

- [results.json](results.json) là kết quả chuẩn hóa; [metrics.csv](metrics.csv) dùng cho bảng/biểu đồ. [Danh mục checksum](manifest.json) giúp kiểm artifact.
- \`evidence/\` chứa script đã dùng, fixture giả lập, log và dữ liệu thô; \`screenshots/\` chứa ảnh trình duyệt. Dump DB và dependency/browser binaries giữ ở thư mục chạy local, không đưa vào repo tài liệu.
- Lệnh kiểm repo: PowerShell tại backend chạy \`mvn verify\`; tại frontend chạy \`npm.cmd run check\`, sau đó \`npm.cmd run build\` để xác minh build dù test chưa qua.
- Bộ đo API cần container DB/BE riêng như environment.json, cổng local 18081 và tên container cố định trong script; chỉ dùng trong DB NFR mới. \`generate-fixture.mjs\` tạo SQL/JSON; nạp fixture rồi chạy \`functional-probes.mjs\`, \`correct-preflight.mjs\`, \`run-load.mjs\`; sau kết thúc chạy \`analyze.mjs\`.
- Các script có thao tác dọn **dữ liệu giả lập NFR** trên tên DB/container cố định. Không trỏ tới DB vận hành. Browser scripts dùng Playwright/axe riêng; khi chuyển máy phải cập nhật đường dẫn module Playwright và chuẩn bị browser.
- Các lượt preflight sai request/locator được giữ nhưng loại khỏi kết luận sản phẩm: availability ban đầu sai tên query; quyền hotel dùng 404 che tồn tại; login script chọn nhầm nút header; media thiếu purpose; CSRF script ban đầu kỳ vọng 403 trong khi source trả 400. Các file \`*-corrections.json\`, \`*-recheck.json\` và \`media-invalid-preflight.*\` ghi đối chứng. Không loại lỗi 500 trùng mã khỏi phép đo.

Công cụ: [k6](https://grafana.com/docs/k6/latest/set-up/install-k6/) cho tải; [axe-core](https://github.com/dequelabs/axe-core) cho kiểm tự động. Scan tự động chỉ là một phần kiểm accessibility.
`;
fs.writeFileSync(path.join(report,'README.md'),text);
const exclude=new Set(['fixture.sql','nfr-baseline.dump']);
for(const name of fs.readdirSync(dir)){
 const file=path.join(dir,name);if(!fs.statSync(file).isFile()||exclude.has(name)||name.endsWith('.class'))continue;
 if(name.endsWith('.png'))fs.copyFileSync(file,path.join(report,'screenshots',name));
 else if(/\.(json|jsonl|log|txt|mjs|cjs|js|java|gz)$/.test(name))fs.copyFileSync(file,path.join(report,'evidence',name));
}
const files=[];function walk(p){for(const n of fs.readdirSync(p)){const q=path.join(p,n);if(q===path.join(report,'manifest.json'))continue;if(fs.statSync(q).isDirectory())walk(q);else files.push({path:path.relative(report,q).replaceAll('\\','/'),bytes:fs.statSync(q).size,sha256:crypto.createHash('sha256').update(fs.readFileSync(q)).digest('hex')});}}walk(report);fs.writeFileSync(path.join(report,'manifest.json'),JSON.stringify(files,null,2));
console.log('Report staged',report,statusCounts,'files',files.length);
