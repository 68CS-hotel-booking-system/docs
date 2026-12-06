# Mã lỗi API

Mã được đối chiếu enum và exception handler hiện tại. Cùng chuỗi code có thể xuất hiện ở nhiều module; luôn đọc kèm endpoint và HTTP status. `detail` có thể cụ thể hơn thông báo mặc định.

[Schema Error](schemas/error.md) · [Quy ước](conventions.md)

## booking

| Code | HTTP | Thông báo mặc định |
| --- | --- | --- |
| `ADMIN_BOOKING_FORBIDDEN` | 403 | Tài khoản quản trị hệ thống không được đặt phòng cá nhân. Vui lòng sử dụng tài khoản khách hàng riêng. |
| `BOOKING_NOT_CANCELLABLE` | 409 | Chỉ được hủy đơn chưa thanh toán. Vui lòng liên hệ hỗ trợ với đơn đã xác nhận. |
| `BOOKING_PAYMENT_IN_PROGRESS` | 409 | Đơn có giao dịch đã thanh toán hoặc phiên thanh toán còn hiệu lực. Vui lòng kiểm tra thanh toán hoặc liên hệ hỗ trợ. |
| `VALIDATION_FAILED` | 400 | Dữ liệu đặt phòng không hợp lệ. |
| `ACCESS_DENIED` | 403 | Bạn không có quyền thực hiện thao tác này. |
| `EMAIL_NOT_VERIFIED` | 403 | Tài khoản chưa xác minh email không được phép tạo đơn đặt phòng. |
| `HOTEL_NOT_FOUND` | 404 | Không tìm thấy khách sạn hoặc khách sạn chưa mở bán. |
| `CONTRACT_NOT_EFFECTIVE` | 409 | Khách sạn tạm ngừng nhận đặt phòng do chưa có hợp đồng hiệu lực. |
| `ROOM_TYPE_NOT_FOUND` | 404 | Không tìm thấy loại phòng hoặc loại phòng không thuộc khách sạn. |
| `BOOKING_NOT_FOUND` | 404 | Không tìm thấy đơn đặt phòng. |
| `INVALID_DATE_RANGE` | 400 | Khoảng ngày nhận và trả phòng không hợp lệ. |
| `MAX_STAY_EXCEEDED` | 400 | Thời gian lưu trú tối đa là 30 đêm. |
| `INVALID_OCCUPANCY` | 400 | Số lượng khách vượt quá sức chứa hoặc không hợp lệ. |
| `RATE_NOT_AVAILABLE` | 409 | Loại phòng chưa có giá bán hợp lệ cho tất cả các đêm lưu trú. |
| `VOUCHER_UNAVAILABLE` | 409 | Voucher không còn áp dụng. Vui lòng kiểm tra lại mã giảm giá. |
| `PRICE_CHANGED` | 409 | Giá lưu trú đã thay đổi so với báo giá trước đó. Vui lòng kiểm tra và xác nhận lại báo giá mới. |
| `IDEMPOTENCY_CONFLICT` | 409 | Khóa chống lặp đã được sử dụng cho một yêu cầu đặt phòng khác. |

## booking.complaint

| Code | HTTP | Thông báo mặc định |
| --- | --- | --- |
| `VALIDATION_FAILED` | 400 | Dữ liệu khiếu nại không hợp lệ. |
| `ACCESS_DENIED` | 403 | Bạn không có quyền quản lý khiếu nại. |
| `COMPLAINT_VERSION_CONFLICT` | 409 | Khiếu nại đã được người khác cập nhật. Vui lòng tải lại trước khi xử lý. |
| `INVALID_COMPLAINT_TRANSITION` | 409 | Trạng thái khiếu nại không cho phép thao tác này. |
| `BOOKING_NOT_FOUND` | 404 | Không tìm thấy đơn đặt phòng. |
| `BOOKING_NOT_COMPLAINABLE` | 409 | Đơn đặt phòng đang chờ thanh toán, chưa thể gửi khiếu nại. |
| `COMPLAINT_ALREADY_OPEN` | 409 | Đơn đặt phòng này đang có khiếu nại chưa xử lý xong. |
| `COMPLAINT_NOT_FOUND` | 404 | Không tìm thấy khiếu nại. |

## booking.review

| Code | HTTP | Thông báo mặc định |
| --- | --- | --- |
| `VALIDATION_FAILED` | 400 | Thông tin đánh giá không hợp lệ. |
| `ACCESS_DENIED` | 403 | Bạn không có quyền thực hiện thao tác với đánh giá này. |
| `BOOKING_NOT_FOUND` | 404 | Không tìm thấy đơn đặt phòng của bạn. |
| `HOTEL_NOT_FOUND` | 404 | Không tìm thấy khách sạn. |
| `GUEST_REVIEW_NOT_FOUND` | 404 | Không tìm thấy đánh giá. |
| `BOOKING_NOT_REVIEWABLE` | 409 | Chỉ được đánh giá sau khi đã trả phòng. |
| `GUEST_REVIEW_ALREADY_EXISTS` | 409 | Đơn đặt phòng này đã được đánh giá. |
| `GUEST_REVIEW_VERSION_CONFLICT` | 409 | Đánh giá đã được cập nhật. Vui lòng tải lại trước khi phản hồi. |

## common

| Code | HTTP | Thông báo mặc định |
| --- | --- | --- |
| `VALIDATION_FAILED` | 400 | Dữ liệu đầu vào không hợp lệ. |
| `INTERNAL_ERROR` | 500 | Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau. |
| `CONCURRENT_UPDATE` | 409 | Dữ liệu đã được cập nhật bởi thao tác khác. Vui lòng tải lại và thử lại. |
| `BAD_REQUEST` | 400 | Yêu cầu không hợp lệ. Kiểm tra tham số và kiểu dữ liệu. |
| `MALFORMED_REQUEST` | 400 | Nội dung yêu cầu bị thiếu hoặc không đúng định dạng. |
| `UNAUTHORIZED` | 401 | Bạn cần đăng nhập để thực hiện thao tác này. |
| `ACCESS_DENIED` | 403 | Bạn không có quyền thực hiện thao tác này. |
| `RESOURCE_NOT_FOUND` | 404 | Không tìm thấy tài nguyên được yêu cầu. |
| `METHOD_NOT_ALLOWED` | 405 | Phương thức HTTP không được hỗ trợ. |
| `NOT_ACCEPTABLE` | 406 | Định dạng phản hồi được yêu cầu không được hỗ trợ. |
| `CONFLICT` | 409 | Yêu cầu xung đột với trạng thái hiện tại của dữ liệu. |
| `PAYLOAD_TOO_LARGE` | 413 | Nội dung yêu cầu vượt quá dung lượng cho phép. |
| `UNSUPPORTED_MEDIA_TYPE` | 415 | Định dạng nội dung yêu cầu không được hỗ trợ. |
| `REQUEST_FAILED` | Theo tình huống | Không thể xử lý yêu cầu. |

## hotel

| Code | HTTP | Thông báo mặc định |
| --- | --- | --- |
| `VALIDATION_FAILED` | 400 | Dữ liệu khách sạn không hợp lệ. |
| `ACCESS_DENIED` | 403 | Bạn không có quyền thực hiện thao tác này. |
| `REVIEW_NOT_FOUND` | 404 | Không tìm thấy hồ sơ xét duyệt. |
| `REVIEW_PENDING` | 409 | Khách sạn đang có hồ sơ chờ xét duyệt; chưa được chỉnh sửa hoặc gửi lại. |
| `REVIEW_REQUIRED` | 409 | Khách sạn phải có hồ sơ PENDING do Owner gửi trước khi được duyệt. |
| `REVIEW_ALREADY_DECIDED` | 409 | Hồ sơ đã được xét duyệt. |
| `REVIEW_CONCURRENT_UPDATE` | 409 | Phiên bản đã thay đổi. Vui lòng tải lại trước khi thực hiện. |
| `HOTEL_NOT_FOUND` | 404 | Không tìm thấy khách sạn. |
| `ROOM_TYPE_NOT_FOUND` | 404 | Không tìm thấy loại phòng hoặc loại phòng không thuộc khách sạn. |
| `ROOM_TYPE_INACTIVE` | 409 | Loại phòng đã ngừng hoạt động. |
| `ROOM_NOT_FOUND` | 404 | Không tìm thấy phòng vật lý hoặc phòng không thuộc khách sạn. |
| `ROOM_NUMBER_CONFLICT` | 409 | Số phòng đã tồn tại trong khách sạn. |
| `ROOM_OPERATION_CONFLICT` | 409 | Không thể thay đổi phục vụ phòng vì ảnh hưởng đến đặt phòng hiện có. |
| `DUPLICATE_ROOM_NUMBER` | 409 | Số phòng đã tồn tại trong khách sạn này. |
| `INVALID_OCCUPANCY` | 400 | Thông tin sức chứa hoặc số lượng khách không hợp lệ. |
| `INVALID_PRICE` | 400 | Giá cơ bản của loại phòng phải lớn hơn hoặc bằng 0. |
| `INVALID_REQUEST` | 400 | Yêu cầu chỉnh sửa không hợp lệ. |
| `OWNER_NOT_FOUND` | 404 | Không tìm thấy tài khoản chủ khách sạn. |
| `OWNER_NOT_ELIGIBLE` | 409 | Tài khoản chủ khách sạn phải đang hoạt động, đã xác minh email và có quyền HOTEL_OWNER. |
| `CITY_NOT_FOUND` | 404 | Không tìm thấy thành phố. |
| `HOTEL_SLUG_CONFLICT` | 409 | Đường dẫn khách sạn đã tồn tại. |
| `DUPLICATE_CUSTOM_AMENITY` | 409 | Tên tiện ích riêng đã tồn tại trong phạm vi này. Hãy sửa hoặc gắn lại tiện ích đã có. |
| `AMENITY_CONCURRENT_UPDATE` | 409 | Tiện ích đã được thay đổi. Vui lòng tải lại trước khi cập nhật. |
| `AMENITY_NOT_FOUND` | 404 | Không tìm thấy tiện ích. |
| `AMENITY_CATEGORY_MISMATCH` | 400 | Tiện ích không thuộc nhóm phù hợp. |
| `HOTEL_NOT_READY` | 422 | Khách sạn chưa đủ điều kiện mở bán. |
| `INVALID_STATUS_TRANSITION` | 409 | Không thể đổi trạng thái bán từ trạng thái hiện tại của khách sạn. |
| `HOTEL_LOCKED` | 409 | Khách sạn đang bị quản trị hệ thống khóa bán; chỉ quản trị hệ thống được gỡ khóa. |
| `STAFF_ACCOUNT_NOT_ELIGIBLE` | 422 | Không tìm thấy tài khoản đang hoạt động và đã xác minh email với địa chỉ này. |
| `HOTEL_MEMBER_NOT_FOUND` | 404 | Không tìm thấy nhân sự thuộc khách sạn này. |
| `HOTEL_MEMBER_ALREADY_EXISTS` | 409 | Tài khoản này đang là nhân sự hoạt động của khách sạn. |
| `HOTEL_MEMBER_VERSION_CONFLICT` | 409 | Phiên bản phân công nhân sự đã thay đổi. Vui lòng tải lại trước khi cập nhật. |

## identity

| Code | HTTP | Thông báo mặc định |
| --- | --- | --- |
| `VALIDATION_FAILED` | 400 | Dữ liệu đầu vào không hợp lệ. |
| `EMAIL_ALREADY_USED` | 409 | Email đã được đăng ký. |
| `PHONE_ALREADY_USED` | 409 | Số điện thoại đã được đăng ký. |
| `RATE_LIMIT_EXCEEDED` | 429 | Bạn thao tác quá nhanh. Vui lòng thử lại sau. |
| `TOKEN_INVALID` | 422 | Token không hợp lệ. |
| `TOKEN_EXPIRED` | 422 | Token đã hết hạn. |
| `TOKEN_ALREADY_USED` | 422 | Token đã được sử dụng. |
| `CONFLICT` | 409 | Trạng thái tài khoản không cho phép xác minh. |
| `INVALID_CREDENTIALS` | 401 | Email hoặc mật khẩu không đúng. |
| `GOOGLE_TOKEN_INVALID` | 401 | Không thể xác minh phiên Google. Vui lòng chọn lại tài khoản Google. |
| `GOOGLE_PHONE_REQUIRED` | 422 | Vui lòng bổ sung số điện thoại để tạo tài khoản StayHub. |
| `GOOGLE_UNAVAILABLE` | 503 | Đăng nhập bằng Google hiện chưa khả dụng. |
| `ACCOUNT_LOCKED` | 403 | Tài khoản đang bị khóa. |
| `EMAIL_NOT_VERIFIED` | 403 | Vui lòng xác minh email trước khi đăng nhập. |
| `INVALID_REFRESH_TOKEN` | 401 | Refresh token không hợp lệ hoặc đã hết hạn. |
| `REFRESH_TOKEN_REUSED` | 401 | Phiên đăng nhập không còn hợp lệ. Vui lòng đăng nhập lại. |
| `ACCOUNT_UNAVAILABLE` | 401 | Tài khoản không còn khả dụng. |
| `ACCESS_DENIED` | 403 | Bạn không có quyền thực hiện thao tác này. |
| `USER_NOT_FOUND` | 404 | Không tìm thấy tài khoản. |
| `ROLE_UNAVAILABLE` | 409 | Vai trò không tồn tại hoặc đã bị vô hiệu hóa. |
| `CUSTOMER_ROLE_REMOVAL_FORBIDDEN` | 409 | Không thể thu hồi vai trò khách hàng mặc định của tài khoản. |
| `SELF_ADMIN_ROLE_REMOVAL_FORBIDDEN` | 409 | Bạn không thể tự thu hồi quyền quản trị của mình. |
| `LAST_ACTIVE_ADMIN` | 409 | Không thể thu hồi quyền của quản trị viên hoạt động cuối cùng. |
| `CURRENT_PASSWORD_INCORRECT` | 400 | Mật khẩu hiện tại không đúng. |
| `NEW_PASSWORD_SAME_AS_CURRENT` | 422 | Mật khẩu mới phải khác mật khẩu hiện tại. |
| `NOT_IMPLEMENTED` | 501 | Chức năng đang ở dạng template, chưa được triển khai. |
| `STALE_USER_VERSION` | 409 | Tài khoản đã thay đổi. Vui lòng tải lại dữ liệu trước khi cập nhật. |
| `SELF_STATUS_CHANGE_FORBIDDEN` | 403 | Bạn không thể tự thay đổi trạng thái tài khoản của mình. |
| `LAST_ACTIVE_ADMIN_STATUS_CHANGE_FORBIDDEN` | 409 | Không thể vô hiệu hóa quản trị viên hoạt động cuối cùng. |
| `INVALID_USER_STATUS_TRANSITION` | 409 | Không thể chuyển tài khoản sang trạng thái được yêu cầu. |
| `EMAIL_ALREADY_VERIFIED` | 409 | Tài khoản đã xác minh email. |

## inventory

| Code | HTTP | Thông báo mặc định |
| --- | --- | --- |
| `INVALID_DATE_RANGE` | 400 | Khoảng thời gian lưu trú không hợp lệ. |
| `MAX_STAY_EXCEEDED` | 400 | Thời gian lưu trú tối đa không vượt quá 30 đêm. |
| `INVALID_SEARCH_CRITERIA` | 400 | Điều kiện tìm kiếm khách sạn không hợp lệ. |
| `ACCESS_DENIED` | 403 | Bạn không có quyền quản lý khách sạn này. |
| `HOTEL_NOT_FOUND` | 404 | Không tìm thấy khách sạn hoặc khách sạn chưa mở bán. |
| `ROOM_TYPE_INACTIVE` | 404 | Loại phòng không tồn tại hoặc đã ngừng bán. |
| `RATE_NOT_SET` | 409 | Loại phòng chưa được thiết lập giá hợp lệ cho toàn bộ kỳ lưu trú. |
| `INSUFFICIENT_INVENTORY` | 409 | Số lượng phòng trống không đủ đáp ứng liên tục cho toàn bộ kỳ lưu trú. |
| `HOLD_EXPIRED` | 409 | Thời gian giữ chỗ đặt phòng đã hết hạn hoặc không còn hiệu lực. |
| `ROOM_NOT_FOUND` | 404 | Không tìm thấy phòng vật lý hoặc phòng đã ngừng phục vụ. |
| `ROOM_BLOCK_NOT_FOUND` | 404 | Không tìm thấy lịch chặn phòng. |
| `ROOM_BLOCK_OVERLAP` | 409 | Phòng vật lý đã có lịch chặn đang hoạt động chồng lấn khoảng ngày này. |
| `ROOM_BLOCK_CONFLICTS_RESERVATION` | 409 | Không thể chặn phòng vì làm mất khả năng phân bổ phòng liên tục cho các đơn đang giữ hoặc đã xác nhận. |
| `ROOM_BLOCK_ALREADY_RELEASED` | 409 | Lịch chặn phòng đã được giải phóng trước đó, không thể chỉnh sửa. |
| `BOOKING_NOT_FOUND` | 404 | Không tìm thấy đơn đặt phòng hoặc đơn không thuộc khách sạn này. |
| `INVALID_STAY_OPERATION` | 400 | Thao tác lưu trú không hợp lệ ở trạng thái hiện tại của đơn đặt phòng. |
| `ROOM_ASSIGNMENT_CONFLICT` | 409 | Phân công phòng vật lý bị trùng lịch hoặc không hợp lệ. |
| `ROOM_NOT_READY` | 409 | Phòng vật lý chưa ở trạng thái sẵn sàng (READY) để khách nhận phòng. |

## media

| Code | HTTP | Thông báo mặc định |
| --- | --- | --- |
| `VALIDATION_FAILED` | 400 | Dữ liệu ảnh không hợp lệ. |
| `UNAUTHORIZED` | 401 | Bạn cần đăng nhập. |
| `ACCESS_DENIED` | 403 | Bạn không có quyền thao tác với ảnh này. |
| `RESOURCE_NOT_FOUND` | 404 | Không tìm thấy ảnh. |
| `PAYLOAD_TOO_LARGE` | 413 | Ảnh vượt quá dung lượng cho phép. |
| `UNSUPPORTED_MEDIA_TYPE` | 415 | Chỉ hỗ trợ ảnh JPEG, PNG hoặc WebP hợp lệ. |
| `MEDIA_NOT_READY` | 409 | Ảnh chưa sẵn sàng hoặc đã bị xóa. |
| `CONFLICT` | 409 | Dữ liệu ảnh đang có xung đột. |

## payment

| Code | HTTP | Thông báo mặc định |
| --- | --- | --- |
| `INVALID_REFUND` | 400 | Thông tin hoàn tiền không hợp lệ. |
| `REFUND_NOT_FOUND` | 404 | Không tìm thấy yêu cầu hoàn tiền. |
| `REFUND_VERSION_CONFLICT` | 409 | Yêu cầu đã thay đổi. Vui lòng tải lại trước khi xử lý. |
| `REFUND_REFERENCE_CONFLICT` | 409 | Mã giao dịch hoàn tiền đã được ghi nhận. |
| `INVALID_REFUND_TRANSITION` | 409 | Trạng thái hoàn tiền không cho phép thao tác này. |
| `REFUND_GATEWAY_ERROR` | 502 | Chưa thể gửi lệnh hoàn tiền tới cổng VNPAY. Vui lòng thử lại hoặc đối soát thủ công. |
| `VALIDATION_FAILED` | 400 | Tham số tìm kiếm hoặc phân trang không hợp lệ. |
| `PAYMENT_NOT_FOUND` | 404 | Không tìm thấy giao dịch hoặc đơn đặt phòng của bạn. |
| `PAYMENT_UNAVAILABLE` | 503 | Thanh toán VNPAY chưa được cấu hình hoặc chưa được bật. |
| `PAYMENT_QR_UNAVAILABLE` | 502 | Chưa thể tạo mã QR VNPAY. Vui lòng thử lại sau. |
| `BOOKING_NOT_PAYABLE` | 409 | Đơn đã hết hạn, đã thanh toán hoặc không ở trạng thái chờ thanh toán. |
| `INVALID_PAYMENT_AMOUNT` | 400 | VNPAY chỉ hỗ trợ VND, số tiền tối thiểu 5.000 đồng và trong giới hạn cho phép. |
| `CONTRACT_CODE_ALREADY_EXISTS` | 409 | Mã hợp đồng đã tồn tại trên hệ thống. |
| `INVALID_CONTRACT_PERIOD` | 400 | Thời gian kết thúc hợp đồng phải sau thời gian bắt đầu. |
| `INVALID_COMMISSION_RATE` | 400 | Tỷ lệ hoa hồng phải nằm trong khoảng từ 0% đến 100%. |
| `ACTIVE_CONTRACT_PERIOD_OVERLAP` | 409 | Khoảng thời gian hiệu lực bị trùng lặp với hợp đồng đang hoạt động khác của khách sạn. |
| `HOTEL_NOT_FOUND` | 404 | Không tìm thấy khách sạn. |
| `USER_NOT_FOUND` | 404 | Không tìm thấy người dùng được chỉ định. |
| `ACCESS_DENIED` | 403 | Bạn không có quyền xem thông tin tài chính của khách sạn này. |
| `CONTRACT_NOT_FOUND` | 404 | Không tìm thấy hợp đồng của khách sạn. |
| `INVALID_CONTRACT_STATUS_TRANSITION` | 409 | Trạng thái hợp đồng không cho phép thao tác này. |

## pricing

| Code | HTTP | Thông báo mặc định |
| --- | --- | --- |
| `INVALID_DATE_RANGE` | 400 | Khoảng thời gian tra cứu giá không hợp lệ. |
| `MAX_RANGE_EXCEEDED` | 400 | Khoảng thời gian tra cứu giá tối đa là 90 ngày. |
| `HOTEL_NOT_FOUND` | 404 | Không tìm thấy khách sạn. |
| `ROOM_TYPE_NOT_FOUND` | 404 | Không tìm thấy loại phòng hoặc loại phòng không thuộc khách sạn. |
| `INVALID_AMOUNT` | 400 | Giá phòng phải lớn hơn 0. |
| `MAX_STAY_EXCEEDED` | 400 | Thời gian lưu trú tối đa là 30 đêm. |
| `INVALID_QUOTE_REQUEST` | 400 | Dữ liệu yêu cầu báo giá không hợp lệ. |
| `INVALID_OCCUPANCY` | 400 | Số lượng khách vượt quá sức chứa hoặc không hợp lệ. |
| `RATE_NOT_AVAILABLE` | 409 | Loại phòng chưa được thiết lập giá bán hợp lệ cho tất cả các đêm lưu trú. |
| `ACCESS_DENIED` | 403 | Bạn không có quyền thực hiện thao tác này. |
| `HOTEL_LOCKED` | 409 | Khách sạn đang bị khóa bán; chưa thể thao tác giá phòng. |

## pricing.voucher

| Code | HTTP | Thông báo mặc định |
| --- | --- | --- |
| `VOUCHER_INVALID` | 400 | Mã giảm giá không hợp lệ hoặc không áp dụng cho đơn này. |
| `VOUCHER_UNAVAILABLE` | 409 | Mã giảm giá đã tạm dừng, hết hạn hoặc hết lượt. |
| `VOUCHER_DUPLICATE` | 409 | Mã giảm giá đã tồn tại tại khách sạn. |
| `VOUCHER_NOT_FOUND` | 404 | Không tìm thấy mã giảm giá. |
| `VOUCHER_ACCESS_DENIED` | 403 | Chỉ owner hiện tại được quản lý voucher của khách sạn. |
| `VOUCHER_VERSION_CONFLICT` | 409 | Voucher đã được thay đổi. Vui lòng tải lại. |
| `VOUCHER_PRICE_CHANGED` | 409 | Mức giảm đã thay đổi. Vui lòng lấy lại báo giá. |

## IPN VNPay

IPN trả HTTP 200 với RspCode/Message, không dùng bảng ProblemDetail cho ACK: 00 đã xử lý; 01 tham chiếu không hợp lệ/không tìm thấy; 02 đã xử lý trước; 04 sai số tiền; 97 chữ ký/merchant/tham số không hợp lệ; 99 lỗi dữ liệu kết quả hoặc xử lý. ACK 00 có thể ghi payment FAILED nếu cổng báo thất bại.
