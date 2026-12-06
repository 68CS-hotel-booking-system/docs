# Changelog API

## 2026-12-05 — snapshot-8489b76

Khởi tạo bộ tài liệu theo backend HEAD 8489b76: 134 method/path, 8 nhóm API, OpenAPI nhiều file, schema, xác thực cookie/JWT, danh mục mã lỗi và mẫu đầu vào/đầu ra từng endpoint.

Ghi nhận trạng thái triển khai từ source: POST admin/users còn NOT_IMPLEMENTED/501; IPN dùng ACK riêng; upload/access Media có điều kiện bật R2; refresh dùng xoay token và cookie. Đây là mốc tài liệu, không phải tuyên bố đã phát hành backend mới hoặc đã kiểm thử toàn bộ runtime.

## Quy ước cập nhật tiếp theo

Mỗi mục mới ghi ngày, commit/phiên bản, method/path bị ảnh hưởng, thay đổi request/response/quyền/lỗi và tình trạng tương thích. Khi đổi tên/xóa trường, tăng yêu cầu bắt buộc, đổi kiểu hoặc đổi quyền làm client cũ không dùng được, đánh dấu breaking change và nêu cách chuyển đổi. Đồng bộ Markdown, OpenAPI, schema và ví dụ trong cùng lần cập nhật; giữ lịch sử cũ.
