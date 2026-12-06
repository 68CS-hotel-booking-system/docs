import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url)),source=path.resolve(process.cwd(),'../../docs/nfr'),out=path.join(dir,'publish'),result=JSON.parse(fs.readFileSync(path.join(out,'reports/2026-12-06-local-01/results.json')));
const link='[báo cáo đo local ngày 06/12/2026](reports/2026-12-06-local-01/README.md)';
const hashes={};
for(const name of ['README.md','non-functional-requirements.md','implementation-status.md','verification-plan.md']){
 const original=fs.readFileSync(path.join(source,name),'utf8');hashes[name]=crypto.createHash('sha256').update(original).digest('hex');let text=original;
 if(name==='README.md'){
  text=text.replace('| [acceptance-report-template.md](acceptance-report-template.md) | Mẫu ghi lần chạy, số đo, bằng chứng, kết luận và sai lệch. |', '| [acceptance-report-template.md](acceptance-report-template.md) | Mẫu ghi lần chạy, số đo, bằng chứng, kết luận và sai lệch. |\n| [Báo cáo đo local 06/12/2026](reports/2026-12-06-local-01/README.md) | Số đo API, raw k6, concurrency/IPN/fault, restore, browser, lỗi phát hiện và trạng thái từng NFR. |');
  text=text.replace('Tài liệu này không tự triển khai các cơ chế còn thiếu hoặc chạy tải/khôi phục trên hệ thống.','Kết quả thực thi nằm trong báo cáo theo mã run; các yêu cầu và ngưỡng vẫn được quản lý riêng.');
  text=text.replace('Hiện cả 20 NFR ở CHUA_NGHIEM_THU; lượt biên soạn chỉ đối chiếu source/cấu hình/test và kiểm tài liệu.',`Đã thực hiện ${link}: 2 NFR DAT trong phạm vi local, 5 KHONG_DAT, 13 CHUA_DU_DIEU_KIEN nghiệm thu đầy đủ. Có một lượt tải 30 phút; chưa đủ 3 lượt E1, soak 2 giờ hoặc availability 30 ngày. Xem báo cáo để phân biệt kết quả từng case với kết luận toàn NFR.`);
 }
 if(name==='non-functional-requirements.md'){
  text=text.replace('Phiên bản tài liệu 1.0-draft, ngày 06/12/2026. Mục tiêu nghiệm thu đề xuất cho đồ án StayHub; chưa có kết quả đo chứng minh đạt trong lần biên soạn này. Backend HEAD 8489b76.',`Phiên bản tài liệu 1.1-draft, ngày 06/12/2026. Mục tiêu nghiệm thu đề xuất cho đồ án StayHub; đã bổ sung ${link}. Ngưỡng yêu cầu giữ nguyên. Backend HEAD 8489b76; phạm vi môi trường và working tree xem báo cáo.`);
  let current='';text=text.split('\n').map(line=>{const match=line.match(/^### (NFR-\d{3})/);if(match)current=match[1];if(line.includes('Trạng thái nghiệm thu: CHUA_NGHIEM_THU.')){const r=result.statuses.find(x=>x.id===current);if(r)line=line.replace('Trạng thái nghiệm thu: CHUA_NGHIEM_THU.',`Trạng thái lượt local: **${r.status}**; phạm vi/giới hạn xem ${link}.`);}return line;}).join('\n');
 }
 if(name==='implementation-status.md'){
  text=text.replace('Mọi NFR vẫn CHUA_NGHIEM_THU.',`Đã có ${link}; bảng dưới bổ sung kết quả thực thi, tách với mức hỗ trợ source.`);
  text=text.split('\n').map(line=>{const match=line.match(/^\| \[(NFR-\d{3})\]/);if(match){const r=result.statuses.find(x=>x.id===match[1]);const cells=line.split('|');cells[4]=` **${r.status}** — ${r.detail} [Báo cáo](reports/2026-12-06-local-01/README.md). `;line=cells.join('|');}return line;}).join('\n');
  text=text.replace('## 2. Sổ bằng chứng source','## 2. Sổ bằng chứng source lúc biên soạn ban đầu\n\nCác ghi chú “chưa chạy/chưa đo” dưới đây mô tả lần đối chiếu source ban đầu; kết quả đã thực thi sau đó được ghi ở bảng trên và báo cáo theo mã run.');
 }
 if(name==='verification-plan.md')text=text.replace('Tài liệu này là kế hoạch: chưa có kết quả chạy tải, restore, kiểm UI hoặc giao dịch VNPay/R2 thực trong lần biên soạn.',`Tài liệu này là kế hoạch. Đã thực hiện một phần tại ${link}; các mục thiếu điều kiện và sai khác E1/D1/L1 được ghi trong báo cáo. Lượt local dùng provider giả lập, không phải giao dịch VNPay/R2 thực.`);
 fs.writeFileSync(path.join(out,name),text);
}
fs.writeFileSync(path.join(dir,'docs-original-hashes.json'),JSON.stringify(hashes,null,2));console.log('Prepared four NFR index/status updates; original hashes saved.');
