# Xác thực, token và phân quyền

## Access token

Backend dùng JWT Bearer cho các endpoint bảo vệ:

```http
GET /api/v1/users/me HTTP/1.1
Host: localhost:8080
Authorization: Bearer <access-token>
```

Access TTL mặc định hiện là `PT15M`. Phản hồi đăng nhập trả `accessToken`, `tokenType`, `expiresAt`, `user`; `refreshToken` trong JSON hiện là null. Không dùng `expiresIn` khi schema thực tế dùng expiresAt. Lấy vai trò hiện tại qua GET users/me hoặc endpoint roles phù hợp; object user của LoginResponse không khai báo danh sách roles.

Sau khi kiểm JWT, CurrentUserJwtConverter lấy tài khoản hiện tại theo subject UUID, từ chối tài khoản BANNED/INACTIVE hoặc auth_version lệch; authorities được tạo từ vai trò hiện tại trong DB. Claim auth_version vắng được coi là 0 để tương thích token cũ. JWT có chữ ký hợp lệ chưa thay kiểm quyền/phạm vi hotel trong service.

## Cookie refresh và CSRF

| Thành phần | Hành vi hiện tại |
| --- | --- |
| refresh_token | HttpOnly, Path=/api/v1/auth, SameSite=Lax. |
| XSRF-TOKEN | Không HttpOnly, Path=/, SameSite=Lax; dùng làm giá trị đối chiếu header. |
| Secure | Bật khi auth.cookie.secure=true hoặc request/proxy thể hiện HTTPS theo AuthCookieManager. |
| rememberMe=false | Cookie dạng phiên; token server vẫn có hạn riêng. |
| rememberMe=true | Cookie Max-Age theo thời gian còn lại của refresh token. |

Refresh TTL cấu hình hiện tại `P7D`. Trình duyệt cần gửi cookie (ví dụ fetch credentials: include). Khi refresh/logout lấy token từ cookie, gửi X-XSRF-TOKEN bằng giá trị cookie XSRF-TOKEN:

```http
POST /api/v1/auth/refresh HTTP/1.1
Host: localhost:8080
Cookie: refresh_token=<opaque-token>; XSRF-TOKEN=<csrf-token>
X-XSRF-TOKEN: <csrf-token>
```

Body có thể bỏ trống khi cookie đã được gửi. Controller ưu tiên cookie trước body refreshToken; nếu không có cookie có thể nhận refreshToken từ body. Do login hiện trả refreshToken=null trong JSON, client mới nên dùng cookie jar, không kỳ vọng lấy plaintext refresh token từ body đăng nhập.

AuthCookieManager hiện cũng chấp nhận X-Requested-With: XMLHttpRequest như nhánh vượt kiểm tra CSRF riêng này. CSRF mặc định của Spring Security bị tắt; không diễn giải điều đó thành cookie refresh không được kiểm CSRF. Các kiểm tra riêng nằm trong controller/AuthCookieManager.

## Xoay phiên và đăng xuất

Refresh thành công thu hồi token vừa dùng, tạo token mới trong cùng family và giữ nguyên expiresAt/rememberMe; không gia hạn vô hạn sau mỗi lần refresh. Gửi lại token đã thu hồi dẫn tới REFRESH_TOKEN_REUSED và thu hồi family. Client nên tránh gửi nhiều refresh đồng thời với cùng token.

Logout ưu tiên cookie, có body dự phòng, thu hồi family chứa refresh token được chỉ định khi có và xóa auth cookies. **SecurityConfig hiện yêu cầu Bearer access token cho POST /auth/logout**; endpoint này không nằm trong danh sách permitAll. Tham khảo file endpoint về CSRF/cookie; không tự coi mọi access token cũ đã mất hiệu lực chỉ vì client xóa cookie.

## Đăng nhập Google và khôi phục mật khẩu

GET /auth/google lấy clientId/nonce và cookie stayhub_google_nonce; POST /auth/google gửi credential Google, phone khi cần và cookie nonce để backend xác minh. Cookie nonce HttpOnly, SameSite=Strict, Path=/api/v1/auth/google, mặc định tồn tại 10 phút ở challenge. Nếu chưa cấu hình Google, challenge có thể trả clientId/nonce rỗng; không coi đây là đăng nhập thành công.

Forgot-password trả thông báo chung, không dùng kết quả đó để suy ra email có tài khoản. Reset dùng token một lần và newPassword; TTL reset mặc định PT15M. Đăng ký cần xác minh email; TTL xác minh mặc định PT24H. Mật khẩu mới theo policy hiện tại 8–128 ký tự, không chỉ khoảng trắng; không tự thêm yêu cầu ký tự hoa/số/ký hiệu nếu source chưa bắt buộc.

## Vai trò và phạm vi

| Nhóm | Cách kiểm |
| --- | --- |
| CUSTOMER, HOTEL_OWNER, ADMIN | Vai trò tài khoản toàn hệ thống, chuyển thành ROLE_... khi Spring Security kiểm. |
| Manager / Receptionist | Phân công ACTIVE theo từng hotel trong hotel_members; không tự trở thành vai trò JWT toàn hệ thống tương đương Owner. |
| Owner hiện tại | hotels.owner_user_id khớp người gọi, cộng điều kiện tài khoản/vai trò của từng service. |
| Quyền tài chính | Theo Admin/Owner và phạm vi tài chính thực; nhân sự hotel không mặc định được xem/ghi tài chính. |

Chỉ đăng nhập không đủ cho mọi URL management. Quyền URL và quyền service có thể kết hợp: quản lý giá cho Manager đúng hotel, voucher chỉ Owner, nhiều API ảnh còn cần authority HOTEL_OWNER. Điều kiện trước của từng endpoint và Use Case liên quan là phần của hợp đồng API.

GET công khai dưới /hotels/**, cities, amenities, media/{id}/access, GET auth/google và IPN được SecurityConfig cho phép truy cập; media/access vẫn kiểm trạng thái/quyền ảnh và IPN kiểm chữ ký. POST công khai gồm register, xác minh email, login/Google, refresh, forgot/reset-password và quote.

Nguồn: SecurityConfig, CurrentUserJwtConverter, AuthController, GoogleAuthController, AuthCookieManager, RefreshTokenService, IdentityConfig và application.yaml. Các TTL là cấu hình snapshot hiện tại, có thể được ghi đè khi triển khai.
