# Schema dùng chung

ApiResponse<T> có message:string và data:T. PageResponse<T>, Error, CurrentUserResponse và LoginResponse được mô tả riêng trong thư mục này. Các DTO cụ thể, object lồng nhau và enum nằm trong [components.yaml](components.yaml).

OpenAPI dùng schema riêng cho từng kiểu generic cụ thể, ví dụ ApiResponse<PageResponse<BookingSummaryResponse>>, để content/data không trở thành object không có mô tả. Một số tên schema có prefix package để phân biệt các nested type trùng tên.

Validation DTO được thể hiện bằng required, min/max, độ dài, pattern và enum khi có trong source. Các điều kiện liên trường, phạm vi quyền, snapshot, tồn phòng và trạng thái chuyển đổi được mô tả trong Markdown/Use Case; schema không thay thế phần nghiệp vụ đó. nullable chỉ khả năng giá trị null, không suy diễn null là thao tác xóa.

UUID, ngày/giờ và tiền theo [conventions.md](../conventions.md). Các trường bị che hoặc trả null theo mapping cụ thể vẫn phải đọc file endpoint, ví dụ refreshToken ở LoginResponse.
