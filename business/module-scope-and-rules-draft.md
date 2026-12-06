# Phạm vi, vai trò và quy tắc nghiệp vụ theo module

> Cập nhật 05/12/2026 theo source backend nhánh `features/guest-reviews`, HEAD `8489b76` và 43 migration versioned đến `V20261201120000000__hotel_cancellation_policies.sql`. Tên file được giữ để không làm hỏng các tham chiếu sẵn có. Nội dung bên dưới mô tả hành vi hiện có trong source; thay thế bản đề xuất tháng 10.
>
> Schema đã được dựng trên PostgreSQL tạm, độc lập với dữ liệu đang sử dụng: **49 bảng, 480 cột, 104 FK**. Lần cập nhật này không chạy lại toàn bộ test backend, không chứng nhận triển khai hoặc giao dịch thật với VNPay/R2/email.

[Từ điển dữ liệu](../database/data-dictionary.md) · [ERD và toàn bộ FK](../database/erd.md)

## 1. Phạm vi và thuật ngữ

Hệ thống phục vụ nhiều khách sạn, hỗ trợ tìm kiếm/báo giá, đặt theo loại phòng và số lượng, thanh toán VNPay, hủy theo chính sách, quản lý lưu trú, voucher, khiếu nại và đánh giá sau lưu trú. Nhân sự gán phòng vật lý cho các đơn đã xác nhận. Hợp đồng hoa hồng quyết định điều kiện nhận đơn mới và khoản chia được chụp theo booking.

| Mã | Quy tắc hiện tại |
| --- | --- |
| PV-01 | Một booking thuộc một khách sạn, có một hoặc nhiều hạng mục loại phòng cùng kỳ nhận/trả. Đặt hai khách sạn cần hai booking. |
| PV-02 | Khách chọn loại phòng và số lượng, không chọn số phòng vật lý. Phòng vật lý được nhân sự gán theo nghiệp vụ vận hành. |
| PV-03 | Kỳ ở là `[checkIn, checkOut)`: bao gồm đêm nhận, loại trừ ngày trả; tối thiểu 1 và tối đa 30 đêm, ngày nhận không trong quá khứ. |
| PV-04 | Ngày nghiệp vụ theo `Asia/Ho_Chi_Minh`; thời điểm sự kiện dùng Clock backend và lưu bằng TIMESTAMPTZ khi phù hợp. |
| PV-05 | Báo giá không giữ phòng. Tạo booking thành công mới giữ năng lực phục vụ có thời hạn; mặc định `booking.hold-ttl=PT15M`, có thể ghi đè bằng cấu hình. |
| PV-06 | Thu 100% tổng tiền sau giảm bằng VND để xác nhận. Không có đặt cọc một phần hoặc chia nhỏ đợt thu trong luồng hiện tại. |
| PV-07 | `Owner` là chủ hiện tại trong `hotels.owner_user_id`; `HOTEL_MANAGER` và `RECEPTIONIST` là vai trò phân công theo hotel, không phải vai trò toàn hệ thống tương đương Owner. |
| PV-08 | Các snapshot liên hệ, giá, chính sách hủy, voucher và hoa hồng giữ điều khoản của giao dịch cũ. Thay đổi cấu hình không tự tính lại lịch sử. |

Các thuật ngữ không đồng nhất: **giữ phòng** là dành năng lực phục vụ tạm thời; **xác nhận thanh toán** là ghi nhận khoản thu hợp lệ và xác nhận booking; **khoản Owner** là kết quả phân chia, chưa thể hiện đã chuyển tiền cho Owner.

## 2. Vai trò và phạm vi quyền

| Vai trò/quan hệ | Quyền chính và giới hạn |
| --- | --- |
| Khách truy cập | Tìm/xem thông tin công khai, xem khả dụng và báo giá; đăng ký hoặc đăng nhập. |
| CUSTOMER | Thao tác đơn, thanh toán, hủy, khoản hoàn, khiếu nại và đánh giá của mình khi đủ điều kiện. Biết UUID/mã đơn không mở rộng quyền. |
| HOTEL_OWNER | Tạo khách sạn của mình; quản lý phạm vi khách sạn hiện thuộc mình. Gửi hồ sơ mở bán, quản lý voucher, nhân sự, khiếu nại và phản hồi đánh giá theo use case tương ứng. |
| HOTEL_MANAGER | Theo phân công ACTIVE của từng hotel: sửa nội dung được phép, quản lý lễ tân và vận hành. Không mặc định có quyền voucher, hợp đồng, hoàn tiền, tài chính hoặc phản hồi đánh giá. |
| RECEPTIONIST | Theo phân công ACTIVE: đọc dữ liệu cần cho vận hành, lịch phòng và thực hiện gán/nhận/trả phòng, đến muộn, NO_SHOW, cập nhật READY/DIRTY. Không quản lý nhân sự hoặc ghi nội dung/giá/voucher/tài chính. |
| ADMIN | Quản trị tài khoản/vai trò, duyệt hoặc khóa khách sạn, quản lý hợp đồng, xử lý khoản hoàn và khiếu nại, xem tài chính toàn hệ thống. Một số thao tác dành riêng Owner, như gửi hồ sơ, voucher, quản lý nhân sự và phản hồi đánh giá, chủ động từ chối Admin. |
| VNPay | Cung cấp kết quả thu/hoàn. IPN phải được xác thực; kết quả trình duyệt không tự xác nhận booking. |

Quyền là theo từng use case. Cấu hình URL chỉ là một lớp; các adapter/use case còn kiểm tài khoản, vai trò thực, sở hữu và phân công trong DB. Dữ liệu ngoài phạm vi thường trả 404; người thiếu quyền trả 403 theo endpoint. Không dùng trường ownerId/customerId do client gửi để mở rộng phạm vi đọc.

## 3. Identity — tài khoản và phiên đăng nhập

| Mã | Quy tắc hiện tại |
| --- | --- |
| ID-01 | Email chuẩn hóa trim/chữ thường; email và số điện thoại duy nhất. Tự đăng ký tạo tài khoản chờ xác minh và vai trò CUSTOMER, không nhận vai trò đặc quyền do khách tự chọn. |
| ID-02 | Mật khẩu mới dài 8–128 ký tự và không chỉ chứa khoảng trắng. Lưu hash; cấu hình hiện tại dùng PBKDF2-HMAC-SHA256, không lưu mật khẩu rõ. |
| ID-03 | Đăng nhập yêu cầu tài khoản ACTIVE, không xóa mềm, đã xác minh email. Xác minh lưu `email_verified_at`; không xác minh lại theo từng booking. |
| ID-04 | Mã xác minh email và mã reset là hai mục đích riêng, lưu hash và kiểm hạn/dấu đã dùng/thu hồi. Cấu hình mặc định: xác minh 24 giờ, reset 15 phút, cooldown yêu cầu lại mỗi loại 1 phút. |
| ID-05 | Access token mặc định 15 phút; refresh token mặc định 7 ngày. Refresh xoay token và giữ nguyên family, thời điểm hết hạn và rememberMe; không kéo dài family thêm 7 ngày mỗi lần. |
| ID-06 | Dùng lại refresh token đã thu hồi làm thu hồi cả family. Các thay đổi bảo mật kiểm soát bằng auth_version và cơ chế thu hồi phiên tương ứng. |
| ID-07 | Refresh token được vận chuyển bằng cookie HttpOnly. rememberMe quyết định cookie có Max-Age hay là cookie phiên; không đồng nghĩa tăng thời hạn refresh trong DB. |
| ID-08 | Cập nhật hồ sơ không sửa snapshot người đặt/người lưu trú trong booking cũ. Khóa tài khoản không xóa đơn, khoản thu hoặc lịch sử. |
| ID-09 | Đăng nhập Google dùng subject đã xác thực. Đăng ký lần đầu yêu cầu địa chỉ Google có thể xác thực chủ quyền và số điện thoại hợp lệ; không tự ghép Google với tài khoản mật khẩu chỉ vì trùng email. |

**Căn cứ source:** `identity/domain/model/User.java`, `identity/domain/service/PasswordPolicy.java`, `identity/application/usecase/impl/{RegisterService,LoginSessionIssuer,RefreshTokenService,GoogleAccountService}.java`, `identity/api/AuthCookieManager.java`, `identity/infrastructure/config/IdentityConfig.java`, `application.yaml`. Các đường Java trong tài liệu tương đối với `src/main/java/com/team/hotelbooking/` của backend; tên trong `{...}` là danh sách file.

## 4. Hotel — danh mục, duyệt hồ sơ và mở bán

| Mã | Quy tắc hiện tại |
| --- | --- |
| HT-01 | Owner có thể tự tạo khách sạn DRAFT. Admin có thể chỉ định Owner khác; Owner đích phải hoạt động, đã xác minh email và có HOTEL_OWNER. |
| HT-02 | Khách sạn cần tên, địa chỉ và ít nhất một kênh liên hệ điện thoại/email. Loại phòng thuộc hotel; phòng vật lý thuộc hotel và loại phòng của chính hotel đó. |
| HT-03 | Đủ điều kiện chuẩn bị mở bán khi có thông tin bắt buộc, ít nhất một loại phòng đang hoạt động có sức chứa hợp lệ và phòng vật lý đang khai thác. Khả năng nhận booking còn yêu cầu hợp đồng hiệu lực, giá và phòng đủ cho kỳ ở. |
| HT-04 | Owner gửi hồ sơ duyệt khi hotel DRAFT, có expectedVersion và đủ điều kiện. Mỗi hotel có tối đa một hồ sơ PENDING. Hồ sơ chụp JSONB và ảnh tham chiếu để giữ nguyên thông tin xét duyệt. |
| HT-05 | Chỉ Admin quyết định APPROVED/REJECTED. Duyệt hợp lệ chuyển DRAFT→ACTIVE; hồ sơ bị từ chối giữ DRAFT để sửa/gửi lại. Không công khai lần đầu bằng việc Owner tự đổi status. |
| HT-06 | Có hồ sơ PENDING thì các luồng sửa nội dung liên quan bị chặn để không làm thay đổi hồ sơ đang xét. Admin không sửa hồ sơ thay Owner trong use case chỉnh nội dung. |
| HT-07 | Owner/Manager được tạm ngừng ACTIVE→SUSPENDED và mở lại SUSPENDED→ACTIVE nếu vẫn đủ điều kiện. Khóa LOCKED và gỡ khóa thuộc Admin; không tự gỡ khóa qua resume. |
| HT-08 | Ngừng bán hoặc hết hợp đồng chặn đơn mới theo chính sách bán; không tự hủy các booking đã tạo. Lưu lịch sử chuyển trạng thái với tác nhân/lý do. |
| HT-09 | Danh sách/tìm kiếm công khai chỉ chọn hotel ACTIVE có hợp đồng hiệu lực phù hợp. Chi tiết hotel ACTIVE vẫn có thể truy cập khi hết hợp đồng và báo acceptingBookings=false. |
| HT-10 | Số phòng duy nhất trong một hotel; cùng số phòng được phép xuất hiện ở hotel khác. Thay đổi trạng thái/loại phòng/kỳ khai thác phải qua kiểm tra ảnh hưởng tới các đơn đang chiếm năng lực. |
| HT-11 | Tiện ích chuẩn chia HOTEL và ROOM: hotel nhận nhóm HOTEL; loại phòng/phòng vật lý nhận nhóm ROOM. Tiện ích tự khai báo có phạm vi hotel hoặc phòng, tên chuẩn hóa chống trùng và trạng thái gắn/gỡ. |

**Căn cứ source:** `hotel/application/usecase/impl/{CreateHotelService,HotelManagementAccess,HotelReviewService,ResumeHotelService}.java`, `hotel/domain/model/{Hotel,CancellationPolicy}.java`, `hotel/domain/service/HotelPublishReadiness.java`, các repository/adapter tiện ích. Các giới hạn dữ liệu cụ thể xem CHECK/FK trong từ điển.

### 4.1. Nhân sự khách sạn

| Mã | Quy tắc hiện tại |
| --- | --- |
| ST-01 | Owner phân công HOTEL_MANAGER hoặc RECEPTIONIST. Manager chỉ phân công/quản lý RECEPTIONIST, không quản lý Manager khác hoặc tự sửa phân công của mình. Admin và Receptionist không dùng chức năng quản lý nhân sự. |
| ST-02 | Khi thêm: tài khoản đích phải hoạt động, đã xác minh; không là Owner của hotel, chính người thêm hoặc tài khoản có ADMIN. |
| ST-03 | Mỗi tài khoản chỉ có tối đa một phân công ACTIVE trong cùng hotel. DB UNIQUE theo `(hotel_id,user_id,role)`; ứng dụng khóa hotel và kiểm thêm điều kiện ACTIVE. |
| ST-04 | Thêm lại đúng vai trò đã thu hồi kích hoạt lại bản ghi cũ. Đổi vai trò thực hiện bằng thu hồi rồi phân công vai trò khác. |
| ST-05 | API dùng ACTIVE/REVOKED, DB lưu is_active. Cập nhật cần expectedVersion; thu hồi làm mất quyền vận hành của phân công ngay khi kiểm lại DB. |

**Căn cứ source:** `hotel/application/usecase/impl/HotelStaffService.java`, adapter phân công và quyền vận hành Inventory.

## 5. Inventory — khả dụng, giữ chỗ và lịch chặn

| Mã | Quy tắc hiện tại |
| --- | --- |
| IV-01 | Khả dụng lấy từ phòng vật lý đang phục vụ, lịch chặn, các giữ chỗ còn hạn, đơn đã xác nhận và lịch gán. Bảng room_inventory còn trong schema nhưng không phải nguồn tính khả dụng hiện tại. |
| IV-02 | Phải có phương án phân bổ đủ phòng cùng loại liên tục toàn bộ kỳ ở, không chỉ kiểm số còn lại riêng mỗi đêm. Không tự chuyển khách giữa các phòng để ghép một kỳ ở. |
| IV-03 | Tạo đơn, giữ tồn từng đêm, voucher, giá và hoa hồng nằm trong cùng transaction. Thiếu phòng hoặc bất kỳ bước nào thất bại thì rollback toàn bộ. |
| IV-04 | Kiểm soát đồng thời bằng khóa các loại phòng theo thứ tự và kiểm phương án phân bổ dưới khóa; các đơn cạnh tranh phòng cuối chỉ được giữ trong năng lực hiện có. |
| IV-05 | HELD chỉ chiếm năng lực khi còn hạn; CONFIRMED tiếp tục chiếm cho kỳ lưu trú. Thanh toán xác nhận đổi HELD→CONFIRMED, không trừ tồn thêm lần nữa. |
| IV-06 | Hạn giữ mặc định 15 phút tính từ tạo đơn; thử lại thanh toán không gia hạn. Xác nhận thanh toán phải kiểm lại giờ sau khi lấy khóa voucher. |
| IV-07 | Hủy/hết hạn giải phóng reservations và phân công phù hợp đúng một lần. Có job xử lý booking quá hạn theo lô; job không được coi tiền đã thu là đơn chưa trả tiền để hết hạn tùy ý. |
| IV-08 | Gán phòng chỉ cụ thể hóa năng lực của đơn, không giữ thêm lần nữa; không gán phòng sai loại, trùng lịch hoặc đang chặn. |
| IV-09 | READY/DIRTY là khả năng bàn giao thực tế, tách khỏi lịch trống tương lai. Phòng chưa READY không check-in; check-out chuyển phòng đã dùng sang DIRTY. |

**Ví dụ liên tục:** Chỉ có 301 và 302. Đêm 10/12 phòng 301 bị chặn, đêm 11/12 phòng 302 bị chặn. Mỗi đêm có một phòng trống nhưng không có cùng một phòng xuyên hai đêm; không nhận thêm đơn hai đêm theo mô hình không chuyển phòng.

### 5.1. Chặn phòng vật lý

| Mã | Quy tắc hiện tại |
| --- | --- |
| BL-01 | Một lịch chặn gắn một phòng vật lý đúng hotel/loại phòng. Ngày đầu/cuối đều được tính: `[startDate,endDate]`; có thể chặn một đêm khi hai ngày bằng nhau. |
| BL-02 | Không tạo lịch từ ngày quá khứ, không chặn phòng đã ngừng khai thác tại thời điểm kiểm tra. Lịch chặn phải giữ được năng lực phục vụ của các giữ chỗ/đơn đã xác nhận. |
| BL-03 | ACTIVE mới ảnh hưởng khả dụng. Giải phóng đổi RELEASED và lưu người, thời điểm, lý do; không xóa lịch sử. |
| BL-04 | Nhân viên chỉ có quyền vận hành không mặc định được tạo/sửa lịch chặn; quyền ghi thuộc nhóm quản lý được cấp trong use case. |

**Căn cứ source:** `inventory/infrastructure/persistence/adapter/JpaInventoryQueryAdapter.java`, `inventory/infrastructure/integration/InventoryReservationDirectoryAdapter.java`, `inventory/domain/service/RoomAllocationPlanner.java`, `inventory/application/usecase/impl/{CreateRoomBlockService,UpdateRoomReadinessService}.java`, `booking/application/usecase/impl/ExpirePendingBookingsService.java`.

## 6. Pricing — giá và sức chứa

| Mã | Quy tắc hiện tại |
| --- | --- |
| PR-01 | Giá một phòng/một đêm ưu tiên room_rates của ngày đó; vắng giá riêng mới dùng room_types.base_price. Giá được chọn phải >0; giá riêng sai không được che bằng giá cơ bản. |
| PR-02 | Với Q phòng: itemRoomSubtotal = Q × tổng giá các đêm. Tổng tiền phòng là tổng các hạng mục; voucher giảm ở mức booking. |
| PR-03 | Báo giá/đơn mới không thu phụ phí nhận sớm, trả muộn hoặc thêm người. Các field phụ thu và extraGuests cũ vẫn trả 0 để tương thích client. |
| PR-04 | Mỗi hạng mục có Q≥1, adults≥Q, children≥0; adults≤Q×maxAdults; children≤Q×maxChildren; adults+children≤Q×maxOccupancy. |
| PR-05 | maxAdults≥1, maxChildren≥0, maxOccupancy≥1; từng giới hạn người lớn/trẻ em không vượt tổng sức chứa. Không bắt buộc maxAdults+maxChildren≤maxOccupancy. |
| PR-06 | subtotalAmount = roomSubtotalAmount + surchargeAmount; totalAmount = subtotalAmount − discountAmount. Luồng đơn mới có surchargeAmount=0. |
| PR-07 | Giờ khách dự kiến đến/đi là thông tin tham khảo, không đổi số đêm, giá hoặc tự bảo đảm nhận sớm/trả muộn. |
| PR-08 | Tạo đơn tính lại báo giá. Nếu client gửi quotedTotalAmount và lệch tổng hiện tại thì trả PRICE_CHANGED, cần báo giá/xác nhận lại. Đơn đã tạo đọc giá snapshot. |

**Căn cứ source:** `pricing/domain/service/NightlyPriceResolver.java`, `pricing/application/usecase/impl/CalculateStayQuoteService.java`, `booking/application/usecase/impl/CreateBookingService.java`, `hotel/domain/model/RoomType.java`.

## 7. Booking và vận hành lưu trú

| Mã | Quy tắc hiện tại |
| --- | --- |
| BK-01 | Tạo đơn yêu cầu khách đang hoạt động và đã xác minh email. Lưu riêng thông tin người đặt và người lưu trú; thiếu thông tin tùy chọn được giải quyết theo dữ liệu hợp lệ của tài khoản/người đặt trong use case. |
| BK-02 | Một booking lưu nhiều booking_items và snapshot giá đêm. Hạng mục phải thuộc đúng hotel; kỳ ở chung do booking giữ. |
| BK-03 | Idempotency key là tùy chọn theo customer, tối đa 100 ký tự sau kiểm tra định dạng. Cùng key/cùng nội dung trả đơn đã có; đổi nội dung, kể cả voucher, trả xung đột. Không gửi key thì không có bảo đảm chống tạo đơn lặp bằng cơ chế này. |
| BK-04 | Tạo đơn chụp hợp đồng AFTER_DISCOUNT hiệu lực tại thời điểm tạo. Không có hợp đồng phù hợp trả CONTRACT_NOT_EFFECTIVE và rollback toàn bộ. |
| BK-05 | PENDING_PAYMENT→CONFIRMED chỉ khi khoản thu hợp lệ và xác nhận được giữ phòng còn hạn. Có khoản thu thành công nhưng không xác nhận được đơn thì ghi nhận tiền để hoàn, không tự lấy lại phòng đã giải phóng. |
| BK-06 | Gán đủ phòng vật lý đúng loại/số lượng của mọi hạng mục trước check-in. Không gán hai booking chồng kỳ vào cùng một phòng. |
| BK-07 | Check-in chỉ từ CONFIRMED, trong ngày nhận đến trước ngày trả, còn hạn nhận hoặc có thông báo đến muộn hợp lệ, và tất cả phòng đã gán READY. Backend hiện kiểm ngày/kỳ nhận; không có chặn riêng buộc chờ đúng giờ 14:00 trong cùng ngày. |
| BK-08 | Check-out chuyển từ CHECKED_IN sang CHECKED_OUT và phòng đã dùng sang DIRTY; không thu thêm phụ phí trong luồng giá hiện tại. |
| BK-09 | Ghi nhận đến muộn cho CONFIRMED: thời điểm dự kiến phải sau now và trước 00:00 ngày checkOut theo giờ Việt Nam. Không đổi ngày trả hoặc giá. |
| BK-10 | Hạn nhận mặc định để xét NO_SHOW là 00:00 ngày sau checkIn. Nếu có hẹn đến muộn còn hiệu lực thì chưa đánh dấu NO_SHOW. Nhân sự thực hiện thao tác, không tự kết luận chỉ vì quá giờ. |
| BK-11 | NO_SHOW chỉ từ CONFIRMED, giữ tiền đã thu và không thu thêm; trả các đêm chưa dùng từ ngày nghiệp vụ hiện tại trở đi đúng một lần. Giải phóng phân công không tự chuyển phòng sang DIRTY vì khách chưa ở. |

**Luồng chính:** PENDING_PAYMENT→CONFIRMED→CHECKED_IN→CHECKED_OUT. Nhánh kết thúc khác gồm CANCELLED, EXPIRED và NO_SHOW theo điều kiện tương ứng. Trạng thái lưu trú phụ trợ được đồng bộ với booking bởi adapter; các booking_id trong bảng Inventory chưa được bảo vệ đầy đủ bằng FK, xem ERD.

**Căn cứ source:** `booking/application/usecase/impl/CreateBookingService.java`, `booking/domain/model/Booking.java`, `booking/infrastructure/config/BookingConfig.java`, `inventory/application/usecase/impl/{AssignRoomsService,CheckInBookingService,CheckOutBookingService,RecordLateArrivalService,MarkNoShowService}.java`, `inventory/infrastructure/integration/BookingStayAdapter.java`.

### 7.1. Chính sách hủy và snapshot theo đơn

| Chính sách | Cấu hình hiện có | Hoàn khi khách hủy hợp lệ |
| --- | --- | --- |
| FLEXIBLE | freeCancellationHours 1–720; mặc định 24; không có bậc hoàn một phần | Trước freeCancellationUntil hoàn 100%; từ đúng mốc đó hoàn 0%. |
| MODERATE | freeCancellationHours 2–720; partialRefundHours≥1 và nhỏ hơn mốc miễn phí; partialRefundPercent 1–99. Mặc định 168 giờ / 48 giờ / 50%. | Trước mốc miễn phí hoàn 100%; từ mốc miễn phí đến trước mốc hoàn một phần hoàn theo tỷ lệ; từ đúng mốc một phần hoàn 0%. |
| NON_REFUNDABLE | Các giờ và tỷ lệ cấu hình bằng 0 | Hoàn 0% khi khách hủy thông thường. |

| Mã | Quy tắc hiện tại |
| --- | --- |
| CA-01 | Tạo booking chụp loại chính sách và các mốc tuyệt đối: `checkIn + checkInTimeSnapshot` theo giờ Việt Nam, trừ số giờ đã cấu hình. Sửa chính sách hotel không áp lại cho đơn cũ. |
| CA-02 | Đơn CONFIRMED đã có tiền thu chỉ được hủy trước giờ nhận phòng tiêu chuẩn đã chụp; đúng giờ hoặc CHECKED_IN/CHECKED_OUT/NO_SHOW không hủy qua luồng này. Giờ khách dự kiến đến không kéo dài hạn hủy. |
| CA-03 | Hoàn = floor(số thực thu × tỷ lệ / 100); phí hủy = số thực thu − hoàn. Backend trả báo giá hủy để khách xác nhận expectedVersion và expectedRefundAmount; thay đổi giá trị hoặc hết thời hạn thì xung đột. |
| CA-04 | Hủy được xác nhận ngay khi hợp lệ, không chờ Owner duyệt. Đổi trạng thái, lưu lịch sử, trả reservations/phân công, chụp phí/hoàn và tạo khoản hoàn dương diễn ra cùng transaction. Hoàn 0 thì không tạo khoản hoàn dương giả. |
| CA-05 | Đơn PENDING_PAYMENT bị chặn hủy nếu đã có khoản thu SUCCEEDED. Kiểm tra hasPaymentRisk hiện tại không chặn riêng URL VNPay PENDING còn hạn. Nếu đã đến hạn giữ thì chuyển EXPIRED; nếu URL cũ thu tiền sau khi hủy/hết hạn thì ghi nhận thu không xác nhận booking và tạo khoản hoàn. |
| CA-06 | Gọi lại đơn CANCELLED/EXPIRED trả kết quả hiện tại sau kiểm tra liên quan, không trả tồn/tạo lịch sử/khoản hoàn lần nữa. |

**Ví dụ:** Đơn nhận 15/12 lúc 14:00, FLEXIBLE 24 giờ có mốc miễn phí 14/12 lúc 14:00. Hủy lúc 13:59 ngày 14/12 hoàn 100%; đúng 14:00 ngày 14/12 hoàn 0%; đúng 14:00 ngày 15/12 không còn được hủy theo luồng khách. Mốc đều theo giờ Việt Nam; đây là ví dụ tính từ cấu hình, không là chính sách chung cho mọi hotel.

**Căn cứ source:** `hotel/domain/model/CancellationPolicy.java`, `booking/application/usecase/impl/{CreateBookingService,CancelBookingService}.java`, `payment/infrastructure/integration/BookingCancellationPaymentAdapter.java` và migration chính sách hủy ngày 01/12.

## 8. Payment — VNPay và hoàn tiền

| Mã | Quy tắc hiện tại |
| --- | --- |
| PM-01 | Chỉ chủ booking được tạo/xem payment của mình. Tạo URL yêu cầu booking PENDING_PAYMENT còn hạn, VND và số tiền từ 5.000 đến 9.999.999.999 đồng. |
| PM-02 | Mỗi booking có tối đa một payment PENDING bằng partial UNIQUE. Có phiên PENDING thì trả lại phiên đó; có SUCCEEDED thì trả khoản thu đã có. Chỉ thử lần thu mới khi lần trước không còn PENDING/SUCCEEDED và booking còn thanh toán được. |
| PM-03 | Hạn payment theo hạn giữ booking, cắt tới giây khi tạo URL. Thử lại/QR không kéo dài thời hạn booking. |
| PM-04 | IPN kiểm chữ ký, merchant, UUID tham chiếu, tham số không lặp, số tiền nhân 100 và các mã trạng thái. Chỉ cặp responseCode/transactionStatus đều 00 mới là thu thành công. |
| PM-05 | Khóa booking trước payment; callback đã xử lý không tạo tác động lần nữa. Return URL trên trình duyệt không thay cho IPN hợp lệ. |
| PM-06 | Muốn xác nhận booking còn phải khớp tổng/currency, thời điểm paidAt trước hạn payment và xác nhận được giữ chỗ trước hạn xử lý hiện tại. Tiền đến muộn vẫn lưu SUCCEEDED nhưng không tự khôi phục booking. |
| PM-07 | SUCCEEDED nhưng booking_confirmed=false tạo payment_refunds lý do UNCONFIRMED_PAYMENT trong transaction ghi nhận thu. Mỗi payment có tối đa một khoản hoàn. |
| PM-08 | Khách chỉ xem khoản hoàn của mình; Owner xem khoản gắn hotel hiện thuộc mình; Admin xem và xử lý toàn hệ thống. Manager/Receptionist không được mở quyền hoàn tiền chỉ nhờ phân công. |
| PM-09 | Xử lý ghi nhận thông thường: PENDING→PROCESSING→COMPLETED. Cần expectedVersion và ghi chú; hoàn tất cần mã giao dịch thật, duy nhất không phân biệt hoa/thường, kèm thời điểm và lịch sử. |
| PM-10 | Có luồng Admin gửi lệnh hoàn về VNPay gốc nếu gateway được bật, còn trạng thái chưa COMPLETED và có originalTransactionNo/originalPaidAt. Hoàn một phần được xác định bằng số hoàn so với khoản thu gốc. Kết quả gateway thành công mới ghi nhận COMPLETED; schema cho phép lịch sử PENDING→COMPLETED ở luồng này. |
| PM-11 | Khoản thu gốc giữ SUCCEEDED để bảo toàn lịch sử; số được hoàn, số đã hoàn và trạng thái booking là các dữ kiện riêng. Đóng khiếu nại không tự hoàn tiền. |

**Căn cứ source:** `payment/application/service/VnpayPaymentService.java`, `payment/application/usecase/impl/{RefundService,RefundRegistrationService}.java`, `payment/infrastructure/config/RefundConfig.java`, gateway adapter và các migration payment/refund. Luồng gọi cổng không phải bằng chứng đã hoàn tiền thật trong lần cập nhật tài liệu.

### 8.1. Hợp đồng, snapshot hoa hồng và báo cáo

| Mã | Quy tắc hiện tại |
| --- | --- |
| FN-01 | Hợp đồng hiệu lực nếu ACTIVE và startsAt≤now<endsAt. Điều kiện dùng cho booking mới còn yêu cầu AFTER_DISCOUNT; hợp đồng cũ căn cứ khác giữ lịch sử nhưng không chọn cho đơn mới. |
| FN-02 | Owner trong hợp đồng mới khớp Owner hotel; rate 0–100%, tối đa hai số thập phân. Exclusion constraint chặn các kỳ ACTIVE cùng hotel chồng nhau. |
| FN-03 | Admin tạo/kích hoạt/chấm dứt/gia hạn. Gia hạn tạo hợp đồng kế tiếp, lưu liên kết, không ghi đè điều khoản cũ; thời điểm bắt đầu không trước kết thúc hợp đồng gốc. |
| FN-04 | Mã mới tự sinh `HD-năm-số thứ tự`, sequence toàn hệ thống không reset theo năm. Có thể có khoảng trống sau rollback; không coi số liên tiếp là điều kiện hợp lệ. |
| FN-05 | Booking chụp hợp đồng/rate/Owner/khoản chia lúc tạo. Hợp đồng hết hạn sau đó không làm mất quyền thanh toán booking đã tạo còn hạn. Không backfill booking cũ bằng rate hiện tại. |
| FN-06 | Căn cứ = max(0, roomSubtotalAmount−discountAmount). Hoa hồng = căn cứ×rate/100, HALF_UP tới đồng cho từng booking. Khoản Owner = totalAmount−hoa hồng. |
| FN-07 | Dashboard ghi nhận khoản chia lưu trú của đơn CHECKED_OUT. Tiền đã thu gồm SUCCEEDED; tiền đang chờ hoàn và đã hoàn được báo riêng. netCollectedAmount = collectedAmount−refundedAmount, chưa loại khoản còn chờ hoàn và không biểu diễn tiền được phép chi. |
| FN-08 | Phạm vi khoản chia lịch sử theo Owner snapshot, không tự chuyển cho chủ mới. Danh sách hotel quản lý hiện tại và doanh thu theo hợp đồng lịch sử có phạm vi khác nhau. |
| FN-09 | Đơn CHECKED_OUT thiếu snapshot được cảnh báo missingCommissionCount; không suy ra khoản chia từ hợp đồng hiện tại. |
| FN-10 | Quyền tài chính hiện tại dựa Admin/Owner thực trong DB. Hai bảng hotel_financial_access/history còn giữ dữ liệu cũ, không cấp quyền ứng dụng hiện hành. Không có bảng hotel_payouts hoặc booking_financials; chưa có sổ thực chi Owner. |

**Căn cứ source:** `payment/application/usecase/impl/` (hợp đồng và dashboard), `booking/infrastructure/integration/` (capture/aggregate hoa hồng), `hotel/HotelSalesPolicy.java`, `booking/BookingCommissionCapture.java`, các migration hợp đồng/snapshot/gia hạn và mã hợp đồng.

## 9. Media — ảnh và album

| Mã | Quy tắc hiện tại |
| --- | --- |
| MD-01 | Upload ảnh kiểm quyền, nội dung tệp thực, định dạng hỗ trợ JPEG/PNG/WebP, mặc định tối đa 5 MiB và 16.000.000 pixel qua cấu hình. Không chỉ tin phần mở rộng hoặc Content-Type client. |
| MD-02 | Metadata lưu R2/bucket/object key/checksum, purpose HOTEL_IMAGE hoặc USER_IMAGE. Media đi qua PENDING→READY; chỉ ảnh READY hợp lệ mới được gắn/hiển thị theo luồng tương ứng. |
| MD-03 | Ảnh hotel/loại phòng phải thuộc đúng hotel và mục đích ảnh khách sạn. Album thuộc một hotel; ảnh gán album phải cùng hotel bằng FK ghép. |
| MD-04 | Ảnh hotel có thứ tự duy nhất và tối đa một cover bằng partial UNIQUE. Ảnh loại phòng dùng room_type_images, chưa có is_cover/display_order riêng trong bảng này. |
| MD-05 | Avatar hiện hành dùng user_avatars, tối đa một media mỗi user. Thay avatar không sửa snapshot tên/liên hệ trong giao dịch trước. |
| MD-06 | Hồ sơ duyệt giữ tham chiếu ảnh; trigger bảo vệ media liên quan theo điều kiện của hồ sơ. Quyền xem ảnh phụ thuộc mục đích/phạm vi/trạng thái, không chỉ biết UUID media. |

**Căn cứ source:** `media/application/usecase/impl/{ImageUploadService,ReplaceHotelImagesService,RoomTypeImagesService,GetMediaAccessService}.java`, `media/infrastructure/config/MediaConfig.java`, `media/infrastructure/integration/ImageIoInspector.java` và migration ảnh/hồ sơ.

## 10. Khiếu nại gắn booking

| Mã | Quy tắc hiện tại |
| --- | --- |
| CP-01 | Người đặt chỉ gửi khiếu nại booking của mình. Đơn PENDING_PAYMENT còn hạn chưa được gửi; không yêu cầu mọi khiếu nại phải chờ CHECKED_OUT. |
| CP-02 | Nội dung trim 1–2000 ký tự; loại OTHER cần ít nhất 20 ký tự. Category gồm ROOM_CONDITION, SERVICE_QUALITY, STAFF_BEHAVIOR, BILLING, CANCELLATION_REFUND, OFF_PLATFORM_PAYMENT, OTHER. |
| CP-03 | Mỗi booking chỉ có tối đa một khiếu nại đang OPEN/IN_REVIEW bằng partial UNIQUE. Sau khi khiếu nại cũ đóng, có thể gửi khiếu nại mới. |
| CP-04 | Admin xử lý toàn hệ thống; Owner hiện tại xử lý hotel của mình, gồm hotel ngừng bán/hết hợp đồng. Quyền xử lý chuyển theo chủ hiện tại, khác phạm vi khoản chia lịch sử. |
| CP-05 | OPEN→IN_REVIEW; IN_REVIEW→IN_REVIEW/RESOLVED/REJECTED. Hai trạng thái kết thúc không sửa/mở lại. Mỗi hành động có phản hồi 1–2000 ký tự và expectedVersion. |
| CP-06 | Cập nhật khiếu nại và thêm complaint_actions cùng transaction. Lưu vai trò thực, thời điểm và version. Liên hệ người đặt lấy từ booking snapshot; API không công khai ID tác nhân xử lý cho khách. |
| CP-07 | Xử lý khiếu nại chưa có đính kèm chứng cứ/email tự động hoặc tự phát sinh hoàn/bồi thường. Kết quả xử lý không tự đổi booking, payment hoặc hoa hồng. |

**Căn cứ source:** `booking/complaint/application/usecase/impl/{SubmitComplaintService,HandleComplaintService}.java`, `booking/complaint/domain/model/Complaint.java`, migration complaints/complaint_actions.

## 11. Đánh giá sau lưu trú

| Mã | Quy tắc hiện tại |
| --- | --- |
| RV-01 | Người đặt có tài khoản hoạt động, đã xác minh email, sở hữu booking CHECKED_OUT được gửi một đánh giá/booking. Khóa booking và UNIQUE booking_id chặn gửi trùng. |
| RV-02 | Điểm nguyên 1–5; nhận xét bắt buộc, tối đa 2000 ký tự. Lưu snapshot tên hiển thị rút gọn; nội dung/điểm của khách không sửa sau gửi, có trigger DB bảo vệ. |
| RV-03 | Công khai danh sách khi hotel ACTIVE. Không trả customerId/bookingId/mã đơn/email/điện thoại trong bản công khai. Điểm hạng sao hotel khác rating của khách. |
| RV-04 | Owner hiện tại xem và gửi/sửa phản hồi 1–2000 ký tự với expectedVersion. Admin chỉ xem; chủ cũ không phản hồi sau khi đổi chủ. |
| RV-05 | Tổng hợp điểm trên toàn bộ đánh giá hotel, độc lập bộ lọc/phân trang: tổng lượt, trung bình một chữ số thập phân và số lượt từng mức sao. Chưa có đánh giá thì trung bình NULL. |

**Căn cứ source:** `booking/review/` (use case, domain, persistence và response), migration `V20261127140000000__guest_reviews.sql`.

## 12. Voucher theo khách sạn

| Mã | Quy tắc hiện tại |
| --- | --- |
| VC-01 | Chỉ Owner hiện tại hoạt động/đã xác minh, có HOTEL_OWNER và không có ADMIN quản lý voucher hotel của mình. Admin, Manager và Receptionist không quản lý chương trình này. |
| VC-02 | Mã chuẩn hóa chữ hoa, 3–30 ký tự A–Z/0–9/_/-, ký tự đầu là chữ/số; UNIQUE trong từng hotel. Thông tin chương trình cố định sau tạo; chỉ enabled được cập nhật với expectedVersion. |
| VC-03 | PERCENT là số nguyên 1–99, có thể có maxDiscountAmount; FIXED là VND nguyên dương và không dùng maxDiscountAmount. minOrderAmount so với tổng tiền phòng trước giảm. |
| VC-04 | Phần trăm làm tròn xuống đồng, áp trần nếu có, và khoản giảm luôn nhỏ hơn roomAmount để còn ít nhất 1 VND. Một booking dùng tối đa một mã. |
| VC-05 | Kiểm startsAt≤now<endsAt tại báo giá/giữ mã, theo thời điểm đặt, không theo ngày lưu trú. Sau tạo đơn giữ snapshot giảm kể cả chương trình hết hạn hoặc tắt. |
| VC-06 | Lượt đang chiếm gồm USED và RESERVED còn hạn. Tạo booking khóa voucher, kiểm điều kiện/lượt, chụp điều khoản vào voucher_redemptions cùng transaction booking/hoa hồng/giữ phòng. |
| VC-07 | Xác nhận thanh toán: khóa booking→voucher, lấy giờ mới, kiểm hạn, xác nhận tồn và RESERVED→USED trong cùng transaction. Không kiểm lại việc chương trình đã bị tắt cho reservation hợp lệ. |
| VC-08 | Hủy chưa thanh toán trả lượt RESERVED→RELEASED. Giữ quá hạn không còn chiếm lượt dù job chưa chạy. Thanh toán thất bại nhưng booking còn hạn vẫn giữ lượt để thử lại. |
| VC-09 | Đơn đã xác nhận rồi hủy vẫn USED, không trả lượt. Hoàn dựa khoản thực thu và chính sách hủy snapshot. Trigger giữ nguyên snapshot, chỉ cho RESERVED→USED/RELEASED. |
| VC-10 | Schema hiện là hotel_vouchers/voucher_redemptions; chưa có chương trình toàn nền tảng, funding_source hoặc đồng tài trợ PLATFORM/HOTEL. Khoản giảm được trừ tiền phòng trước tính hoa hồng AFTER_DISCOUNT. |

**Căn cứ source:** `pricing/voucher/application/usecase/impl/VoucherService.java`, `pricing/voucher/domain/model/Voucher.java`, adapter/repository voucher, `booking/application/usecase/impl/CreateBookingService.java`, adapter xác nhận booking và migration hotel_vouchers.

## 13. Ranh giới trách nhiệm trong source

| Nội dung | Thành phần chịu trách nhiệm hiện tại |
| --- | --- |
| Tài khoản, vai trò toàn hệ thống, xác thực và phiên | identity; từng use case phối hợp kiểm phạm vi dữ liệu |
| Khách sạn, loại phòng, phòng vật lý, nhân sự, tiện ích và hồ sơ duyệt | hotel |
| Phòng khả dụng liên tục, lịch chặn, giữ/xác nhận/giải phóng, gán và vận hành lưu trú | inventory, phối hợp Booking qua interface công khai |
| Giá cơ bản/giá ngày, báo giá, điều kiện và lượt voucher | pricing và pricing.voucher |
| Booking, snapshot liên hệ/giá/chính sách hủy, lịch sử, khiếu nại, đánh giá và snapshot hoa hồng | booking, booking.complaint, booking.review |
| Khoản thu VNPay, sổ hoàn, hợp đồng và dashboard tài chính | payment; lấy/tổng hợp snapshot Booking qua interface công khai |
| Metadata ảnh, R2, album/liên kết ảnh và quyền truy cập media | media |
| Envelope API, lỗi, thời gian, bảo mật và phân trang dùng chung | shared; không là nơi sở hữu mọi chính sách nghiệp vụ |

## 14. Giới hạn và điểm cần chú ý khi nghiệm thu

- Các quy tắc trên căn cứ source và schema dựng từ migration, không thay kết quả kiểm thử. Tài liệu tổng quan tháng 10 hoặc các contract API cũ có thể còn mô tả hành vi khác; lần này chỉ cập nhật ba tài liệu được yêu cầu.
- Tổng sau voucher có thể chỉ còn 1 VND theo logic voucher, trong khi tạo payment VNPay yêu cầu tối thiểu 5.000 VND. Chương trình hợp lệ chưa đồng nghĩa tạo được URL thu tiền; cần kiểm thử và thống nhất điều kiện sản phẩm nếu muốn loại bỏ khoảng chênh này.
- Có code gửi lệnh hoàn VNPay gốc và ghi nhận thủ công. Việc bật gateway, quyền gọi API hoàn, xử lý mất kết nối/đối soát với nhà cung cấp phải được xác nhận ở môi trường tích hợp; không ghi là đã hoàn thật chỉ dựa source hoặc trạng thái thử nghiệm.
- Chưa có sổ chi trả Owner hoặc báo cáo số dư được phép chi. Dashboard khoản chia/tiền thu/hoàn không tự chứng minh đã chuyển Owner, lợi nhuận hay số dư ngân hàng.
- Luồng kiểm soát lịch và phân công có phần bảo vệ ở ứng dụng; không tuyên bố mọi bất biến đã được DB cưỡng chế. Các cột booking của Inventory có liên kết logic nhưng thiếu FK tương ứng; xem ERD.
- Các bảng/ý tưởng cũ `permissions`, `role_permissions`, `promotions`, `promotion_redemptions`, `payment_attempts`, `payment_webhook_events`, `booking_financials`, `hotel_payouts`, `notifications`, `outbox_events` không có trong bộ migration hiện tại, không được tính là đã triển khai.
- Chưa có luồng khách tự đổi ngày/sửa đơn sau tạo, chuyển phòng trong kỳ hoặc nâng hạng tự động được đặc tả là hành vi hỗ trợ trong tài liệu này.

## 15. Căn cứ và cách cập nhật tiếp

1. Lấy schema từ toàn bộ `src/main/resources/db/migration/V*.sql` của backend; khi có migration mới, cập nhật đồng thời từ điển và ERD, tính lại bảng/cột/FK/index/enum/trigger.
2. Đối chiếu domain, use case, transaction trong module config, adapter quyền và kiểm thử liên quan để xác định điều kiện trước, ranh giới giờ, chuyển trạng thái và tác động phụ.
3. Phân biệt ràng buộc DB, kiểm tra ứng dụng, cấu hình mặc định và điểm chưa kiểm chứng; không đổi mặc định thành cam kết cố định cho mọi môi trường.
4. Nguồn kiểm thử tham chiếu gồm `InventoryConcurrencyIntegrationTests`, `BookingCancellationIntegrationTests`, `VnpayPaymentIntegrationTests`, `ContractCommissionIntegrationTests`, `ContractLifecycleIntegrationTests`, `ComplaintHandlingIntegrationTests`, `HotelStaffIntegrationTests`, `HotelReviewIntegrationTests`, `GuestReviewIntegrationTests` và `VoucherIntegrationTests`. Sự tồn tại của test không phải kết quả chạy test lần này.

Thư mục backend đối chiếu nằm cạnh repo tài liệu: `DO_AN/hotel-booking-backend/hotel-booking-backend`. Các đường source nêu trên được ghi dạng mã để tránh liên kết GitHub trỏ ra ngoài repo tài liệu. Cấu trúc dữ liệu chi tiết và hành vi FK lấy theo [data-dictionary.md](../database/data-dictionary.md) và [erd.md](../database/erd.md) của cùng lần cập nhật.
