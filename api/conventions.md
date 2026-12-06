# Quy ước API

## Địa chỉ, phương thức và phiên bản

API nghiệp vụ hiện dùng `/api/v1`. GET đọc dữ liệu; POST thực hiện tạo/lệnh nghiệp vụ; PUT/PATCH theo chữ ký của từng endpoint. Không suy diễn PUT luôn là thay toàn bộ tài nguyên: PUT giá ngày cập nhật dải ngày, PUT bộ ảnh hotel thay toàn bộ danh sách liên kết. File endpoint ghi chính xác trường hợp áp dụng.

Đường dẫn `management`, `admin`, `me`, `finance` biểu thị nhóm thao tác, nhưng quyền thực tế còn được kiểm trong SecurityConfig, controller và service. Biết UUID hoặc có một vai trò toàn hệ thống không tự cấp quyền với mọi hotel.

## Kiểu nội dung

| Loại | Content-Type |
| --- | --- |
| Body JSON / phản hồi thành công | `application/json` |
| Upload ảnh | `multipart/form-data` với phần `file`; ảnh hotel còn có hotelId và trường được DTO khai báo. |
| Lỗi MVC / security thông thường | `application/problem+json` |
| IPN VNPay | JSON ACK `{ "RspCode": "00", "Message": "Confirm Success" }`, tách khỏi envelope nghiệp vụ. |

Khi gửi FormData bằng trình duyệt, để thư viện HTTP tự tạo boundary. Không gửi tên tệp hoặc đường dẫn máy khách như thể đó là nội dung ảnh. Các phần `<...>` trong mẫu là placeholder.

## Envelope

Phản hồi thành công thông thường dùng `ApiResponse<T>`:

```json
{
  "message": "Thành công.",
  "data": null
}
```

Không có trường `success`, `code`, `timestamp` ở envelope thành công dùng chung. `data` có thể là object, array, dữ liệu phân trang hoặc null tùy endpoint. `message` là thông báo hiển thị, không dùng làm khóa điều khiển logic client. Lỗi không được bọc trong `data`; xem [Error](schemas/error.md).

## Tham số và phân trang

Path/query/header là các vị trí riêng; body không thay thế path parameter. Kiểu UUID được gửi bằng chuỗi UUID chuẩn. Query boolean dùng `true`/`false`. Enum, cách viết hoa/thường và sort phải theo DTO/service từng endpoint; ví dụ trạng thái tài khoản trả `active`, còn booking dùng `PENDING_PAYMENT`.

Các endpoint dùng PaginationSupport mặc định `page=0`, `size=20`, giới hạn size 1–100 theo cấu hình hiện tại. Endpoint dùng Pageable có mặc định riêng, như tra hợp đồng dùng size=10; không áp giới hạn PaginationSupport cho mọi endpoint Pageable nếu source chưa làm vậy. Xem [Pagination](schemas/pagination.md).

## Ngày, giờ và tiền

- LocalDate: `YYYY-MM-DD`. Instant: RFC 3339 có múi giờ, ví dụ `2026-12-05T10:00:00Z`. LocalTime: `HH:mm:ss` khi minh họa, ví dụ `14:00:00`.
- Ngày nghiệp vụ dùng `Asia/Ho_Chi_Minh`. Kỳ ở `[checkIn,checkOut)` loại ngày trả. Lịch chặn và GET lịch/bảng giá thường tính cả hai đầu; PUT giá ngày dùng `endDateExclusive`. Luôn đọc điều kiện của endpoint.
- Giá/tiền phòng và thanh toán hiện dùng VND nguyên đồng. `commissionRate` là phần trăm thập phân tối đa hai chữ số. Tham số `vnp_Amount` trong giao thức VNPay là amountVnd nhân 100, không áp dụng cách nhân này cho JSON amountVnd của ứng dụng.
- Trường nullable và trường bỏ trống không luôn có cùng ý nghĩa. PATCH hồ sơ có thể giữ giá trị khi null; đổi trạng thái thường yêu cầu version. Không suy diễn null là yêu cầu xóa.

## Đồng thời, gọi lại và snapshot

`expectedVersion` chỉ dùng ở những endpoint khai báo, và thuộc đúng tài nguyên: hotel, hồ sơ duyệt, thành viên, voucher, refund hoặc đánh giá tùy API. Version cũ thường trả 409; client đọc lại trước khi quyết định gửi tiếp.

Tạo booking có Idempotency-Key tùy chọn theo người đặt. Cùng key/cùng nội dung trả lại đơn; cùng key/khác nội dung gây xung đột. Không mặc định mọi POST đều chống gọi lặp. IPN và một số thao tác giải phóng có kiểm trạng thái riêng; lệnh hoàn gateway cần đối chiếu kết quả cổng khi ghi DB lỗi.

Giá, chính sách hủy, thông tin liên hệ và hoa hồng trên booking là snapshot. Sửa cấu hình hiện tại không tự tính lại lịch sử. Quote không giữ phòng hoặc lượt voucher; Booking tính lại trước khi giữ.

## HTTP status, cache và dữ liệu minh họa

File endpoint ghi status thành công từ controller hoặc status thực tế đặc biệt từ service. Các status lỗi khai báo và `default` trong OpenAPI dẫn tới [mã lỗi](error-codes.md); không hiểu rằng mọi lỗi của module đều phát sinh ở mọi endpoint. Client đọc cả HTTP status và `code` của ProblemDetail.

Nhiều endpoint phiên đăng nhập/quản lý/media trả Cache-Control: no-store; chỉ áp dụng khi controller thực sự thêm header. Không ghi chung một chính sách cache cho toàn bộ GET.

Ví dụ trong tài liệu mô tả kiểu dữ liệu và một tình huống minh họa, không chứa dữ liệu thật hoặc token có thể sử dụng. Thay ID, version, thời điểm và tài nguyên theo môi trường. Các điều kiện liên trường, quyền và trạng thái nghiệp vụ vẫn phải đáp ứng; kiểm schema không thay kiểm nghiệp vụ/runtime.

Nguồn chung: ApiResponse, PageResponse, PaginationSupport, GlobalExceptionHandler, ProblemDetailFactory và SecurityConfig trong backend.
