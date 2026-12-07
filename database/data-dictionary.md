# Từ điển dữ liệu — Hotel Booking

**Ngày đối chiếu: 05/12/2026 · Backend `features/guest-reviews`, HEAD `8489b76` · 43 migration versioned.**

**49 bảng · 480 cột · 104 FK · 155 index (gồm index PK/UNIQUE) · 91 CHECK · 15 enum PostgreSQL · 5 trigger nghiệp vụ.**

Nguồn cấu trúc là `src/main/resources/db/migration/V*.sql` của backend, đã chạy tuần tự trên PostgreSQL 17.11 trong container kiểm tra độc lập. Không chạy seed demo/repeatable, không kết nối database local/staging/production; không tính `flyway_schema_history`. Đây là schema dựng từ source hiện tại, không phải xác nhận môi trường đã triển khai cùng phiên bản.

[Quy tắc nghiệp vụ](../business/module-scope-and-rules-draft.md) · [ERD và toàn bộ FK](erd.md)

## 1. Quy ước đọc

- Kiểu, NULL, DEFAULT, PK/FK/UNIQUE/CHECK/index được lấy từ catalog PostgreSQL sau toàn bộ migration, không lấy từ DBML cũ.
- PK/FK/UK nhiều cột là ràng buộc trên cả bộ cột. Ghi khóa trên một cột không có nghĩa cột đó duy nhất riêng.
- NULL không đồng nghĩa chuỗi rỗng hoặc 0. Mốc `timestamp with time zone` biểu diễn thời điểm; ngày nghiệp vụ ở ứng dụng theo `Asia/Ho_Chi_Minh`.
- Tiền VND lưu bằng số nguyên BIGINT; tỷ lệ hoa hồng dùng NUMERIC(5,2). DEFAULT now() chỉ cung cấp giá trị lúc INSERT nếu không truyền.
- Cột có tên `*_id` chỉ được coi là FK nếu mục Ràng buộc thật có FOREIGN KEY. Các liên kết logic được giải thích riêng trong ERD.
- Nhóm dưới đây phục vụ đọc tài liệu; không suy ra mỗi nhóm là một module source riêng. Ba bảng giữ lại từ thiết kế cũ được ghi rõ, vẫn tính trong 49 bảng.

## 2. Mục lục bảng

| Nhóm | Bảng | Số cột | Ghi chú |
| --- | --- | ---: | --- |
| Identity | [users](#users) | 13 |  |
| Identity | [roles](#roles) | 7 |  |
| Identity | [user_roles](#user_roles) | 4 |  |
| Identity | [email_verification_tokens](#email_verification_tokens) | 7 |  |
| Identity | [refresh_tokens](#refresh_tokens) | 7 |  |
| Identity | [password_reset_tokens](#password_reset_tokens) | 7 |  |
| Identity | [user_status_changes](#user_status_changes) | 7 |  |
| Identity | [google_identities](#google_identities) | 2 |  |
| Hotel và tiện ích | [cities](#cities) | 4 |  |
| Hotel và tiện ích | [hotels](#hotels) | 22 |  |
| Hotel và tiện ích | [room_types](#room_types) | 12 |  |
| Hotel và tiện ích | [rooms](#rooms) | 13 |  |
| Hotel và tiện ích | [hotel_members](#hotel_members) | 9 |  |
| Hotel và tiện ích | [amenities](#amenities) | 4 |  |
| Hotel và tiện ích | [hotel_amenities](#hotel_amenities) | 3 |  |
| Hotel và tiện ích | [room_type_amenities](#room_type_amenities) | 3 |  |
| Hotel và tiện ích | [room_amenities](#room_amenities) | 3 |  |
| Hotel và tiện ích | [custom_amenities](#custom_amenities) | 10 |  |
| Hotel và tiện ích | [hotel_status_history](#hotel_status_history) | 7 |  |
| Hồ sơ duyệt khách sạn | [hotel_review_requests](#hotel_review_requests) | 10 |  |
| Hồ sơ duyệt khách sạn | [hotel_review_request_images](#hotel_review_request_images) | 2 |  |
| Inventory và vận hành lưu trú | [room_inventory](#room_inventory) | 6 | Còn schema; không dùng làm nguồn nghiệp vụ hiện hành |
| Inventory và vận hành lưu trú | [room_blocks](#room_blocks) | 15 |  |
| Inventory và vận hành lưu trú | [inventory_reservations](#inventory_reservations) | 12 |  |
| Inventory và vận hành lưu trú | [room_assignments](#room_assignments) | 19 |  |
| Inventory và vận hành lưu trú | [booking_stay_operations](#booking_stay_operations) | 15 |  |
| Pricing và voucher | [room_rates](#room_rates) | 7 |  |
| Pricing và voucher | [hotel_vouchers](#hotel_vouchers) | 15 |  |
| Pricing và voucher | [voucher_redemptions](#voucher_redemptions) | 12 |  |
| Booking, khiếu nại và đánh giá | [bookings](#bookings) | 41 |  |
| Booking, khiếu nại và đánh giá | [booking_items](#booking_items) | 15 |  |
| Booking, khiếu nại và đánh giá | [booking_night_prices](#booking_night_prices) | 3 |  |
| Booking, khiếu nại và đánh giá | [booking_status_history](#booking_status_history) | 7 |  |
| Booking, khiếu nại và đánh giá | [booking_commissions](#booking_commissions) | 8 |  |
| Booking, khiếu nại và đánh giá | [complaints](#complaints) | 10 |  |
| Booking, khiếu nại và đánh giá | [complaint_actions](#complaint_actions) | 9 |  |
| Booking, khiếu nại và đánh giá | [guest_reviews](#guest_reviews) | 13 |  |
| Payment và hợp đồng | [payment_transactions](#payment_transactions) | 16 |  |
| Payment và hợp đồng | [payment_refunds](#payment_refunds) | 23 |  |
| Payment và hợp đồng | [payment_refund_actions](#payment_refund_actions) | 9 |  |
| Payment và hợp đồng | [hotel_contracts](#hotel_contracts) | 13 |  |
| Payment và hợp đồng | [hotel_contract_renewals](#hotel_contract_renewals) | 2 |  |
| Payment và hợp đồng | [hotel_financial_access](#hotel_financial_access) | 9 | Còn schema; không dùng làm nguồn nghiệp vụ hiện hành |
| Payment và hợp đồng | [hotel_financial_access_history](#hotel_financial_access_history) | 10 | Còn schema; không dùng làm nguồn nghiệp vụ hiện hành |
| Media | [media_objects](#media_objects) | 14 |  |
| Media | [media_cleanup_tasks](#media_cleanup_tasks) | 10 | Hàng đợi đối soát bền vững cho upload lỗi/timeout (NFR-013) |
| Media | [hotel_image_albums](#hotel_image_albums) | 7 |  |
| Media | [hotel_images](#hotel_images) | 7 |  |
| Media | [room_type_images](#room_type_images) | 5 |  |
| Media | [user_avatars](#user_avatars) | 2 |  |

## 3. Identity

### users

Tài khoản, thông tin liên hệ, trạng thái, kết quả xác minh email và phiên bản xác thực.

**Nguồn tạo/thay cấu trúc:** `V20261020163406248__identity_registration.sql`, `V20261102143344862__add_auth_version_to_users.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | `gen_random_uuid()` | PK | Định danh bản ghi. |
| `email` | `character varying(255)` | Không | — | UK | Email đã chuẩn hóa chữ thường và bỏ khoảng trắng đầu/cuối. |
| `password_hash` | `character varying(255)` | Không | — | — | Hash mật khẩu; không lưu mật khẩu rõ. |
| `full_name` | `character varying(100)` | Không | — | — | Họ tên tài khoản. |
| `phone` | `character varying(20)` | Không | — | UK | Số điện thoại tài khoản; có ràng buộc duy nhất. |
| `avatar_url` | `character varying(255)` | Có | — | — | Trường URL avatar cũ còn tồn tại; avatar hiện hành liên kết qua user_avatars. |
| `status` | `user_status__t` | Không | `'pending'::user_status__t` | — | Trạng thái PostgreSQL viết thường: active, inactive, pending, banned; API/domain ánh xạ sang chữ hoa. |
| `email_verified_at` | `timestamp with time zone` | Có | — | — | Thời điểm xác minh email; NULL khi chưa xác minh. |
| `is_deleted` | `boolean` | Không | `false` | — | Cờ xóa mềm, không xóa lịch sử hay tự gỡ UNIQUE. |
| `created_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm tạo bản ghi. |
| `updated_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm cập nhật; DEFAULT now() không tự chạy lại khi UPDATE. |
| `version` | `bigint` | Không | `0` | — | Phiên bản để kiểm soát cập nhật cạnh tranh; không đồng nhất phiên bản token. |
| `auth_version` | `bigint` | Không | `0` | — | Phiên bản xác thực dùng vô hiệu hóa access token cũ khi thông tin bảo mật thay đổi. |

**Ràng buộc thật trong schema:**

- `ck_users_email_normalized`: `CHECK (email::text = lower(btrim(email::text)))`.
- `uq_users_email`: `UNIQUE (email)`.
- `uq_users_phone`: `UNIQUE (phone)`.
- `users_pkey`: `PRIMARY KEY (id)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `uq_users_email` | `CREATE UNIQUE INDEX uq_users_email ON public.users USING btree (email)` |
| `uq_users_phone` | `CREATE UNIQUE INDEX uq_users_phone ON public.users USING btree (phone)` |
| `users_pkey` | `CREATE UNIQUE INDEX users_pkey ON public.users USING btree (id)` |

**Đọc theo ứng dụng:** `email_verified_at` hiện nullable. `phone` và email đều UNIQUE. Avatar hiện hành dùng `user_avatars`; không coi `avatar_url` là bảng liên kết ảnh.

### roles

Vai trò toàn hệ thống; migration khởi tạo CUSTOMER, ADMIN và HOTEL_OWNER.

**Nguồn tạo/thay cấu trúc:** `V20261020163406248__identity_registration.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `integer` | Không | `GENERATED BY DEFAULT AS IDENTITY` | PK | Định danh bản ghi. |
| `role_key` | `character varying(50)` | Không | — | UK | Mã vai trò ổn định: CUSTOMER, ADMIN hoặc HOTEL_OWNER trong seed hiện tại. |
| `role_name` | `character varying(150)` | Không | — | — | Tên vai trò hiển thị. |
| `description` | `character varying(255)` | Có | — | — | Mô tả bổ sung. |
| `is_active` | `boolean` | Không | `true` | — | Cờ đang hoạt động; ý nghĩa theo bảng sở hữu. |
| `created_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm tạo bản ghi. |
| `updated_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm cập nhật; DEFAULT now() không tự chạy lại khi UPDATE. |

**Ràng buộc thật trong schema:**

- `roles_pkey`: `PRIMARY KEY (id)`.
- `roles_role_key_key`: `UNIQUE (role_key)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `roles_pkey` | `CREATE UNIQUE INDEX roles_pkey ON public.roles USING btree (id)` |
| `roles_role_key_key` | `CREATE UNIQUE INDEX roles_role_key_key ON public.roles USING btree (role_key)` |

### user_roles

Gán vai trò toàn hệ thống cho tài khoản; khác với vai trò nhân sự theo từng khách sạn.

**Nguồn tạo/thay cấu trúc:** `V20261020163406248__identity_registration.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | `gen_random_uuid()` | PK | Định danh bản ghi. |
| `user_id` | `uuid` | Không | — | UK ghép; FK → users | Tài khoản liên quan. |
| `role_id` | `integer` | Không | — | UK ghép; FK → roles | Vai trò toàn hệ thống. |
| `assigned_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm gán vai trò/phân công. |

**Ràng buộc thật trong schema:**

- `uq_user_roles_user_role`: `UNIQUE (user_id, role_id)`.
- `user_roles_pkey`: `PRIMARY KEY (id)`.
- `user_roles_role_id_fkey`: `FOREIGN KEY (role_id) REFERENCES roles(id)`.
- `user_roles_user_id_fkey`: `FOREIGN KEY (user_id) REFERENCES users(id)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `idx_user_roles_role_id` | `CREATE INDEX idx_user_roles_role_id ON public.user_roles USING btree (role_id)` |
| `uq_user_roles_user_role` | `CREATE UNIQUE INDEX uq_user_roles_user_role ON public.user_roles USING btree (user_id, role_id)` |
| `user_roles_pkey` | `CREATE UNIQUE INDEX user_roles_pkey ON public.user_roles USING btree (id)` |

### email_verification_tokens

Hash mã xác minh email có hạn dùng, dấu đã dùng và thu hồi.

**Nguồn tạo/thay cấu trúc:** `V20261020163406248__identity_registration.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | `gen_random_uuid()` | PK | Định danh bản ghi. |
| `user_id` | `uuid` | Không | — | FK → users | Tài khoản liên quan. |
| `token_hash` | `character varying(64)` | Không | — | UK | Hash token; ứng dụng không lưu token rõ tại đây. |
| `expires_at` | `timestamp with time zone` | Không | — | — | Thời điểm hết hiệu lực; phải so với Clock của backend. |
| `used_at` | `timestamp with time zone` | Có | — | — | Thời điểm token đã được dùng. |
| `revoked_at` | `timestamp with time zone` | Có | — | — | Thời điểm thu hồi token. |
| `created_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm tạo bản ghi. |

**Ràng buộc thật trong schema:**

- `email_verification_tokens_pkey`: `PRIMARY KEY (id)`.
- `email_verification_tokens_user_id_fkey`: `FOREIGN KEY (user_id) REFERENCES users(id)`.
- `uq_email_verification_token_hash`: `UNIQUE (token_hash)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `email_verification_tokens_pkey` | `CREATE UNIQUE INDEX email_verification_tokens_pkey ON public.email_verification_tokens USING btree (id)` |
| `idx_email_verification_tokens_expiry` | `CREATE INDEX idx_email_verification_tokens_expiry ON public.email_verification_tokens USING btree (expires_at)` |
| `idx_email_verification_tokens_user` | `CREATE INDEX idx_email_verification_tokens_user ON public.email_verification_tokens USING btree (user_id)` |
| `uq_email_verification_token_hash` | `CREATE UNIQUE INDEX uq_email_verification_token_hash ON public.email_verification_tokens USING btree (token_hash)` |

### refresh_tokens

Phiên refresh token theo family, thời hạn cố định và lựa chọn ghi nhớ đăng nhập.

**Nguồn tạo/thay cấu trúc:** `V20261028205934881__create_refresh_tokens.sql`, `V20261107120000000__add_remember_me_to_refresh_tokens.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | — | PK | Định danh bản ghi. |
| `user_id` | `uuid` | Không | — | FK → users | Tài khoản liên quan. |
| `family_id` | `uuid` | Không | — | — | Nhóm refresh token qua các lần xoay vòng; không phải FK. |
| `token_hash` | `character varying(64)` | Không | — | UK | Hash token; ứng dụng không lưu token rõ tại đây. |
| `expires_at` | `timestamp with time zone` | Không | — | — | Thời điểm hết hiệu lực; phải so với Clock của backend. |
| `revoked` | `boolean` | Không | `false` | — | Cờ token đã bị thu hồi. |
| `remember_me` | `boolean` | Không | `false` | — | Lựa chọn cookie refresh tồn tại sau khi đóng trình duyệt. |

**Ràng buộc thật trong schema:**

- `refresh_tokens_pkey`: `PRIMARY KEY (id)`.
- `refresh_tokens_user_id_fkey`: `FOREIGN KEY (user_id) REFERENCES users(id)`.
- `uq_refresh_tokens_hash`: `UNIQUE (token_hash)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `idx_refresh_tokens_family_id` | `CREATE INDEX idx_refresh_tokens_family_id ON public.refresh_tokens USING btree (family_id)` |
| `idx_refresh_tokens_user_id` | `CREATE INDEX idx_refresh_tokens_user_id ON public.refresh_tokens USING btree (user_id)` |
| `refresh_tokens_pkey` | `CREATE UNIQUE INDEX refresh_tokens_pkey ON public.refresh_tokens USING btree (id)` |
| `uq_refresh_tokens_hash` | `CREATE UNIQUE INDEX uq_refresh_tokens_hash ON public.refresh_tokens USING btree (token_hash)` |

### password_reset_tokens

Hash mã đặt lại mật khẩu, hạn dùng và trạng thái dùng/thu hồi.

**Nguồn tạo/thay cấu trúc:** `V20261102113852958__create_password_reset_tokens.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | — | PK | Định danh bản ghi. |
| `user_id` | `uuid` | Không | — | FK → users | Tài khoản liên quan. |
| `token_hash` | `character varying(64)` | Không | — | UK | Hash token; ứng dụng không lưu token rõ tại đây. |
| `expires_at` | `timestamp with time zone` | Không | — | — | Thời điểm hết hiệu lực; phải so với Clock của backend. |
| `created_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm tạo bản ghi. |
| `used_at` | `timestamp with time zone` | Có | — | — | Thời điểm token đã được dùng. |
| `revoked` | `boolean` | Không | `false` | — | Cờ token đã bị thu hồi. |

**Ràng buộc thật trong schema:**

- `fk_password_reset_tokens_user`: `FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE`.
- `password_reset_tokens_pkey`: `PRIMARY KEY (id)`.
- `uq_password_reset_tokens_hash`: `UNIQUE (token_hash)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `idx_password_reset_tokens_user_id` | `CREATE INDEX idx_password_reset_tokens_user_id ON public.password_reset_tokens USING btree (user_id)` |
| `password_reset_tokens_pkey` | `CREATE UNIQUE INDEX password_reset_tokens_pkey ON public.password_reset_tokens USING btree (id)` |
| `uq_password_reset_tokens_hash` | `CREATE UNIQUE INDEX uq_password_reset_tokens_hash ON public.password_reset_tokens USING btree (token_hash)` |

### user_status_changes

Lịch sử quản trị thay đổi trạng thái tài khoản.

**Nguồn tạo/thay cấu trúc:** `V20261106132814595__user_status_changes.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | — | PK | Định danh bản ghi. |
| `user_id` | `uuid` | Không | — | FK → users | Tài khoản liên quan. |
| `actor_id` | `uuid` | Không | — | FK → users | Tài khoản thực hiện thao tác. |
| `previous_status` | `character varying(20)` | Không | — | — | Trạng thái tài khoản trước thay đổi. |
| `new_status` | `character varying(20)` | Không | — | — | Trạng thái tài khoản sau thay đổi. |
| `reason` | `character varying(500)` | Có | — | — | Lý do thao tác/trạng thái; không tự phát sinh giao dịch tiền. |
| `changed_at` | `timestamp with time zone` | Không | — | — | Thời điểm thay đổi trạng thái/quyền. |

**Ràng buộc thật trong schema:**

- `ck_user_status_changes_different_status`: `CHECK (previous_status::text <> new_status::text)`.
- `ck_user_status_changes_new_status`: `CHECK (new_status::text = ANY (ARRAY['active'::character varying, 'inactive'::character varying, 'pending'::character varying, 'banned'::character varying]::text[]))`.
- `ck_user_status_changes_previous_status`: `CHECK (previous_status::text = ANY (ARRAY['active'::character varying, 'inactive'::character varying, 'pending'::character varying, 'banned'::character varying]::text[]))`.
- `user_status_changes_actor_id_fkey`: `FOREIGN KEY (actor_id) REFERENCES users(id)`.
- `user_status_changes_pkey`: `PRIMARY KEY (id)`.
- `user_status_changes_user_id_fkey`: `FOREIGN KEY (user_id) REFERENCES users(id)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `idx_user_status_changes_user_changed_at` | `CREATE INDEX idx_user_status_changes_user_changed_at ON public.user_status_changes USING btree (user_id, changed_at DESC)` |
| `user_status_changes_pkey` | `CREATE UNIQUE INDEX user_status_changes_pkey ON public.user_status_changes USING btree (id)` |

### google_identities

Liên kết Google subject với tài khoản nội bộ; mỗi tài khoản có tối đa một liên kết trong schema hiện tại.

**Nguồn tạo/thay cấu trúc:** `V20261118130000000__add_google_identities.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `subject` | `character varying(255)` | Không | — | PK | Định danh sub do Google cấp; không dùng email thay cho subject. |
| `user_id` | `uuid` | Không | — | FK → users; UK | Tài khoản liên quan. |

**Ràng buộc thật trong schema:**

- `google_identities_pkey`: `PRIMARY KEY (subject)`.
- `google_identities_user_id_fkey`: `FOREIGN KEY (user_id) REFERENCES users(id)`.
- `google_identities_user_id_key`: `UNIQUE (user_id)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `google_identities_pkey` | `CREATE UNIQUE INDEX google_identities_pkey ON public.google_identities USING btree (subject)` |
| `google_identities_user_id_key` | `CREATE UNIQUE INDEX google_identities_user_id_key ON public.google_identities USING btree (user_id)` |

## 4. Hotel và tiện ích

### cities

Danh mục địa phương để định vị và tìm khách sạn.

**Nguồn tạo/thay cấu trúc:** `V20261104153000000__create_cities_and_hotels.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | `gen_random_uuid()` | PK | Định danh bản ghi. |
| `country_code` | `character varying(2)` | Không | — | — | Mã quốc gia. |
| `name` | `character varying(100)` | Không | — | — | Tên hiển thị của đối tượng. |
| `slug` | `character varying(150)` | Không | — | UK | Chuỗi định danh thân thiện cho URL. |

**Ràng buộc thật trong schema:**

- `cities_pkey`: `PRIMARY KEY (id)`.
- `uq_cities_slug`: `UNIQUE (slug)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `cities_pkey` | `CREATE UNIQUE INDEX cities_pkey ON public.cities USING btree (id)` |
| `idx_cities_country_name` | `CREATE INDEX idx_cities_country_name ON public.cities USING btree (country_code, name)` |
| `uq_cities_slug` | `CREATE UNIQUE INDEX uq_cities_slug ON public.cities USING btree (slug)` |

### hotels

Khách sạn, chủ hiện tại, địa chỉ/liên hệ, trạng thái mở bán, giờ chuẩn và chính sách hủy cho đơn mới.

**Nguồn tạo/thay cấu trúc:** `V20261104153000000__create_cities_and_hotels.sql`, `V20261110120200000__create_hotel_status_history_and_contacts.sql`, `V20261201120000000__hotel_cancellation_policies.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | `gen_random_uuid()` | PK | Định danh bản ghi. |
| `owner_user_id` | `uuid` | Không | — | FK → users | Owner; ở bảng snapshot là người hưởng lịch sử, không tự đổi theo chủ hiện tại. |
| `city_id` | `uuid` | Không | — | FK → cities | Địa phương của khách sạn. |
| `name` | `character varying(255)` | Không | — | — | Tên hiển thị của đối tượng. |
| `slug` | `character varying(255)` | Không | — | UK | Chuỗi định danh thân thiện cho URL. |
| `description` | `text` | Có | — | — | Mô tả bổ sung. |
| `address` | `character varying(255)` | Không | — | — | Địa chỉ khách sạn. |
| `latitude` | `numeric(9,6)` | Có | — | — | Vĩ độ. |
| `longitude` | `numeric(9,6)` | Có | — | — | Kinh độ. |
| `star_rating` | `smallint` | Có | — | — | Hạng sao công bố của khách sạn, khác điểm đánh giá khách. |
| `check_in_time` | `time without time zone` | Không | `'14:00:00'::time without time zone` | — | Giờ nhận phòng tiêu chuẩn của khách sạn. |
| `check_out_time` | `time without time zone` | Không | `'12:00:00'::time without time zone` | — | Giờ trả phòng tiêu chuẩn của khách sạn. |
| `status` | `hotel_status__t` | Không | `'DRAFT'::hotel_status__t` | — | DRAFT, ACTIVE, SUSPENDED hoặc LOCKED; hết hạn hợp đồng không tự đổi trạng thái này. |
| `created_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm tạo bản ghi. |
| `updated_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm cập nhật; DEFAULT now() không tự chạy lại khi UPDATE. |
| `version` | `bigint` | Không | `0` | — | Phiên bản để kiểm soát cập nhật cạnh tranh; không đồng nhất phiên bản token. |
| `contact_phone` | `character varying(20)` | Có | — | — | Số điện thoại liên hệ khách sạn. |
| `contact_email` | `character varying(255)` | Có | — | — | Email liên hệ khách sạn. |
| `cancellation_policy` | `character varying(20)` | Không | `'FLEXIBLE'::character varying` | — | Chính sách hủy cho đơn mới: FLEXIBLE, MODERATE hoặc NON_REFUNDABLE. |
| `free_cancellation_hours` | `integer` | Không | `24` | — | Số giờ trước giờ nhận chuẩn để hết hạn hoàn 100%. |
| `partial_refund_hours` | `integer` | Không | `0` | — | Số giờ trước giờ nhận chuẩn để hết hạn hoàn một phần; chỉ dùng MODERATE. |
| `partial_refund_percent` | `smallint` | Không | `0` | — | Tỷ lệ hoàn một phần; phạm vi CHECK tùy bảng, xem ràng buộc cụ thể. |

**Ràng buộc thật trong schema:**

- `ck_hotels_cancellation_policy`: `CHECK (cancellation_policy::text = 'FLEXIBLE'::text AND free_cancellation_hours >= 1 AND free_cancellation_hours <= 720 AND partial_refund_hours = 0 AND partial_refund_percent = 0 OR cancellation_policy::text = 'MODERATE'::text AND free_cancellation_hours >= 2 AND free_cancellation_hours <= 720 AND partial_refund_hours >= 1 AND partial_refund_hours <= 719 AND free_cancellation_hours > partial_refund_hours AND partial_refund_percent >= 1 AND partial_refund_percent <= 99 OR cancellation_policy::text = 'NON_REFUNDABLE'::text AND free_cancellation_hours = 0 AND partial_refund_hours = 0 AND partial_refund_percent = 0)`.
- `ck_hotels_latitude`: `CHECK (latitude >= '-90'::integer::numeric AND latitude <= 90::numeric)`.
- `ck_hotels_longitude`: `CHECK (longitude >= '-180'::integer::numeric AND longitude <= 180::numeric)`.
- `ck_hotels_star_rating`: `CHECK (star_rating >= 1 AND star_rating <= 5)`.
- `ck_hotels_version`: `CHECK (version >= 0)`.
- `fk_hotels_city`: `FOREIGN KEY (city_id) REFERENCES cities(id)`.
- `fk_hotels_owner`: `FOREIGN KEY (owner_user_id) REFERENCES users(id)`.
- `hotels_pkey`: `PRIMARY KEY (id)`.
- `uq_hotels_slug`: `UNIQUE (slug)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `hotels_pkey` | `CREATE UNIQUE INDEX hotels_pkey ON public.hotels USING btree (id)` |
| `idx_hotels_city_id` | `CREATE INDEX idx_hotels_city_id ON public.hotels USING btree (city_id)` |
| `idx_hotels_owner_user_id` | `CREATE INDEX idx_hotels_owner_user_id ON public.hotels USING btree (owner_user_id)` |
| `idx_hotels_status` | `CREATE INDEX idx_hotels_status ON public.hotels USING btree (status)` |
| `uq_hotels_slug` | `CREATE UNIQUE INDEX uq_hotels_slug ON public.hotels USING btree (slug)` |

### room_types

Loại phòng, sức chứa, trạng thái bán và giá cơ bản dự phòng.

**Nguồn tạo/thay cấu trúc:** `V20261104180000000__create_room_types.sql`, `V20261104190000000__hotel_inventory_pricing_finance_schema.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | `gen_random_uuid()` | PK; UK ghép | Định danh bản ghi. |
| `hotel_id` | `uuid` | Không | — | FK → hotels; UK ghép | Khách sạn sở hữu/phạm vi dữ liệu; xem FK ghép để biết mức ràng buộc. |
| `name` | `character varying(100)` | Không | — | — | Tên hiển thị của đối tượng. |
| `description` | `text` | Có | — | — | Mô tả bổ sung. |
| `max_adults` | `smallint` | Không | `2` | — | Giới hạn người lớn mỗi phòng. |
| `max_children` | `smallint` | Không | `0` | — | Giới hạn trẻ em mỗi phòng. |
| `is_active` | `boolean` | Không | `true` | — | Cờ đang hoạt động; ý nghĩa theo bảng sở hữu. |
| `created_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm tạo bản ghi. |
| `updated_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm cập nhật; DEFAULT now() không tự chạy lại khi UPDATE. |
| `version` | `bigint` | Không | `0` | — | Phiên bản để kiểm soát cập nhật cạnh tranh; không đồng nhất phiên bản token. |
| `max_occupancy` | `smallint` | Không | `2` | — | Giới hạn tổng người lớn và trẻ em mỗi phòng. |
| `base_price` | `bigint` | Không | `0` | — | Giá một phòng/một đêm dự phòng khi không có room_rates; giá không dương không bán được. |

**Ràng buộc thật trong schema:**

- `ck_room_types_max_adults`: `CHECK (max_adults >= 1)`.
- `ck_room_types_max_children`: `CHECK (max_children >= 0)`.
- `ck_room_types_version`: `CHECK (version >= 0)`.
- `fk_room_types_hotel`: `FOREIGN KEY (hotel_id) REFERENCES hotels(id)`.
- `room_types_pkey`: `PRIMARY KEY (id)`.
- `uq_room_types_id_hotel`: `UNIQUE (id, hotel_id)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `idx_room_types_hotel_name` | `CREATE INDEX idx_room_types_hotel_name ON public.room_types USING btree (hotel_id, name)` |
| `room_types_pkey` | `CREATE UNIQUE INDEX room_types_pkey ON public.room_types USING btree (id)` |
| `uq_room_types_id_hotel` | `CREATE UNIQUE INDEX uq_room_types_id_hotel ON public.room_types USING btree (id, hotel_id)` |

### rooms

Phòng vật lý, số phòng/tầng, kỳ hoạt động và trạng thái READY/DIRTY.

**Nguồn tạo/thay cấu trúc:** `V20261104181000000__create_rooms.sql`, `V20261111110000000__add_scoped_custom_and_room_amenities.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | `gen_random_uuid()` | PK; UK ghép; UK ghép | Định danh bản ghi. |
| `hotel_id` | `uuid` | Không | — | FK → hotels; FK → room_types (ghép); UK ghép; UK ghép | Khách sạn sở hữu/phạm vi dữ liệu; xem FK ghép để biết mức ràng buộc. |
| `room_type_id` | `uuid` | Không | — | FK → room_types (ghép); UK ghép | Loại phòng liên quan. |
| `room_number` | `character varying(20)` | Không | — | UK ghép | Số/ký hiệu phòng; duy nhất trong khách sạn. |
| `floor` | `character varying(20)` | Có | — | — | Tầng của phòng vật lý. |
| `readiness` | `room_readiness__t` | Không | `'DIRTY'::room_readiness__t` | — | READY hoặc DIRTY để bàn giao phòng, tách khỏi lịch trống. |
| `readiness_updated_at` | `timestamp with time zone` | Không | `now()` | — | Lần cập nhật trạng thái buồng phòng. |
| `readiness_updated_by` | `uuid` | Có | — | FK → users | Người cập nhật trạng thái buồng phòng. |
| `operational_from` | `timestamp with time zone` | Không | `now()` | — | Thời điểm phòng bắt đầu được khai thác. |
| `operational_until` | `timestamp with time zone` | Có | — | — | Thời điểm phòng ngừng khai thác; NULL nếu chưa chốt. |
| `created_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm tạo bản ghi. |
| `updated_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm cập nhật; DEFAULT now() không tự chạy lại khi UPDATE. |
| `version` | `bigint` | Không | `0` | — | Phiên bản để kiểm soát cập nhật cạnh tranh; không đồng nhất phiên bản token. |

**Ràng buộc thật trong schema:**

- `ck_rooms_operational_period`: `CHECK (operational_until IS NULL OR operational_until > operational_from)`.
- `ck_rooms_version`: `CHECK (version >= 0)`.
- `fk_rooms_hotel`: `FOREIGN KEY (hotel_id) REFERENCES hotels(id)`.
- `fk_rooms_readiness_updated_by`: `FOREIGN KEY (readiness_updated_by) REFERENCES users(id)`.
- `fk_rooms_room_type_hotel`: `FOREIGN KEY (room_type_id, hotel_id) REFERENCES room_types(id, hotel_id)`.
- `rooms_pkey`: `PRIMARY KEY (id)`.
- `uq_rooms_hotel_room_number`: `UNIQUE (hotel_id, room_number)`.
- `uq_rooms_id_hotel`: `UNIQUE (id, hotel_id)`.
- `uq_rooms_id_room_type`: `UNIQUE (id, room_type_id)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `idx_rooms_type_readiness` | `CREATE INDEX idx_rooms_type_readiness ON public.rooms USING btree (room_type_id, readiness)` |
| `rooms_pkey` | `CREATE UNIQUE INDEX rooms_pkey ON public.rooms USING btree (id)` |
| `uq_rooms_hotel_room_number` | `CREATE UNIQUE INDEX uq_rooms_hotel_room_number ON public.rooms USING btree (hotel_id, room_number)` |
| `uq_rooms_id_hotel` | `CREATE UNIQUE INDEX uq_rooms_id_hotel ON public.rooms USING btree (id, hotel_id)` |
| `uq_rooms_id_room_type` | `CREATE UNIQUE INDEX uq_rooms_id_room_type ON public.rooms USING btree (id, room_type_id)` |

### hotel_members

Phân công HOTEL_MANAGER/RECEPTIONIST theo khách sạn; ứng dụng ánh xạ is_active sang ACTIVE/REVOKED.

**Nguồn tạo/thay cấu trúc:** `V20261104190000000__hotel_inventory_pricing_finance_schema.sql`, `V20261128100000000__hotel_member_management.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | `gen_random_uuid()` | PK | Định danh bản ghi. |
| `hotel_id` | `uuid` | Không | — | FK → hotels; UK ghép | Khách sạn sở hữu/phạm vi dữ liệu; xem FK ghép để biết mức ràng buộc. |
| `user_id` | `uuid` | Không | — | FK → users; UK ghép | Tài khoản liên quan. |
| `role` | `hotel_member_role__t` | Không | — | UK ghép | Vai trò nhân sự của tài khoản tại khách sạn. |
| `is_active` | `boolean` | Không | `true` | — | Cờ đang hoạt động; ý nghĩa theo bảng sở hữu. |
| `assigned_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm gán vai trò/phân công. |
| `version` | `bigint` | Không | `0` | — | Phiên bản để kiểm soát cập nhật cạnh tranh; không đồng nhất phiên bản token. |
| `updated_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm cập nhật; DEFAULT now() không tự chạy lại khi UPDATE. |
| `updated_by` | `uuid` | Có | — | FK → users | Người cập nhật phân công nhân sự. |

**Ràng buộc thật trong schema:**

- `ck_hotel_members_version`: `CHECK (version >= 0)`.
- `hotel_members_hotel_id_fkey`: `FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE`.
- `hotel_members_pkey`: `PRIMARY KEY (id)`.
- `hotel_members_updated_by_fkey`: `FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL`.
- `hotel_members_user_id_fkey`: `FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE`.
- `uq_hotel_members_hotel_user_role`: `UNIQUE (hotel_id, user_id, role)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `hotel_members_pkey` | `CREATE UNIQUE INDEX hotel_members_pkey ON public.hotel_members USING btree (id)` |
| `idx_hotel_members_hotel_active` | `CREATE INDEX idx_hotel_members_hotel_active ON public.hotel_members USING btree (hotel_id, is_active)` |
| `idx_hotel_members_user_id` | `CREATE INDEX idx_hotel_members_user_id ON public.hotel_members USING btree (user_id)` |
| `uq_hotel_members_hotel_user_role` | `CREATE UNIQUE INDEX uq_hotel_members_hotel_user_role ON public.hotel_members USING btree (hotel_id, user_id, role)` |

**Đọc theo ứng dụng:** DB UNIQUE theo `(hotel_id, user_id, role)`. Quy tắc chỉ một vai trò ACTIVE/người/khách sạn được ứng dụng bảo vệ bằng khóa hotel và kiểm tra membership; không có partial UNIQUE cho quy tắc này.

### amenities

Danh mục tiện ích chuẩn phân loại HOTEL hoặc ROOM.

**Nguồn tạo/thay cấu trúc:** `V20261104190500000__create_amenities.sql`, `V20261110120000000__create_hotel_and_room_type_amenities.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | `gen_random_uuid()` | PK; UK ghép | Định danh bản ghi. |
| `code` | `character varying(50)` | Không | — | UK | Mã tiện ích hoặc voucher; quy tắc định dạng theo bảng. |
| `name` | `character varying(100)` | Không | — | — | Tên hiển thị của đối tượng. |
| `category` | `amenity_category__t` | Không | `'ROOM'::amenity_category__t` | UK ghép | Phân loại tiện ích hoặc khiếu nại theo bảng. |

**Ràng buộc thật trong schema:**

- `amenities_pkey`: `PRIMARY KEY (id)`.
- `uq_amenities_code`: `UNIQUE (code)`.
- `uq_amenities_id_category`: `UNIQUE (id, category)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `amenities_pkey` | `CREATE UNIQUE INDEX amenities_pkey ON public.amenities USING btree (id)` |
| `uq_amenities_code` | `CREATE UNIQUE INDEX uq_amenities_code ON public.amenities USING btree (code)` |
| `uq_amenities_id_category` | `CREATE UNIQUE INDEX uq_amenities_id_category ON public.amenities USING btree (id, category)` |

### hotel_amenities

Liên kết tiện ích chuẩn nhóm HOTEL với khách sạn.

**Nguồn tạo/thay cấu trúc:** `V20261110120000000__create_hotel_and_room_type_amenities.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `hotel_id` | `uuid` | Không | — | FK → hotels; PK ghép | Khách sạn sở hữu/phạm vi dữ liệu; xem FK ghép để biết mức ràng buộc. |
| `amenity_id` | `uuid` | Không | — | FK → amenities (ghép); PK ghép | Tiện ích chuẩn được gắn. |
| `amenity_category` | `amenity_category__t` | Không | `'HOTEL'::amenity_category__t` | FK → amenities (ghép) | Nhóm HOTEL/ROOM để bảo đảm gắn đúng phạm vi bằng CHECK/FK ghép. |

**Ràng buộc thật trong schema:**

- `ck_hotel_amenities_category`: `CHECK (amenity_category = 'HOTEL'::amenity_category__t)`.
- `fk_hotel_amenities_amenity`: `FOREIGN KEY (amenity_id, amenity_category) REFERENCES amenities(id, category)`.
- `fk_hotel_amenities_hotel`: `FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE`.
- `pk_hotel_amenities`: `PRIMARY KEY (hotel_id, amenity_id)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `idx_hotel_amenities_amenity_id` | `CREATE INDEX idx_hotel_amenities_amenity_id ON public.hotel_amenities USING btree (amenity_id)` |
| `pk_hotel_amenities` | `CREATE UNIQUE INDEX pk_hotel_amenities ON public.hotel_amenities USING btree (hotel_id, amenity_id)` |

### room_type_amenities

Liên kết tiện ích chuẩn nhóm ROOM với loại phòng.

**Nguồn tạo/thay cấu trúc:** `V20261110120000000__create_hotel_and_room_type_amenities.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `room_type_id` | `uuid` | Không | — | FK → room_types; PK ghép | Loại phòng liên quan. |
| `amenity_id` | `uuid` | Không | — | FK → amenities (ghép); PK ghép | Tiện ích chuẩn được gắn. |
| `amenity_category` | `amenity_category__t` | Không | `'ROOM'::amenity_category__t` | FK → amenities (ghép) | Nhóm HOTEL/ROOM để bảo đảm gắn đúng phạm vi bằng CHECK/FK ghép. |

**Ràng buộc thật trong schema:**

- `ck_room_type_amenities_category`: `CHECK (amenity_category = 'ROOM'::amenity_category__t)`.
- `fk_room_type_amenities_amenity`: `FOREIGN KEY (amenity_id, amenity_category) REFERENCES amenities(id, category)`.
- `fk_room_type_amenities_room_type`: `FOREIGN KEY (room_type_id) REFERENCES room_types(id) ON DELETE CASCADE`.
- `pk_room_type_amenities`: `PRIMARY KEY (room_type_id, amenity_id)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `idx_room_type_amenities_amenity_id` | `CREATE INDEX idx_room_type_amenities_amenity_id ON public.room_type_amenities USING btree (amenity_id)` |
| `pk_room_type_amenities` | `CREATE UNIQUE INDEX pk_room_type_amenities ON public.room_type_amenities USING btree (room_type_id, amenity_id)` |

### room_amenities

Liên kết tiện ích chuẩn nhóm ROOM với phòng vật lý.

**Nguồn tạo/thay cấu trúc:** `V20261111110000000__add_scoped_custom_and_room_amenities.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `room_id` | `uuid` | Không | — | PK ghép; FK → rooms | Phòng vật lý; tùy bảng có thể NULL để biểu diễn phạm vi khách sạn. |
| `amenity_id` | `uuid` | Không | — | FK → amenities (ghép); PK ghép | Tiện ích chuẩn được gắn. |
| `amenity_category` | `amenity_category__t` | Không | `'ROOM'::amenity_category__t` | FK → amenities (ghép) | Nhóm HOTEL/ROOM để bảo đảm gắn đúng phạm vi bằng CHECK/FK ghép. |

**Ràng buộc thật trong schema:**

- `ck_room_amenities_category`: `CHECK (amenity_category = 'ROOM'::amenity_category__t)`.
- `fk_room_amenities_catalog`: `FOREIGN KEY (amenity_id, amenity_category) REFERENCES amenities(id, category)`.
- `pk_room_amenities`: `PRIMARY KEY (room_id, amenity_id)`.
- `room_amenities_room_id_fkey`: `FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `idx_room_amenities_amenity` | `CREATE INDEX idx_room_amenities_amenity ON public.room_amenities USING btree (amenity_id)` |
| `pk_room_amenities` | `CREATE UNIQUE INDEX pk_room_amenities ON public.room_amenities USING btree (room_id, amenity_id)` |

### custom_amenities

Tiện ích tự khai báo theo khách sạn hoặc phòng vật lý; attached điều khiển gắn/gỡ.

**Nguồn tạo/thay cấu trúc:** `V20261111110000000__add_scoped_custom_and_room_amenities.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | — | PK | Định danh bản ghi. |
| `hotel_id` | `uuid` | Không | — | FK → hotels; FK → rooms (ghép) | Khách sạn sở hữu/phạm vi dữ liệu; xem FK ghép để biết mức ràng buộc. |
| `room_id` | `uuid` | Có | — | FK → rooms (ghép) | Phòng vật lý; tùy bảng có thể NULL để biểu diễn phạm vi khách sạn. |
| `name` | `character varying(100)` | Không | — | — | Tên hiển thị của đối tượng. |
| `normalized_name` | `character varying(255)` | Không | — | — | Tên tiện ích đã chuẩn hóa để chống trùng trong cùng phạm vi. |
| `description` | `character varying(2000)` | Có | — | — | Mô tả bổ sung. |
| `attached` | `boolean` | Không | `true` | — | Cờ tiện ích tự khai báo đang được gắn vào đối tượng. |
| `created_at` | `timestamp with time zone` | Không | — | — | Thời điểm tạo bản ghi. |
| `updated_at` | `timestamp with time zone` | Không | — | — | Thời điểm cập nhật; DEFAULT now() không tự chạy lại khi UPDATE. |
| `version` | `bigint` | Không | `0` | — | Phiên bản để kiểm soát cập nhật cạnh tranh; không đồng nhất phiên bản token. |

**Ràng buộc thật trong schema:**

- `ck_custom_amenities_name`: `CHECK (btrim(name::text) <> ''::text AND btrim(normalized_name::text) <> ''::text)`.
- `ck_custom_amenities_version`: `CHECK (version >= 0)`.
- `custom_amenities_hotel_id_fkey`: `FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE`.
- `custom_amenities_pkey`: `PRIMARY KEY (id)`.
- `fk_custom_amenities_room_hotel`: `FOREIGN KEY (room_id, hotel_id) REFERENCES rooms(id, hotel_id) ON DELETE CASCADE`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `custom_amenities_pkey` | `CREATE UNIQUE INDEX custom_amenities_pkey ON public.custom_amenities USING btree (id)` |
| `idx_custom_amenities_scope` | `CREATE INDEX idx_custom_amenities_scope ON public.custom_amenities USING btree (hotel_id, room_id)` |
| `uq_custom_amenities_hotel_name` | `CREATE UNIQUE INDEX uq_custom_amenities_hotel_name ON public.custom_amenities USING btree (hotel_id, normalized_name) WHERE (room_id IS NULL)` |
| `uq_custom_amenities_room_name` | `CREATE UNIQUE INDEX uq_custom_amenities_room_name ON public.custom_amenities USING btree (room_id, normalized_name) WHERE (room_id IS NOT NULL)` |

**Đọc theo ứng dụng:** `room_id IS NULL` là tiện ích tự khai báo của hotel; có room_id là phạm vi phòng. Partial UNIQUE theo tên chuẩn hóa phân biệt hai phạm vi.

### hotel_status_history

Lịch sử chuyển trạng thái mở bán và người thực hiện.

**Nguồn tạo/thay cấu trúc:** `V20261110120200000__create_hotel_status_history_and_contacts.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | `gen_random_uuid()` | PK | Định danh bản ghi. |
| `hotel_id` | `uuid` | Không | — | FK → hotels | Khách sạn sở hữu/phạm vi dữ liệu; xem FK ghép để biết mức ràng buộc. |
| `from_status` | `hotel_status__t` | Không | — | — | Trạng thái trước hành động. |
| `to_status` | `hotel_status__t` | Không | — | — | Trạng thái sau hành động. |
| `reason` | `character varying(500)` | Có | — | — | Lý do thao tác/trạng thái; không tự phát sinh giao dịch tiền. |
| `changed_by_user_id` | `uuid` | Không | — | FK → users | Tài khoản thực hiện chuyển trạng thái/quyền. |
| `changed_at` | `timestamp with time zone` | Không | — | — | Thời điểm thay đổi trạng thái/quyền. |

**Ràng buộc thật trong schema:**

- `ck_hotel_status_history_changed`: `CHECK (from_status <> to_status)`.
- `fk_hotel_status_history_actor`: `FOREIGN KEY (changed_by_user_id) REFERENCES users(id)`.
- `fk_hotel_status_history_hotel`: `FOREIGN KEY (hotel_id) REFERENCES hotels(id)`.
- `hotel_status_history_pkey`: `PRIMARY KEY (id)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `hotel_status_history_pkey` | `CREATE UNIQUE INDEX hotel_status_history_pkey ON public.hotel_status_history USING btree (id)` |
| `idx_hotel_status_history_hotel_time` | `CREATE INDEX idx_hotel_status_history_hotel_time ON public.hotel_status_history USING btree (hotel_id, changed_at)` |

## 5. Hồ sơ duyệt khách sạn

### hotel_review_requests

Hồ sơ duyệt mở bán gồm snapshot JSONB bất biến, quyết định và version.

**Nguồn tạo/thay cấu trúc:** `V20261111150000000__create_hotel_review_requests.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | — | PK | Định danh bản ghi. |
| `hotel_id` | `uuid` | Không | — | FK → hotels | Khách sạn sở hữu/phạm vi dữ liệu; xem FK ghép để biết mức ràng buộc. |
| `snapshot` | `jsonb` | Không | — | — | JSONB chụp hồ sơ khách sạn tại thời điểm gửi duyệt. |
| `status` | `character varying(16)` | Không | `'PENDING'::character varying` | — | PENDING, APPROVED hoặc REJECTED, được kiểm soát bằng CHECK dạng chuỗi. |
| `submitted_by` | `uuid` | Không | — | FK → users | Owner gửi hồ sơ. |
| `submitted_at` | `timestamp with time zone` | Không | — | — | Thời điểm gửi hồ sơ. |
| `reviewed_by` | `uuid` | Có | — | FK → users | Admin quyết định hồ sơ. |
| `reviewed_at` | `timestamp with time zone` | Có | — | — | Thời điểm quyết định hồ sơ. |
| `reason` | `text` | Có | — | — | Lý do thao tác/trạng thái; không tự phát sinh giao dịch tiền. |
| `version` | `bigint` | Không | `0` | — | Phiên bản để kiểm soát cập nhật cạnh tranh; không đồng nhất phiên bản token. |

**Ràng buộc thật trong schema:**

- `ck_hotel_review_decision`: `CHECK (status::text = 'PENDING'::text AND reviewed_by IS NULL AND reviewed_at IS NULL AND reason IS NULL OR status::text = 'APPROVED'::text AND reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL AND reason IS NULL OR status::text = 'REJECTED'::text AND reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL AND reason IS NOT NULL AND length(btrim(reason)) > 0)`.
- `ck_hotel_review_status`: `CHECK (status::text = ANY (ARRAY['PENDING'::character varying, 'APPROVED'::character varying, 'REJECTED'::character varying]::text[]))`.
- `ck_hotel_review_version`: `CHECK (version >= 0)`.
- `hotel_review_requests_hotel_id_fkey`: `FOREIGN KEY (hotel_id) REFERENCES hotels(id)`.
- `hotel_review_requests_pkey`: `PRIMARY KEY (id)`.
- `hotel_review_requests_reviewed_by_fkey`: `FOREIGN KEY (reviewed_by) REFERENCES users(id)`.
- `hotel_review_requests_submitted_by_fkey`: `FOREIGN KEY (submitted_by) REFERENCES users(id)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `hotel_review_requests_pkey` | `CREATE UNIQUE INDEX hotel_review_requests_pkey ON public.hotel_review_requests USING btree (id)` |
| `idx_hotel_review_hotel_submitted` | `CREATE INDEX idx_hotel_review_hotel_submitted ON public.hotel_review_requests USING btree (hotel_id, submitted_at DESC, id DESC)` |
| `idx_hotel_review_submitted` | `CREATE INDEX idx_hotel_review_submitted ON public.hotel_review_requests USING btree (submitted_at DESC, id DESC)` |
| `uq_hotel_review_pending` | `CREATE UNIQUE INDEX uq_hotel_review_pending ON public.hotel_review_requests USING btree (hotel_id) WHERE ((status)::text = 'PENDING'::text)` |

**Đọc theo ứng dụng:** Trigger giữ nguyên snapshot/người/thời điểm gửi và kiểm soát quyết định. Ảnh được tham chiếu qua `hotel_review_request_images`; media đang gắn hồ sơ được trigger bảo vệ.

### hotel_review_request_images

Các media được hồ sơ duyệt tham chiếu, phục vụ bảo toàn bằng chứng ảnh.

**Nguồn tạo/thay cấu trúc:** `V20261111150000000__create_hotel_review_requests.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `request_id` | `uuid` | Không | — | PK ghép; FK → hotel_review_requests | Hồ sơ duyệt liên quan. |
| `media_id` | `uuid` | Không | — | FK → media_objects; PK ghép | Media được snapshot hồ sơ duyệt tham chiếu. |

**Ràng buộc thật trong schema:**

- `hotel_review_request_images_media_id_fkey`: `FOREIGN KEY (media_id) REFERENCES media_objects(id)`.
- `hotel_review_request_images_pkey`: `PRIMARY KEY (request_id, media_id)`.
- `hotel_review_request_images_request_id_fkey`: `FOREIGN KEY (request_id) REFERENCES hotel_review_requests(id)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `hotel_review_request_images_pkey` | `CREATE UNIQUE INDEX hotel_review_request_images_pkey ON public.hotel_review_request_images USING btree (request_id, media_id)` |
| `idx_hotel_review_image_media` | `CREATE INDEX idx_hotel_review_image_media ON public.hotel_review_request_images USING btree (media_id)` |

## 6. Inventory và vận hành lưu trú

### room_inventory

Bảng tổng tồn theo ngày còn trong migration; luồng khả dụng hiện tại tính từ phòng vật lý, lịch chặn và reservations, không lấy bảng này làm nguồn duy nhất.

**Nguồn tạo/thay cấu trúc:** `V20261104190000000__hotel_inventory_pricing_finance_schema.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `room_type_id` | `uuid` | Không | — | PK ghép; FK → room_types | Loại phòng liên quan. |
| `inventory_date` | `date` | Không | — | PK ghép | Ngày của bản tổng tồn cũ. |
| `total_inventory` | `smallint` | Không | `0` | — | Tổng tồn cấu hình trong bảng cũ; không thay thế năng lực phòng vật lý hiện tại. |
| `reserved_inventory` | `smallint` | Không | `0` | — | Tổng tồn giữ trong bảng cũ; không suy diễn đây là nguồn khả dụng hiện tại. |
| `created_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm tạo bản ghi. |
| `updated_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm cập nhật; DEFAULT now() không tự chạy lại khi UPDATE. |

**Ràng buộc thật trong schema:**

- `ck_room_inventory_positive`: `CHECK (total_inventory >= 0 AND reserved_inventory >= 0)`.
- `room_inventory_pkey`: `PRIMARY KEY (room_type_id, inventory_date)`.
- `room_inventory_room_type_id_fkey`: `FOREIGN KEY (room_type_id) REFERENCES room_types(id) ON DELETE CASCADE`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `room_inventory_pkey` | `CREATE UNIQUE INDEX room_inventory_pkey ON public.room_inventory USING btree (room_type_id, inventory_date)` |

**Đọc theo ứng dụng:** Không có entity/repository đọc bảng này trong luồng Inventory hiện tại. Không suy diễn rằng ngày thiếu dòng là hết phòng hoặc rằng reserved_inventory bằng tổng reservations hiện hành.

### room_blocks

Khoảng ngừng phục vụ của một phòng vật lý; start_date và end_date đều bao gồm đêm tương ứng.

**Nguồn tạo/thay cấu trúc:** `V20261104190000000__hotel_inventory_pricing_finance_schema.sql`, `V20261110104000000__harden_room_blocks.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | `gen_random_uuid()` | PK | Định danh bản ghi. |
| `hotel_id` | `uuid` | Không | — | FK → hotels | Khách sạn sở hữu/phạm vi dữ liệu; xem FK ghép để biết mức ràng buộc. |
| `room_type_id` | `uuid` | Không | — | FK → room_types | Loại phòng liên quan. |
| `room_id` | `uuid` | Có | — | FK → rooms | Phòng vật lý; tùy bảng có thể NULL để biểu diễn phạm vi khách sạn. |
| `start_date` | `date` | Không | — | — | Ngày bắt đầu khoảng sử dụng/chặn. |
| `end_date` | `date` | Không | — | — | Ngày kết thúc khoảng; room_blocks bao gồm ngày cuối, room_assignments loại trừ ngày cuối. |
| `reason` | `character varying(255)` | Có | — | — | Lý do thao tác/trạng thái; không tự phát sinh giao dịch tiền. |
| `status` | `room_block_status__t` | Không | `'ACTIVE'::room_block_status__t` | — | ACTIVE hoặc RELEASED. |
| `created_by_user_id` | `uuid` | Không | — | FK → users | Tài khoản tạo bản ghi. |
| `released_by_user_id` | `uuid` | Có | — | FK → users | Tài khoản giải phóng phòng/lịch chặn. |
| `created_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm tạo bản ghi. |
| `released_at` | `timestamp with time zone` | Có | — | — | Thời điểm giải phóng. |
| `updated_by_user_id` | `uuid` | Có | — | FK → users | Người cập nhật bản ghi gần nhất. |
| `updated_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm cập nhật; DEFAULT now() không tự chạy lại khi UPDATE. |
| `release_reason` | `character varying(255)` | Có | — | — | Lý do giải phóng. |

**Ràng buộc thật trong schema:**

- `ck_room_blocks_dates`: `CHECK (end_date >= start_date)`.
- `ck_room_blocks_released_at`: `CHECK (status <> 'RELEASED'::room_block_status__t OR released_at IS NOT NULL)`.
- `room_blocks_created_by_user_id_fkey`: `FOREIGN KEY (created_by_user_id) REFERENCES users(id)`.
- `room_blocks_hotel_id_fkey`: `FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE`.
- `room_blocks_pkey`: `PRIMARY KEY (id)`.
- `room_blocks_released_by_user_id_fkey`: `FOREIGN KEY (released_by_user_id) REFERENCES users(id)`.
- `room_blocks_room_id_fkey`: `FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE SET NULL`.
- `room_blocks_room_type_id_fkey`: `FOREIGN KEY (room_type_id) REFERENCES room_types(id) ON DELETE CASCADE`.
- `room_blocks_updated_by_user_id_fkey`: `FOREIGN KEY (updated_by_user_id) REFERENCES users(id)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `idx_room_blocks_hotel_dates` | `CREATE INDEX idx_room_blocks_hotel_dates ON public.room_blocks USING btree (hotel_id, start_date, end_date)` |
| `idx_room_blocks_room_status_dates` | `CREATE INDEX idx_room_blocks_room_status_dates ON public.room_blocks USING btree (room_id, status, start_date, end_date)` |
| `idx_room_blocks_room_type_dates` | `CREATE INDEX idx_room_blocks_room_type_dates ON public.room_blocks USING btree (room_type_id, start_date, end_date)` |
| `room_blocks_pkey` | `CREATE UNIQUE INDEX room_blocks_pkey ON public.room_blocks USING btree (id)` |

### inventory_reservations

Số lượng giữ/xác nhận/giải phóng theo booking item và từng đêm; booking_id và booking_item_id là liên kết logic chưa có FK.

**Nguồn tạo/thay cấu trúc:** `V20261104190000000__hotel_inventory_pricing_finance_schema.sql`, `V20261110102500000__harden_inventory_reservations.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | `gen_random_uuid()` | PK | Định danh bản ghi. |
| `booking_item_id` | `uuid` | Có | — | — | Hạng mục đặt phòng; trong Inventory chưa có FK tới booking_items. |
| `room_type_id` | `uuid` | Không | — | FK → room_types | Loại phòng liên quan. |
| `stay_date` | `date` | Không | — | — | Đêm lưu trú; kỳ ở loại trừ ngày check_out. |
| `quantity` | `smallint` | Không | `1` | — | Số phòng của hạng mục/lượng giữ trong một đêm. |
| `status` | `inventory_reservation_status__t` | Không | `'HELD'::inventory_reservation_status__t` | — | HELD, CONFIRMED hoặc RELEASED. |
| `expires_at` | `timestamp with time zone` | Có | — | — | Thời điểm hết hiệu lực; phải so với Clock của backend. |
| `created_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm tạo bản ghi. |
| `released_at` | `timestamp with time zone` | Có | — | — | Thời điểm giải phóng. |
| `booking_id` | `uuid` | Có | — | — | Đơn đặt phòng; cột có tên này chưa chắc có FK, xem cột Khóa và mục liên kết logic. |
| `confirmed_at` | `timestamp with time zone` | Có | — | — | Thời điểm giữ phòng chuyển sang xác nhận. |
| `release_reason` | `character varying(50)` | Có | — | — | Lý do giải phóng. |

**Ràng buộc thật trong schema:**

- `ck_inv_res_held_expires_at`: `CHECK (status <> 'HELD'::inventory_reservation_status__t OR expires_at IS NOT NULL)`.
- `ck_inv_res_quantity`: `CHECK (quantity > 0)`.
- `ck_inv_res_released_at`: `CHECK (status <> 'RELEASED'::inventory_reservation_status__t OR released_at IS NOT NULL)`.
- `inventory_reservations_pkey`: `PRIMARY KEY (id)`.
- `inventory_reservations_room_type_id_fkey`: `FOREIGN KEY (room_type_id) REFERENCES room_types(id) ON DELETE CASCADE`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `idx_inv_res_booking_id` | `CREATE INDEX idx_inv_res_booking_id ON public.inventory_reservations USING btree (booking_id)` |
| `idx_inv_res_room_type_date` | `CREATE INDEX idx_inv_res_room_type_date ON public.inventory_reservations USING btree (room_type_id, stay_date, status)` |
| `idx_inv_res_status_expires_at` | `CREATE INDEX idx_inv_res_status_expires_at ON public.inventory_reservations USING btree (status, expires_at)` |
| `inventory_reservations_pkey` | `CREATE UNIQUE INDEX inventory_reservations_pkey ON public.inventory_reservations USING btree (id)` |
| `uq_inv_res_booking_item_stay_date` | `CREATE UNIQUE INDEX uq_inv_res_booking_item_stay_date ON public.inventory_reservations USING btree (booking_item_id, stay_date) WHERE (booking_item_id IS NOT NULL)` |

**Đọc theo ứng dụng:** Migration hardening đã bổ sung `booking_id`, `confirmed_at`, `release_reason`. Hai cột booking vẫn không có FK tới Booking. Kiểm soát liên tục và tranh chấp do ứng dụng thực hiện.

### room_assignments

Gán phòng vật lý cho booking item và lưu vết nhận/trả/giải phóng; booking_id và booking_item_id chưa có FK.

**Nguồn tạo/thay cấu trúc:** `V20261110110000000__create_room_assignments.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | `gen_random_uuid()` | PK | Định danh bản ghi. |
| `hotel_id` | `uuid` | Không | — | FK → hotels | Khách sạn sở hữu/phạm vi dữ liệu; xem FK ghép để biết mức ràng buộc. |
| `booking_id` | `uuid` | Không | — | — | Đơn đặt phòng; cột có tên này chưa chắc có FK, xem cột Khóa và mục liên kết logic. |
| `booking_item_id` | `uuid` | Không | — | — | Hạng mục đặt phòng; trong Inventory chưa có FK tới booking_items. |
| `room_type_id` | `uuid` | Không | — | FK → room_types | Loại phòng liên quan. |
| `room_id` | `uuid` | Không | — | FK → rooms | Phòng vật lý; tùy bảng có thể NULL để biểu diễn phạm vi khách sạn. |
| `room_number_snapshot` | `character varying(50)` | Không | — | — | Số phòng được chụp tại lúc gán, giữ lịch sử khi danh mục thay đổi. |
| `start_date` | `date` | Không | — | — | Ngày bắt đầu khoảng sử dụng/chặn. |
| `end_date` | `date` | Không | — | — | Ngày kết thúc khoảng; room_blocks bao gồm ngày cuối, room_assignments loại trừ ngày cuối. |
| `status` | `room_assignment_status__t` | Không | `'ASSIGNED'::room_assignment_status__t` | — | ASSIGNED, CHECKED_IN, CHECKED_OUT hoặc RELEASED. |
| `assigned_by_user_id` | `uuid` | Có | — | FK → users | Người gán phòng vật lý. |
| `assigned_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm gán vai trò/phân công. |
| `checked_in_by_user_id` | `uuid` | Có | — | FK → users | Người thực hiện nhận phòng. |
| `checked_in_at` | `timestamp with time zone` | Có | — | — | Thời điểm nhận phòng thực tế. |
| `checked_out_by_user_id` | `uuid` | Có | — | FK → users | Người thực hiện trả phòng. |
| `checked_out_at` | `timestamp with time zone` | Có | — | — | Thời điểm trả phòng thực tế. |
| `released_by_user_id` | `uuid` | Có | — | FK → users | Tài khoản giải phóng phòng/lịch chặn. |
| `released_at` | `timestamp with time zone` | Có | — | — | Thời điểm giải phóng. |
| `release_reason` | `character varying(255)` | Có | — | — | Lý do giải phóng. |

**Ràng buộc thật trong schema:**

- `ck_room_assignments_dates`: `CHECK (end_date > start_date)`.
- `room_assignments_assigned_by_user_id_fkey`: `FOREIGN KEY (assigned_by_user_id) REFERENCES users(id) ON DELETE SET NULL`.
- `room_assignments_checked_in_by_user_id_fkey`: `FOREIGN KEY (checked_in_by_user_id) REFERENCES users(id) ON DELETE SET NULL`.
- `room_assignments_checked_out_by_user_id_fkey`: `FOREIGN KEY (checked_out_by_user_id) REFERENCES users(id) ON DELETE SET NULL`.
- `room_assignments_hotel_id_fkey`: `FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE`.
- `room_assignments_pkey`: `PRIMARY KEY (id)`.
- `room_assignments_released_by_user_id_fkey`: `FOREIGN KEY (released_by_user_id) REFERENCES users(id) ON DELETE SET NULL`.
- `room_assignments_room_id_fkey`: `FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE RESTRICT`.
- `room_assignments_room_type_id_fkey`: `FOREIGN KEY (room_type_id) REFERENCES room_types(id) ON DELETE CASCADE`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `idx_room_assignments_booking_id` | `CREATE INDEX idx_room_assignments_booking_id ON public.room_assignments USING btree (booking_id, status)` |
| `idx_room_assignments_hotel_dates` | `CREATE INDEX idx_room_assignments_hotel_dates ON public.room_assignments USING btree (hotel_id, start_date, end_date) WHERE (status = ANY (ARRAY['ASSIGNED'::room_assignment_status__t, 'CHECKED_IN'::room_assignment_status__t]))` |
| `idx_room_assignments_room_dates` | `CREATE INDEX idx_room_assignments_room_dates ON public.room_assignments USING btree (room_id, start_date, end_date) WHERE (status = ANY (ARRAY['ASSIGNED'::room_assignment_status__t, 'CHECKED_IN'::room_assignment_status__t]))` |
| `room_assignments_pkey` | `CREATE UNIQUE INDEX room_assignments_pkey ON public.room_assignments USING btree (id)` |

**Đọc theo ứng dụng:** FK phòng và loại phòng là các FK riêng; chưa có FK ghép buộc tất cả booking/item/room/hotel khớp nhau. Schema có index tra trùng nhưng không có exclusion constraint chống chồng lịch gán.

### booking_stay_operations

Thông tin vận hành đến muộn, nhận/trả phòng và NO_SHOW; booking_id là PK nhưng chưa có FK tới bookings.

**Nguồn tạo/thay cấu trúc:** `V20261110110000000__create_room_assignments.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `booking_id` | `uuid` | Không | — | PK | Đơn đặt phòng; cột có tên này chưa chắc có FK, xem cột Khóa và mục liên kết logic. |
| `hotel_id` | `uuid` | Không | — | FK → hotels | Khách sạn sở hữu/phạm vi dữ liệu; xem FK ghép để biết mức ràng buộc. |
| `stay_status` | `booking_stay_status__t` | Không | `'CONFIRMED'::booking_stay_status__t` | — | Trạng thái vận hành lưu trú, đồng bộ với trạng thái booking qua ứng dụng. |
| `late_arrival_expected_at` | `timestamp with time zone` | Có | — | — | Thời điểm khách hẹn đến muộn; không đổi ngày trả phòng. |
| `late_arrival_note` | `character varying(500)` | Có | — | — | Ghi chú đến muộn. |
| `late_arrival_recorded_by` | `uuid` | Có | — | FK → users | Nhân viên ghi nhận đến muộn. |
| `late_arrival_recorded_at` | `timestamp with time zone` | Có | — | — | Thời điểm ghi nhận đến muộn. |
| `checked_in_by` | `uuid` | Có | — | FK → users | Người thực hiện nhận phòng. |
| `checked_in_at` | `timestamp with time zone` | Có | — | — | Thời điểm nhận phòng thực tế. |
| `checked_out_by` | `uuid` | Có | — | FK → users | Người thực hiện trả phòng. |
| `checked_out_at` | `timestamp with time zone` | Có | — | — | Thời điểm trả phòng thực tế. |
| `no_show_reason` | `character varying(500)` | Có | — | — | Lý do đánh dấu khách không đến. |
| `no_show_marked_by` | `uuid` | Có | — | FK → users | Người đánh dấu NO_SHOW. |
| `no_show_marked_at` | `timestamp with time zone` | Có | — | — | Thời điểm đánh dấu NO_SHOW. |
| `updated_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm cập nhật; DEFAULT now() không tự chạy lại khi UPDATE. |

**Ràng buộc thật trong schema:**

- `booking_stay_operations_checked_in_by_fkey`: `FOREIGN KEY (checked_in_by) REFERENCES users(id) ON DELETE SET NULL`.
- `booking_stay_operations_checked_out_by_fkey`: `FOREIGN KEY (checked_out_by) REFERENCES users(id) ON DELETE SET NULL`.
- `booking_stay_operations_hotel_id_fkey`: `FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE`.
- `booking_stay_operations_late_arrival_recorded_by_fkey`: `FOREIGN KEY (late_arrival_recorded_by) REFERENCES users(id) ON DELETE SET NULL`.
- `booking_stay_operations_no_show_marked_by_fkey`: `FOREIGN KEY (no_show_marked_by) REFERENCES users(id) ON DELETE SET NULL`.
- `booking_stay_operations_pkey`: `PRIMARY KEY (booking_id)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `booking_stay_operations_pkey` | `CREATE UNIQUE INDEX booking_stay_operations_pkey ON public.booking_stay_operations USING btree (booking_id)` |

**Đọc theo ứng dụng:** `booking_id` là PK logic, không được đánh dấu FK trong ERD. Đồng bộ trạng thái sang `bookings` qua `BookingCheckoutDirectory`.

## 7. Pricing và voucher

### room_rates

Giá riêng theo loại phòng/ngày; ưu tiên hơn base_price, cùng dấu người cập nhật.

**Nguồn tạo/thay cấu trúc:** `V20261104190000000__hotel_inventory_pricing_finance_schema.sql`, `V20261110105000000__add_rate_audit_to_room_rates.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `room_type_id` | `uuid` | Không | — | PK ghép; FK → room_types | Loại phòng liên quan. |
| `rate_date` | `date` | Không | — | PK ghép | Ngày áp dụng giá riêng cho một đêm. |
| `amount` | `bigint` | Không | — | — | Số tiền VND; ý nghĩa và giới hạn theo bảng. |
| `currency` | `character varying(3)` | Không | `'VND'::character varying` | — | Đơn vị tiền; các luồng thu/hoàn hiện tại dùng VND. |
| `created_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm tạo bản ghi. |
| `updated_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm cập nhật; DEFAULT now() không tự chạy lại khi UPDATE. |
| `updated_by_user_id` | `uuid` | Có | — | FK → users | Người cập nhật bản ghi gần nhất. |

**Ràng buộc thật trong schema:**

- `ck_room_rates_amount`: `CHECK (amount > 0)`.
- `room_rates_pkey`: `PRIMARY KEY (room_type_id, rate_date)`.
- `room_rates_room_type_id_fkey`: `FOREIGN KEY (room_type_id) REFERENCES room_types(id) ON DELETE CASCADE`.
- `room_rates_updated_by_user_id_fkey`: `FOREIGN KEY (updated_by_user_id) REFERENCES users(id) ON DELETE SET NULL`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `idx_room_rates_date` | `CREATE INDEX idx_room_rates_date ON public.room_rates USING btree (rate_date)` |
| `room_rates_pkey` | `CREATE UNIQUE INDEX room_rates_pkey ON public.room_rates USING btree (room_type_id, rate_date)` |

**Đọc theo ứng dụng:** CHECK sau migration hardening là `amount > 0`. Giá riêng vắng mặt dùng `room_types.base_price`; quy tắc này ở ứng dụng, không ở DEFAULT của bảng.

### hotel_vouchers

Mã giảm theo khách sạn do Owner hiện tại quản lý; điều khoản cố định, chỉ bật/tắt có version.

**Nguồn tạo/thay cấu trúc:** `V20261127160000000__hotel_vouchers.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | — | PK | Định danh bản ghi. |
| `hotel_id` | `uuid` | Không | — | FK → hotels; UK ghép | Khách sạn sở hữu/phạm vi dữ liệu; xem FK ghép để biết mức ràng buộc. |
| `code` | `character varying(30)` | Không | — | UK ghép | Mã tiện ích hoặc voucher; quy tắc định dạng theo bảng. |
| `name` | `character varying(100)` | Không | — | — | Tên hiển thị của đối tượng. |
| `discount_type` | `character varying(10)` | Không | — | — | PERCENT hoặc FIXED. |
| `discount_value` | `bigint` | Không | — | — | Tỷ lệ phần trăm nguyên hoặc số tiền VND cố định tùy discount_type. |
| `max_discount_amount` | `bigint` | Có | — | — | Trần giảm cho PERCENT; FIXED không sử dụng. |
| `min_order_amount` | `bigint` | Không | — | — | Tổng tiền phòng tối thiểu trước giảm để áp mã. |
| `starts_at` | `timestamp with time zone` | Không | — | — | Mốc bắt đầu hiệu lực, bao gồm mốc này. |
| `ends_at` | `timestamp with time zone` | Không | — | — | Mốc kết thúc hiệu lực, loại trừ mốc này. |
| `usage_limit` | `integer` | Không | — | — | Giới hạn tổng lượt USED và RESERVED còn hạn của voucher. |
| `enabled` | `boolean` | Không | — | — | Cờ bật/tắt chương trình voucher. |
| `created_by` | `uuid` | Không | — | FK → users | Owner tạo voucher. |
| `created_at` | `timestamp with time zone` | Không | — | — | Thời điểm tạo bản ghi. |
| `version` | `bigint` | Không | `0` | — | Phiên bản để kiểm soát cập nhật cạnh tranh; không đồng nhất phiên bản token. |

**Ràng buộc thật trong schema:**

- `hotel_vouchers_check`: `CHECK (ends_at > starts_at)`.
- `hotel_vouchers_check1`: `CHECK (discount_type::text = 'PERCENT'::text AND discount_value <= 99 OR discount_type::text = 'FIXED'::text AND max_discount_amount IS NULL)`.
- `hotel_vouchers_code_check`: `CHECK (code::text ~ '^[A-Z0-9][A-Z0-9_-]{2,29}$'::text)`.
- `hotel_vouchers_created_by_fkey`: `FOREIGN KEY (created_by) REFERENCES users(id)`.
- `hotel_vouchers_discount_type_check`: `CHECK (discount_type::text = ANY (ARRAY['PERCENT'::character varying, 'FIXED'::character varying]::text[]))`.
- `hotel_vouchers_discount_value_check`: `CHECK (discount_value >= 1 AND discount_value <= '1000000000000'::bigint)`.
- `hotel_vouchers_hotel_id_fkey`: `FOREIGN KEY (hotel_id) REFERENCES hotels(id)`.
- `hotel_vouchers_max_discount_amount_check`: `CHECK (max_discount_amount >= 1 AND max_discount_amount <= '1000000000000'::bigint)`.
- `hotel_vouchers_min_order_amount_check`: `CHECK (min_order_amount >= 0 AND min_order_amount <= '1000000000000'::bigint)`.
- `hotel_vouchers_name_check`: `CHECK (length(btrim(name::text)) > 0)`.
- `hotel_vouchers_pkey`: `PRIMARY KEY (id)`.
- `hotel_vouchers_usage_limit_check`: `CHECK (usage_limit >= 1 AND usage_limit <= 1000000)`.
- `uq_hotel_voucher_code`: `UNIQUE (hotel_id, code)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `hotel_vouchers_pkey` | `CREATE UNIQUE INDEX hotel_vouchers_pkey ON public.hotel_vouchers USING btree (id)` |
| `idx_voucher_hotel_created` | `CREATE INDEX idx_voucher_hotel_created ON public.hotel_vouchers USING btree (hotel_id, created_at DESC, id DESC)` |
| `uq_hotel_voucher_code` | `CREATE UNIQUE INDEX uq_hotel_voucher_code ON public.hotel_vouchers USING btree (hotel_id, code)` |

**Đọc theo ứng dụng:** Không có voucher PLATFORM hoặc cột funding_source trong schema này. Voucher theo hotel giảm tiền phòng; cấu hình chương trình cố định sau tạo ở tầng ứng dụng.

### voucher_redemptions

Snapshot mã/điều khoản/số tiền giảm và lượt RESERVED/USED/RELEASED, tối đa một dòng mỗi booking.

**Nguồn tạo/thay cấu trúc:** `V20261127160000000__hotel_vouchers.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `booking_id` | `uuid` | Không | — | FK → bookings; PK | Đơn đặt phòng; cột có tên này chưa chắc có FK, xem cột Khóa và mục liên kết logic. |
| `voucher_id` | `uuid` | Không | — | FK → hotel_vouchers | Voucher gốc; số tiền/điều khoản khi đặt được lưu riêng trong redemption. |
| `code` | `character varying(30)` | Không | — | — | Mã tiện ích hoặc voucher; quy tắc định dạng theo bảng. |
| `discount_type` | `character varying(10)` | Không | — | — | PERCENT hoặc FIXED. |
| `discount_value` | `bigint` | Không | — | — | Tỷ lệ phần trăm nguyên hoặc số tiền VND cố định tùy discount_type. |
| `max_discount_amount` | `bigint` | Có | — | — | Trần giảm cho PERCENT; FIXED không sử dụng. |
| `min_order_amount` | `bigint` | Không | — | — | Tổng tiền phòng tối thiểu trước giảm để áp mã. |
| `room_amount` | `bigint` | Không | — | — | Tổng tiền phòng trước giảm tại thời điểm giữ mã. |
| `discount_amount` | `bigint` | Không | — | — | Khoản giảm được chấp nhận; không tính lại từ chương trình hiện tại. |
| `expires_at` | `timestamp with time zone` | Không | — | — | Thời điểm hết hiệu lực; phải so với Clock của backend. |
| `created_at` | `timestamp with time zone` | Không | — | — | Thời điểm tạo bản ghi. |
| `status` | `character varying(10)` | Không | — | — | RESERVED, USED hoặc RELEASED; chỉ chuyển từ RESERVED sang một trạng thái kết thúc. |

**Ràng buộc thật trong schema:**

- `voucher_redemptions_booking_id_fkey`: `FOREIGN KEY (booking_id) REFERENCES bookings(id)`.
- `voucher_redemptions_check`: `CHECK (discount_amount > 0 AND discount_amount < room_amount)`.
- `voucher_redemptions_pkey`: `PRIMARY KEY (booking_id)`.
- `voucher_redemptions_room_amount_check`: `CHECK (room_amount > 0)`.
- `voucher_redemptions_status_check`: `CHECK (status::text = ANY (ARRAY['RESERVED'::character varying, 'USED'::character varying, 'RELEASED'::character varying]::text[]))`.
- `voucher_redemptions_voucher_id_fkey`: `FOREIGN KEY (voucher_id) REFERENCES hotel_vouchers(id)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `idx_voucher_redemptions_usage` | `CREATE INDEX idx_voucher_redemptions_usage ON public.voucher_redemptions USING btree (voucher_id, status, expires_at)` |
| `voucher_redemptions_pkey` | `CREATE UNIQUE INDEX voucher_redemptions_pkey ON public.voucher_redemptions USING btree (booking_id)` |

**Đọc theo ứng dụng:** PK booking_id bảo đảm một mã/đơn. Trigger giữ nguyên toàn bộ snapshot; chỉ cho RESERVED→USED/RELEASED. USED không trả lượt sau hủy đã thanh toán.

## 8. Booking, khiếu nại và đánh giá

### bookings

Đơn đặt theo một khách sạn/cùng kỳ ở; snapshot liên hệ, giá, thời hạn giữ, chính sách hủy và kết quả phí/hoàn.

**Nguồn tạo/thay cấu trúc:** `V20261109070000000__create_bookings_and_pricing_snapshots.sql`, `V20261123100000000__add_booking_idempotency_key.sql`, `V20261201120000000__hotel_cancellation_policies.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | `gen_random_uuid()` | PK; UK ghép | Định danh bản ghi. |
| `booking_code` | `character varying(20)` | Không | — | UK | Mã đặt phòng để tra cứu/hiển thị; không thay khóa chống tạo trùng. |
| `customer_id` | `uuid` | Không | — | FK → users | Tài khoản sở hữu đơn/giao dịch/khiếu nại/đánh giá. |
| `hotel_id` | `uuid` | Không | — | FK → hotels; UK ghép | Khách sạn sở hữu/phạm vi dữ liệu; xem FK ghép để biết mức ràng buộc. |
| `booker_name_snapshot` | `character varying(100)` | Không | — | — | Họ tên người đặt được chụp khi tạo đơn. |
| `booker_email_snapshot` | `character varying(255)` | Không | — | — | Email người đặt được chụp khi tạo đơn. |
| `booker_phone_snapshot` | `character varying(20)` | Không | — | — | Số điện thoại người đặt được chụp khi tạo đơn. |
| `guest_name_snapshot` | `character varying(100)` | Không | — | — | Họ tên người lưu trú được chụp khi tạo đơn. |
| `guest_email_snapshot` | `character varying(255)` | Không | — | — | Email người lưu trú được chụp khi tạo đơn. |
| `guest_phone_snapshot` | `character varying(20)` | Không | — | — | Số điện thoại người lưu trú được chụp khi tạo đơn. |
| `check_in` | `date` | Không | — | — | Ngày bắt đầu kỳ lưu trú. |
| `check_out` | `date` | Không | — | — | Ngày kết thúc kỳ lưu trú, không tính là một đêm bán. |
| `days` | `smallint` | Không | — | — | Số ngày hiển thị, bằng nights + 1. |
| `nights` | `smallint` | Không | — | — | Số đêm lưu trú. |
| `check_in_time_snapshot` | `time without time zone` | Không | `'14:00:00'::time without time zone` | — | Giờ nhận chuẩn chụp khi tạo đơn, dùng tính các mốc chính sách hủy. |
| `check_out_time_snapshot` | `time without time zone` | Không | `'12:00:00'::time without time zone` | — | Giờ trả chuẩn chụp khi tạo đơn. |
| `expected_check_in_time` | `time without time zone` | Không | `'14:00:00'::time without time zone` | — | Giờ khách dự kiến đến; không tự sinh phụ thu hay quyền nhận sớm. |
| `expected_check_out_time` | `time without time zone` | Không | `'12:00:00'::time without time zone` | — | Giờ khách dự kiến đi; không tự sinh phụ thu hay quyền trả muộn. |
| `adults` | `smallint` | Không | `1` | — | Số người lớn của đơn/hạng mục. |
| `children` | `smallint` | Không | `0` | — | Số trẻ em của đơn/hạng mục. |
| `status` | `booking_status__t` | Không | `'PENDING_PAYMENT'::booking_status__t` | — | PENDING_PAYMENT, CONFIRMED, CHECKED_IN, CHECKED_OUT, CANCELLED, EXPIRED hoặc NO_SHOW. |
| `currency` | `character varying(3)` | Không | `'VND'::character varying` | — | Đơn vị tiền; các luồng thu/hoàn hiện tại dùng VND. |
| `room_subtotal_amount` | `bigint` | Không | `0` | — | Tiền phòng trước giảm, tổng số phòng nhân giá từng đêm. |
| `early_check_in_surcharge_amount` | `bigint` | Không | `0` | — | Phụ thu nhận sớm cũ; báo giá/đơn mới hiện giữ 0. |
| `late_check_out_surcharge_amount` | `bigint` | Không | `0` | — | Phụ thu trả muộn cũ; báo giá/đơn mới hiện giữ 0. |
| `extra_guest_surcharge_amount` | `bigint` | Không | `0` | — | Phụ thu thêm người cũ; báo giá/đơn mới hiện giữ 0. |
| `surcharge_amount` | `bigint` | Không | `0` | — | Tổng phụ thu; luồng tính giá đơn mới hiện giữ 0. |
| `subtotal_amount` | `bigint` | Không | `0` | — | Tổng trước giảm: tiền phòng cộng phụ thu đã lưu. |
| `discount_amount` | `bigint` | Không | `0` | — | Khoản giảm được chấp nhận; không tính lại từ chương trình hiện tại. |
| `total_amount` | `bigint` | Không | `0` | — | Tổng cần thanh toán sau giảm. |
| `expires_at` | `timestamp with time zone` | Có | — | — | Thời điểm hết hiệu lực; phải so với Clock của backend. |
| `created_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm tạo bản ghi. |
| `updated_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm cập nhật; DEFAULT now() không tự chạy lại khi UPDATE. |
| `version` | `bigint` | Không | `0` | — | Phiên bản để kiểm soát cập nhật cạnh tranh; không đồng nhất phiên bản token. |
| `idempotency_key` | `character varying(100)` | Có | — | — | Khóa tùy chọn theo customer để phát hiện gửi lại cùng yêu cầu tạo đơn. |
| `cancellation_policy_snapshot` | `character varying(20)` | Không | `'FLEXIBLE'::character varying` | — | Loại chính sách hủy chụp khi tạo đơn; không đổi theo chính sách hotel mới. |
| `free_cancellation_until` | `timestamp with time zone` | Có | — | — | Mốc hết hạn hoàn 100%; tại đúng mốc chuyển sang bậc tiếp theo. |
| `partial_refund_until` | `timestamp with time zone` | Có | — | — | Mốc hết hạn hoàn một phần; tại đúng mốc không còn bậc hoàn này. |
| `partial_refund_percent` | `smallint` | Không | `0` | — | Tỷ lệ hoàn một phần; phạm vi CHECK tùy bảng, xem ràng buộc cụ thể. |
| `cancellation_fee_amount` | `bigint` | Không | `0` | — | Phần tiền thu được giữ lại khi hủy; chụp tại lúc hủy. |
| `refund_amount_snapshot` | `bigint` | Không | `0` | — | Số tiền được hoàn theo chính sách tại lúc hủy; khác trạng thái đã hoàn thực tế. |

**Ràng buộc thật trong schema:**

- `bookings_cancellation_fee_amount_check`: `CHECK (cancellation_fee_amount >= 0)`.
- `bookings_partial_refund_percent_check`: `CHECK (partial_refund_percent >= 0 AND partial_refund_percent <= 100)`.
- `bookings_pkey`: `PRIMARY KEY (id)`.
- `bookings_refund_amount_snapshot_check`: `CHECK (refund_amount_snapshot >= 0)`.
- `ck_bookings_amounts`: `CHECK (room_subtotal_amount >= 0 AND early_check_in_surcharge_amount >= 0 AND late_check_out_surcharge_amount >= 0 AND extra_guest_surcharge_amount >= 0 AND surcharge_amount >= 0 AND subtotal_amount = (room_subtotal_amount + surcharge_amount) AND discount_amount >= 0 AND discount_amount <= subtotal_amount AND total_amount = (subtotal_amount - discount_amount))`.
- `ck_bookings_dates`: `CHECK (check_out > check_in AND nights >= 1 AND days = (nights + 1))`.
- `ck_bookings_guests`: `CHECK (adults >= 1 AND children >= 0)`.
- `ck_bookings_version`: `CHECK (version >= 0)`.
- `fk_bookings_customer`: `FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE RESTRICT`.
- `fk_bookings_hotel`: `FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE RESTRICT`.
- `uq_bookings_booking_code`: `UNIQUE (booking_code)`.
- `uq_bookings_id_hotel`: `UNIQUE (id, hotel_id)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `bookings_pkey` | `CREATE UNIQUE INDEX bookings_pkey ON public.bookings USING btree (id)` |
| `idx_bookings_customer_id` | `CREATE INDEX idx_bookings_customer_id ON public.bookings USING btree (customer_id)` |
| `idx_bookings_hotel_id` | `CREATE INDEX idx_bookings_hotel_id ON public.bookings USING btree (hotel_id)` |
| `idx_bookings_status_expires_at` | `CREATE INDEX idx_bookings_status_expires_at ON public.bookings USING btree (status, expires_at)` |
| `uq_bookings_booking_code` | `CREATE UNIQUE INDEX uq_bookings_booking_code ON public.bookings USING btree (booking_code)` |
| `uq_bookings_customer_idempotency_key` | `CREATE UNIQUE INDEX uq_bookings_customer_idempotency_key ON public.bookings USING btree (customer_id, idempotency_key) WHERE (idempotency_key IS NOT NULL)` |
| `uq_bookings_id_hotel` | `CREATE UNIQUE INDEX uq_bookings_id_hotel ON public.bookings USING btree (id, hotel_id)` |

**Đọc theo ứng dụng:** Idempotency tùy chọn có unique index theo `(customer_id, idempotency_key)` khi key khác NULL. Các trường phụ thu cũ còn tồn tại nhưng báo giá/đơn mới tính phụ thu bằng 0. Chính sách hủy chụp lúc tạo; phí/hoàn chụp lúc hủy.

### booking_items

Các loại phòng/số lượng trong đơn, cùng snapshot sức mua và thành tiền.

**Nguồn tạo/thay cấu trúc:** `V20261109070000000__create_bookings_and_pricing_snapshots.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | `gen_random_uuid()` | PK; UK ghép | Định danh bản ghi. |
| `booking_id` | `uuid` | Không | — | FK → bookings (ghép) | Đơn đặt phòng; cột có tên này chưa chắc có FK, xem cột Khóa và mục liên kết logic. |
| `hotel_id` | `uuid` | Không | — | FK → bookings (ghép); FK → room_types (ghép) | Khách sạn sở hữu/phạm vi dữ liệu; xem FK ghép để biết mức ràng buộc. |
| `room_type_id` | `uuid` | Không | — | FK → room_types (ghép); UK ghép | Loại phòng liên quan. |
| `room_type_name_snapshot` | `character varying(100)` | Không | — | — | Tên loại phòng đã chốt của hạng mục. |
| `quantity` | `smallint` | Không | `1` | — | Số phòng của hạng mục/lượng giữ trong một đêm. |
| `adults` | `smallint` | Không | `1` | — | Số người lớn của đơn/hạng mục. |
| `children` | `smallint` | Không | `0` | — | Số trẻ em của đơn/hạng mục. |
| `extra_guests` | `smallint` | Không | `0` | — | Trường tương thích cũ; báo giá/đơn mới hiện giữ 0. |
| `room_subtotal_amount` | `bigint` | Không | `0` | — | Tiền phòng trước giảm, tổng số phòng nhân giá từng đêm. |
| `early_check_in_surcharge_amount` | `bigint` | Không | `0` | — | Phụ thu nhận sớm cũ; báo giá/đơn mới hiện giữ 0. |
| `late_check_out_surcharge_amount` | `bigint` | Không | `0` | — | Phụ thu trả muộn cũ; báo giá/đơn mới hiện giữ 0. |
| `extra_guest_surcharge_amount` | `bigint` | Không | `0` | — | Phụ thu thêm người cũ; báo giá/đơn mới hiện giữ 0. |
| `surcharge_amount` | `bigint` | Không | `0` | — | Tổng phụ thu; luồng tính giá đơn mới hiện giữ 0. |
| `subtotal_amount` | `bigint` | Không | `0` | — | Tổng trước giảm: tiền phòng cộng phụ thu đã lưu. |

**Ràng buộc thật trong schema:**

- `booking_items_pkey`: `PRIMARY KEY (id)`.
- `ck_booking_items_quantity`: `CHECK (quantity > 0 AND adults >= quantity AND children >= 0 AND extra_guests >= 0)`.
- `fk_booking_items_booking_hotel`: `FOREIGN KEY (booking_id, hotel_id) REFERENCES bookings(id, hotel_id) ON DELETE CASCADE`.
- `fk_booking_items_room_type_hotel`: `FOREIGN KEY (room_type_id, hotel_id) REFERENCES room_types(id, hotel_id) ON DELETE RESTRICT`.
- `uq_booking_items_id_room_type`: `UNIQUE (id, room_type_id)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `booking_items_pkey` | `CREATE UNIQUE INDEX booking_items_pkey ON public.booking_items USING btree (id)` |
| `idx_booking_items_booking_id` | `CREATE INDEX idx_booking_items_booking_id ON public.booking_items USING btree (booking_id)` |
| `idx_booking_items_room_type_id` | `CREATE INDEX idx_booking_items_room_type_id ON public.booking_items USING btree (room_type_id)` |
| `uq_booking_items_id_room_type` | `CREATE UNIQUE INDEX uq_booking_items_id_room_type ON public.booking_items USING btree (id, room_type_id)` |

### booking_night_prices

Giá từng đêm đã chốt của mỗi booking item.

**Nguồn tạo/thay cấu trúc:** `V20261109070000000__create_bookings_and_pricing_snapshots.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `booking_item_id` | `uuid` | Không | — | PK ghép; FK → booking_items | Hạng mục đặt phòng; trong Inventory chưa có FK tới booking_items. |
| `stay_date` | `date` | Không | — | PK ghép | Đêm lưu trú; kỳ ở loại trừ ngày check_out. |
| `unit_price` | `bigint` | Không | — | — | Giá một phòng cho đêm đã chốt. |

**Ràng buộc thật trong schema:**

- `booking_night_prices_pkey`: `PRIMARY KEY (booking_item_id, stay_date)`.
- `ck_booking_night_prices_unit_price`: `CHECK (unit_price >= 0)`.
- `fk_booking_night_prices_booking_item`: `FOREIGN KEY (booking_item_id) REFERENCES booking_items(id) ON DELETE CASCADE`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `booking_night_prices_pkey` | `CREATE UNIQUE INDEX booking_night_prices_pkey ON public.booking_night_prices USING btree (booking_item_id, stay_date)` |

### booking_status_history

Lịch sử trạng thái booking, tác nhân và lý do.

**Nguồn tạo/thay cấu trúc:** `V20261109070000000__create_bookings_and_pricing_snapshots.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | `gen_random_uuid()` | PK | Định danh bản ghi. |
| `booking_id` | `uuid` | Không | — | FK → bookings | Đơn đặt phòng; cột có tên này chưa chắc có FK, xem cột Khóa và mục liên kết logic. |
| `from_status` | `booking_status__t` | Có | — | — | Trạng thái trước hành động. |
| `to_status` | `booking_status__t` | Không | — | — | Trạng thái sau hành động. |
| `changed_by_user_id` | `uuid` | Có | — | FK → users | Tài khoản thực hiện chuyển trạng thái/quyền. |
| `reason` | `character varying(255)` | Có | — | — | Lý do thao tác/trạng thái; không tự phát sinh giao dịch tiền. |
| `created_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm tạo bản ghi. |

**Ràng buộc thật trong schema:**

- `booking_status_history_pkey`: `PRIMARY KEY (id)`.
- `fk_booking_status_history_actor`: `FOREIGN KEY (changed_by_user_id) REFERENCES users(id) ON DELETE SET NULL`.
- `fk_booking_status_history_booking`: `FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `booking_status_history_pkey` | `CREATE UNIQUE INDEX booking_status_history_pkey ON public.booking_status_history USING btree (id)` |
| `idx_booking_status_history_booking_time` | `CREATE INDEX idx_booking_status_history_booking_time ON public.booking_status_history USING btree (booking_id, created_at)` |

### booking_commissions

Snapshot hợp đồng, người hưởng, rate và khoản chia tại lúc tạo booking; không tính lại bằng hợp đồng hiện tại.

**Nguồn tạo/thay cấu trúc:** `V20261124110000000__booking_commission_snapshots.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `booking_id` | `uuid` | Không | — | FK → bookings; PK | Đơn đặt phòng; cột có tên này chưa chắc có FK, xem cột Khóa và mục liên kết logic. |
| `contract_id` | `uuid` | Không | — | FK → hotel_contracts | Hợp đồng làm căn cứ snapshot hoa hồng. |
| `owner_user_id` | `uuid` | Không | — | FK → users | Owner; ở bảng snapshot là người hưởng lịch sử, không tự đổi theo chủ hiện tại. |
| `commission_rate` | `numeric(5,2)` | Không | — | — | Tỷ lệ hoa hồng phần trăm, tối đa hai chữ số thập phân. |
| `basis_amount` | `bigint` | Không | — | — | Căn cứ tính hoa hồng: tiền phòng trừ giảm giá, không âm. |
| `platform_amount` | `bigint` | Không | — | — | Hoa hồng nền tảng, làm tròn HALF_UP đến đồng theo từng booking. |
| `owner_amount` | `bigint` | Không | — | — | Phần Owner bằng tổng tiền đơn trừ hoa hồng nền tảng; chưa phải tiền đã chi. |
| `captured_at` | `timestamp with time zone` | Không | — | — | Thời điểm chụp điều khoản/khoản chia. |

**Ràng buộc thật trong schema:**

- `booking_commissions_basis_amount_check`: `CHECK (basis_amount >= 0)`.
- `booking_commissions_booking_id_fkey`: `FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE`.
- `booking_commissions_check`: `CHECK (platform_amount >= 0 AND platform_amount <= basis_amount)`.
- `booking_commissions_commission_rate_check`: `CHECK (commission_rate >= 0::numeric AND commission_rate <= 100::numeric)`.
- `booking_commissions_contract_id_fkey`: `FOREIGN KEY (contract_id) REFERENCES hotel_contracts(id) ON DELETE RESTRICT`.
- `booking_commissions_owner_amount_check`: `CHECK (owner_amount >= 0)`.
- `booking_commissions_owner_user_id_fkey`: `FOREIGN KEY (owner_user_id) REFERENCES users(id) ON DELETE RESTRICT`.
- `booking_commissions_pkey`: `PRIMARY KEY (booking_id)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `booking_commissions_pkey` | `CREATE UNIQUE INDEX booking_commissions_pkey ON public.booking_commissions USING btree (booking_id)` |
| `idx_booking_commissions_owner` | `CREATE INDEX idx_booking_commissions_owner ON public.booking_commissions USING btree (owner_user_id)` |

**Đọc theo ứng dụng:** Không có `booking_financials` hoặc `hotel_payouts` trong migration hiện tại. Snapshot không chứng minh booking đã hoàn tất, tiền đã trả Owner hoặc số dư có thể chi.

### complaints

Khiếu nại gắn booking và người đặt; chỉ một khiếu nại OPEN/IN_REVIEW mỗi booking.

**Nguồn tạo/thay cấu trúc:** `V20261110140000000__create_complaints.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | — | PK | Định danh bản ghi. |
| `booking_id` | `uuid` | Không | — | FK → bookings (ghép) | Đơn đặt phòng; cột có tên này chưa chắc có FK, xem cột Khóa và mục liên kết logic. |
| `customer_id` | `uuid` | Không | — | FK → users | Tài khoản sở hữu đơn/giao dịch/khiếu nại/đánh giá. |
| `hotel_id` | `uuid` | Không | — | FK → bookings (ghép) | Khách sạn sở hữu/phạm vi dữ liệu; xem FK ghép để biết mức ràng buộc. |
| `category` | `complaint_category__t` | Không | — | — | Phân loại tiện ích hoặc khiếu nại theo bảng. |
| `content` | `text` | Không | — | — | Nội dung khách nhập; không diễn giải thành HTML. |
| `status` | `complaint_status__t` | Không | `'OPEN'::complaint_status__t` | — | OPEN, IN_REVIEW, RESOLVED hoặc REJECTED. |
| `created_at` | `timestamp with time zone` | Không | — | — | Thời điểm tạo bản ghi. |
| `updated_at` | `timestamp with time zone` | Không | — | — | Thời điểm cập nhật; DEFAULT now() không tự chạy lại khi UPDATE. |
| `version` | `bigint` | Không | `0` | — | Phiên bản để kiểm soát cập nhật cạnh tranh; không đồng nhất phiên bản token. |

**Ràng buộc thật trong schema:**

- `ck_complaints_content`: `CHECK (length(btrim(content)) >= 1 AND length(btrim(content)) <= 2000)`.
- `ck_complaints_version`: `CHECK (version >= 0)`.
- `complaints_pkey`: `PRIMARY KEY (id)`.
- `fk_complaints_booking_hotel`: `FOREIGN KEY (booking_id, hotel_id) REFERENCES bookings(id, hotel_id) ON DELETE RESTRICT`.
- `fk_complaints_customer`: `FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE RESTRICT`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `complaints_pkey` | `CREATE UNIQUE INDEX complaints_pkey ON public.complaints USING btree (id)` |
| `idx_complaints_customer_created` | `CREATE INDEX idx_complaints_customer_created ON public.complaints USING btree (customer_id, created_at DESC, id)` |
| `idx_complaints_hotel_created` | `CREATE INDEX idx_complaints_hotel_created ON public.complaints USING btree (hotel_id, created_at DESC, id DESC)` |
| `idx_complaints_status_created` | `CREATE INDEX idx_complaints_status_created ON public.complaints USING btree (status, created_at DESC, id DESC)` |
| `uq_complaints_open_per_booking` | `CREATE UNIQUE INDEX uq_complaints_open_per_booking ON public.complaints USING btree (booking_id) WHERE (status = ANY (ARRAY['OPEN'::complaint_status__t, 'IN_REVIEW'::complaint_status__t]))` |

### complaint_actions

Lịch sử xử lý/phản hồi khiếu nại có vai trò tác nhân và version.

**Nguồn tạo/thay cấu trúc:** `V20261124180000000__complaint_handling_history.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | — | PK | Định danh bản ghi. |
| `complaint_id` | `uuid` | Không | — | FK → complaints; UK ghép | Khiếu nại được xử lý. |
| `actor_user_id` | `uuid` | Không | — | FK → users | Tài khoản thực hiện thao tác. |
| `actor_role` | `character varying(20)` | Không | — | — | Vai trò thực tại thời điểm ghi hành động. |
| `from_status` | `complaint_status__t` | Không | — | — | Trạng thái trước hành động. |
| `to_status` | `complaint_status__t` | Không | — | — | Trạng thái sau hành động. |
| `response` | `text` | Không | — | — | Phản hồi xử lý khiếu nại. |
| `created_at` | `timestamp with time zone` | Không | — | — | Thời điểm tạo bản ghi. |
| `version` | `bigint` | Không | — | UK ghép | Phiên bản để kiểm soát cập nhật cạnh tranh; không đồng nhất phiên bản token. |

**Ràng buộc thật trong schema:**

- `ck_complaint_action_transition`: `CHECK (from_status = 'OPEN'::complaint_status__t AND to_status = 'IN_REVIEW'::complaint_status__t OR from_status = 'IN_REVIEW'::complaint_status__t AND (to_status = ANY (ARRAY['IN_REVIEW'::complaint_status__t, 'RESOLVED'::complaint_status__t, 'REJECTED'::complaint_status__t])))`.
- `complaint_actions_actor_role_check`: `CHECK (actor_role::text = ANY (ARRAY['ADMIN'::character varying, 'HOTEL_OWNER'::character varying]::text[]))`.
- `complaint_actions_actor_user_id_fkey`: `FOREIGN KEY (actor_user_id) REFERENCES users(id) ON DELETE RESTRICT`.
- `complaint_actions_complaint_id_fkey`: `FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE RESTRICT`.
- `complaint_actions_pkey`: `PRIMARY KEY (id)`.
- `complaint_actions_response_check`: `CHECK (length(btrim(response)) >= 1 AND length(btrim(response)) <= 2000)`.
- `complaint_actions_version_check`: `CHECK (version > 0)`.
- `uq_complaint_action_version`: `UNIQUE (complaint_id, version)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `complaint_actions_pkey` | `CREATE UNIQUE INDEX complaint_actions_pkey ON public.complaint_actions USING btree (id)` |
| `uq_complaint_action_version` | `CREATE UNIQUE INDEX uq_complaint_action_version ON public.complaint_actions USING btree (complaint_id, version)` |

### guest_reviews

Đánh giá sau CHECKED_OUT, snapshot tên hiển thị và phản hồi của Owner; nội dung khách bất biến.

**Nguồn tạo/thay cấu trúc:** `V20261127140000000__guest_reviews.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | — | PK | Định danh bản ghi. |
| `booking_id` | `uuid` | Không | — | FK → bookings; UK | Đơn đặt phòng; cột có tên này chưa chắc có FK, xem cột Khóa và mục liên kết logic. |
| `customer_id` | `uuid` | Không | — | FK → users | Tài khoản sở hữu đơn/giao dịch/khiếu nại/đánh giá. |
| `hotel_id` | `uuid` | Không | — | FK → hotels | Khách sạn sở hữu/phạm vi dữ liệu; xem FK ghép để biết mức ràng buộc. |
| `booking_code` | `character varying(20)` | Không | — | — | Mã đặt phòng để tra cứu/hiển thị; không thay khóa chống tạo trùng. |
| `author_display_name` | `character varying(110)` | Không | — | — | Tên khách rút gọn được chụp khi gửi đánh giá. |
| `rating` | `smallint` | Không | — | — | Điểm đánh giá nguyên từ 1 đến 5. |
| `content` | `character varying(2000)` | Không | — | — | Nội dung khách nhập; không diễn giải thành HTML. |
| `created_at` | `timestamp with time zone` | Không | — | — | Thời điểm tạo bản ghi. |
| `reply` | `character varying(2000)` | Có | — | — | Phản hồi công khai của Owner, có thể sửa với expectedVersion. |
| `replied_by` | `uuid` | Có | — | FK → users | Owner cập nhật phản hồi gần nhất. |
| `replied_at` | `timestamp with time zone` | Có | — | — | Thời điểm cập nhật phản hồi gần nhất. |
| `version` | `bigint` | Không | `0` | — | Phiên bản để kiểm soát cập nhật cạnh tranh; không đồng nhất phiên bản token. |

**Ràng buộc thật trong schema:**

- `ck_guest_review_reply`: `CHECK (reply IS NULL AND replied_by IS NULL AND replied_at IS NULL OR reply IS NOT NULL AND length(btrim(reply::text)) > 0 AND replied_by IS NOT NULL AND replied_at IS NOT NULL)`.
- `guest_reviews_booking_id_fkey`: `FOREIGN KEY (booking_id) REFERENCES bookings(id)`.
- `guest_reviews_booking_id_key`: `UNIQUE (booking_id)`.
- `guest_reviews_content_check`: `CHECK (length(btrim(content::text)) > 0)`.
- `guest_reviews_customer_id_fkey`: `FOREIGN KEY (customer_id) REFERENCES users(id)`.
- `guest_reviews_hotel_id_fkey`: `FOREIGN KEY (hotel_id) REFERENCES hotels(id)`.
- `guest_reviews_pkey`: `PRIMARY KEY (id)`.
- `guest_reviews_rating_check`: `CHECK (rating >= 1 AND rating <= 5)`.
- `guest_reviews_replied_by_fkey`: `FOREIGN KEY (replied_by) REFERENCES users(id)`.
- `guest_reviews_version_check`: `CHECK (version >= 0)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `guest_reviews_booking_id_key` | `CREATE UNIQUE INDEX guest_reviews_booking_id_key ON public.guest_reviews USING btree (booking_id)` |
| `guest_reviews_pkey` | `CREATE UNIQUE INDEX guest_reviews_pkey ON public.guest_reviews USING btree (id)` |
| `idx_guest_reviews_hotel_created` | `CREATE INDEX idx_guest_reviews_hotel_created ON public.guest_reviews USING btree (hotel_id, created_at DESC, id DESC)` |
| `idx_guest_reviews_hotel_rating` | `CREATE INDEX idx_guest_reviews_hotel_rating ON public.guest_reviews USING btree (hotel_id, rating)` |

**Đọc theo ứng dụng:** UNIQUE booking_id và trigger giữ nguyên điểm/nội dung/danh tính khách; Owner chỉ cập nhật phần phản hồi có version.

## 9. Payment và hợp đồng

### payment_transactions

Các lần thanh toán VNPay; SUCCEEDED biểu diễn đã thu tiền, booking_confirmed ghi kết quả xác nhận đơn.

**Nguồn tạo/thay cấu trúc:** `V20261115120000000__create_vnpay_payments.sql`, `V20261117220000000__add_vnpay_qr_content.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | — | PK | Định danh bản ghi. |
| `booking_id` | `uuid` | Không | — | FK → bookings | Đơn đặt phòng; cột có tên này chưa chắc có FK, xem cột Khóa và mục liên kết logic. |
| `customer_id` | `uuid` | Không | — | FK → users | Tài khoản sở hữu đơn/giao dịch/khiếu nại/đánh giá. |
| `amount_vnd` | `bigint` | Không | — | — | Số tiền thu VNPay theo đồng; gateway chuyển sang đơn vị nhân 100 khi ký payload. |
| `currency` | `character varying(3)` | Không | `'VND'::character varying` | — | Đơn vị tiền; các luồng thu/hoàn hiện tại dùng VND. |
| `status` | `character varying(16)` | Không | — | — | PENDING, SUCCEEDED hoặc FAILED; không có trạng thái EXPIRED trong cột DB. |
| `payment_url` | `character varying(4096)` | Không | — | — | URL thanh toán do backend tạo và ký. |
| `created_at` | `timestamp with time zone` | Không | — | — | Thời điểm tạo bản ghi. |
| `expires_at` | `timestamp with time zone` | Không | — | — | Thời điểm hết hiệu lực; phải so với Clock của backend. |
| `received_at` | `timestamp with time zone` | Có | — | — | Thời điểm backend nhận IPN hợp lệ được ghi nhận. |
| `paid_at` | `timestamp with time zone` | Có | — | — | Thời điểm thanh toán do VNPay trả, chuyển về Instant. |
| `provider_transaction_no` | `character varying(32)` | Có | — | UK | Mã giao dịch VNPay gốc; UNIQUE nếu có. |
| `response_code` | `character varying(2)` | Có | — | — | Mã phản hồi VNPay. |
| `transaction_status` | `character varying(2)` | Có | — | — | Mã trạng thái giao dịch VNPay. |
| `booking_confirmed` | `boolean` | Không | `false` | — | Đã xác nhận booking từ khoản thu này hay chưa; SUCCEEDED không tự bảo đảm true. |
| `qr_content` | `character varying(2048)` | Có | — | — | Nội dung QR thanh toán tùy chọn. |

**Ràng buộc thật trong schema:**

- `payment_transactions_amount_vnd_check`: `CHECK (amount_vnd >= 5000 AND amount_vnd <= '9999999999'::bigint)`.
- `payment_transactions_booking_id_fkey`: `FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE RESTRICT`.
- `payment_transactions_check`: `CHECK (expires_at > created_at)`.
- `payment_transactions_check1`: `CHECK (NOT booking_confirmed OR status::text = 'SUCCEEDED'::text)`.
- `payment_transactions_currency_check`: `CHECK (currency::text = 'VND'::text)`.
- `payment_transactions_customer_id_fkey`: `FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE RESTRICT`.
- `payment_transactions_pkey`: `PRIMARY KEY (id)`.
- `payment_transactions_provider_transaction_no_key`: `UNIQUE (provider_transaction_no)`.
- `payment_transactions_status_check`: `CHECK (status::text = ANY (ARRAY['PENDING'::character varying, 'SUCCEEDED'::character varying, 'FAILED'::character varying]::text[]))`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `idx_payment_transactions_booking` | `CREATE INDEX idx_payment_transactions_booking ON public.payment_transactions USING btree (booking_id)` |
| `idx_payment_transactions_customer` | `CREATE INDEX idx_payment_transactions_customer ON public.payment_transactions USING btree (customer_id)` |
| `payment_transactions_pkey` | `CREATE UNIQUE INDEX payment_transactions_pkey ON public.payment_transactions USING btree (id)` |
| `payment_transactions_provider_transaction_no_key` | `CREATE UNIQUE INDEX payment_transactions_provider_transaction_no_key ON public.payment_transactions USING btree (provider_transaction_no)` |
| `uq_payment_transactions_pending_booking` | `CREATE UNIQUE INDEX uq_payment_transactions_pending_booking ON public.payment_transactions USING btree (booking_id) WHERE ((status)::text = 'PENDING'::text)` |

**Đọc theo ứng dụng:** Partial UNIQUE chỉ giới hạn một payment PENDING mỗi booking; một booking vẫn có nhiều lần thanh toán theo thời gian. `status=SUCCEEDED` nhưng `booking_confirmed=false` được đưa vào sổ hoàn.

### payment_refunds

Sổ khoản phải hoàn theo payment, lý do, kênh giao dịch gốc và trạng thái xử lý.

**Nguồn tạo/thay cấu trúc:** `V20261127120000000__paid_booking_cancellations_and_refunds.sql`, `V20261201120000000__hotel_cancellation_policies.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | — | PK | Định danh bản ghi. |
| `payment_id` | `uuid` | Không | — | FK → payment_transactions; UK | Giao dịch thu gốc; mỗi payment có tối đa một khoản hoàn. |
| `booking_id` | `uuid` | Không | — | FK → bookings | Đơn đặt phòng; cột có tên này chưa chắc có FK, xem cột Khóa và mục liên kết logic. |
| `customer_id` | `uuid` | Không | — | FK → users | Tài khoản sở hữu đơn/giao dịch/khiếu nại/đánh giá. |
| `hotel_id` | `uuid` | Không | — | FK → hotels | Khách sạn sở hữu/phạm vi dữ liệu; xem FK ghép để biết mức ràng buộc. |
| `booking_code` | `character varying(20)` | Không | — | — | Mã đặt phòng để tra cứu/hiển thị; không thay khóa chống tạo trùng. |
| `booker_name` | `character varying(100)` | Có | — | — | Tên người đặt được chụp vào khoản hoàn. |
| `booker_email` | `character varying(255)` | Có | — | — | Email người đặt được chụp vào khoản hoàn. |
| `booker_phone` | `character varying(20)` | Không | — | — | Điện thoại người đặt được chụp vào khoản hoàn. |
| `amount` | `bigint` | Không | — | — | Số tiền VND; ý nghĩa và giới hạn theo bảng. |
| `currency` | `character varying(3)` | Không | — | — | Đơn vị tiền; các luồng thu/hoàn hiện tại dùng VND. |
| `reason` | `character varying(40)` | Không | — | — | Lý do thao tác/trạng thái; không tự phát sinh giao dịch tiền. |
| `customer_note` | `character varying(1000)` | Có | — | — | Lý do/ghi chú hủy của khách. |
| `status` | `character varying(16)` | Không | — | — | PENDING, PROCESSING hoặc COMPLETED. |
| `settlement_reference` | `character varying(100)` | Có | — | — | Mã đối soát hoàn thực tế; duy nhất không phân biệt hoa/thường ở payment_refunds. |
| `note` | `character varying(1000)` | Có | — | — | Ghi chú xử lý khoản hoàn. |
| `created_at` | `timestamp with time zone` | Không | — | — | Thời điểm tạo bản ghi. |
| `updated_at` | `timestamp with time zone` | Không | — | — | Thời điểm cập nhật; DEFAULT now() không tự chạy lại khi UPDATE. |
| `completed_at` | `timestamp with time zone` | Có | — | — | Thời điểm ghi nhận hoàn tất hoàn tiền. |
| `version` | `bigint` | Không | `0` | — | Phiên bản để kiểm soát cập nhật cạnh tranh; không đồng nhất phiên bản token. |
| `refund_channel` | `character varying(20)` | Không | `'VNPAY_ORIGINAL'::character varying` | — | Kênh hoàn; schema hiện chỉ chấp nhận VNPAY_ORIGINAL. |
| `original_transaction_no` | `character varying(64)` | Có | — | — | Snapshot mã VNPay gốc dùng gửi lệnh hoàn. |
| `original_paid_at` | `timestamp with time zone` | Có | — | — | Snapshot thời điểm thanh toán gốc dùng gửi lệnh hoàn. |

**Ràng buộc thật trong schema:**

- `ck_refund_completed`: `CHECK (status::text = 'COMPLETED'::text AND completed_at IS NOT NULL AND settlement_reference IS NOT NULL AND length(btrim(settlement_reference::text)) > 0 OR status::text <> 'COMPLETED'::text AND completed_at IS NULL AND settlement_reference IS NULL)`.
- `payment_refunds_amount_check`: `CHECK (amount > 0)`.
- `payment_refunds_booking_id_fkey`: `FOREIGN KEY (booking_id) REFERENCES bookings(id)`.
- `payment_refunds_currency_check`: `CHECK (currency::text = 'VND'::text)`.
- `payment_refunds_customer_id_fkey`: `FOREIGN KEY (customer_id) REFERENCES users(id)`.
- `payment_refunds_hotel_id_fkey`: `FOREIGN KEY (hotel_id) REFERENCES hotels(id)`.
- `payment_refunds_payment_id_fkey`: `FOREIGN KEY (payment_id) REFERENCES payment_transactions(id)`.
- `payment_refunds_payment_id_key`: `UNIQUE (payment_id)`.
- `payment_refunds_pkey`: `PRIMARY KEY (id)`.
- `payment_refunds_reason_check`: `CHECK (reason::text = ANY (ARRAY['CUSTOMER_CANCELLATION'::character varying, 'UNCONFIRMED_PAYMENT'::character varying]::text[]))`.
- `payment_refunds_refund_channel_check`: `CHECK (refund_channel::text = 'VNPAY_ORIGINAL'::text)`.
- `payment_refunds_status_check`: `CHECK (status::text = ANY (ARRAY['PENDING'::character varying, 'PROCESSING'::character varying, 'COMPLETED'::character varying]::text[]))`.
- `payment_refunds_version_check`: `CHECK (version >= 0)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `idx_payment_refunds_booking` | `CREATE INDEX idx_payment_refunds_booking ON public.payment_refunds USING btree (booking_id)` |
| `idx_payment_refunds_customer` | `CREATE INDEX idx_payment_refunds_customer ON public.payment_refunds USING btree (customer_id, created_at DESC, id DESC)` |
| `idx_payment_refunds_hotel` | `CREATE INDEX idx_payment_refunds_hotel ON public.payment_refunds USING btree (hotel_id, created_at DESC, id DESC)` |
| `payment_refunds_payment_id_key` | `CREATE UNIQUE INDEX payment_refunds_payment_id_key ON public.payment_refunds USING btree (payment_id)` |
| `payment_refunds_pkey` | `CREATE UNIQUE INDEX payment_refunds_pkey ON public.payment_refunds USING btree (id)` |
| `uq_payment_refunds_reference` | `CREATE UNIQUE INDEX uq_payment_refunds_reference ON public.payment_refunds USING btree (lower((settlement_reference)::text)) WHERE (settlement_reference IS NOT NULL)` |

**Đọc theo ứng dụng:** Mỗi payment có tối đa một khoản hoàn. Có thể hoàn một phần khi hủy theo chính sách. CHECK bảo vệ mốc hoàn tất/mã đối soát; số được hoàn so với khoản thu gốc và phạm vi customer/hotel còn cần ứng dụng kiểm tra.

### payment_refund_actions

Dấu vết chuyển trạng thái khoản hoàn, người thực hiện và mã đối soát.

**Nguồn tạo/thay cấu trúc:** `V20261127120000000__paid_booking_cancellations_and_refunds.sql`, `V20261201120000000__hotel_cancellation_policies.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | — | PK | Định danh bản ghi. |
| `refund_id` | `uuid` | Không | — | FK → payment_refunds; UK ghép | Khoản hoàn được xử lý. |
| `actor_id` | `uuid` | Không | — | FK → users | Tài khoản thực hiện thao tác. |
| `from_status` | `character varying(16)` | Không | — | — | Trạng thái trước hành động. |
| `to_status` | `character varying(16)` | Không | — | — | Trạng thái sau hành động. |
| `note` | `character varying(1000)` | Không | — | — | Ghi chú xử lý khoản hoàn. |
| `settlement_reference` | `character varying(100)` | Có | — | — | Mã đối soát hoàn thực tế; duy nhất không phân biệt hoa/thường ở payment_refunds. |
| `created_at` | `timestamp with time zone` | Không | — | — | Thời điểm tạo bản ghi. |
| `version` | `bigint` | Không | — | UK ghép | Phiên bản để kiểm soát cập nhật cạnh tranh; không đồng nhất phiên bản token. |

**Ràng buộc thật trong schema:**

- `ck_refund_action_transition`: `CHECK (from_status::text = 'PENDING'::text AND to_status::text = 'PROCESSING'::text OR from_status::text = 'PROCESSING'::text AND to_status::text = 'COMPLETED'::text OR from_status::text = 'PENDING'::text AND to_status::text = 'COMPLETED'::text)`.
- `payment_refund_actions_actor_id_fkey`: `FOREIGN KEY (actor_id) REFERENCES users(id)`.
- `payment_refund_actions_note_check`: `CHECK (length(btrim(note::text)) > 0)`.
- `payment_refund_actions_pkey`: `PRIMARY KEY (id)`.
- `payment_refund_actions_refund_id_fkey`: `FOREIGN KEY (refund_id) REFERENCES payment_refunds(id)`.
- `uq_refund_action_version`: `UNIQUE (refund_id, version)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `payment_refund_actions_pkey` | `CREATE UNIQUE INDEX payment_refund_actions_pkey ON public.payment_refund_actions USING btree (id)` |
| `uq_refund_action_version` | `CREATE UNIQUE INDEX uq_refund_action_version ON public.payment_refund_actions USING btree (refund_id, version)` |

**Đọc theo ứng dụng:** Schema cuối cho phép PENDING→PROCESSING, PROCESSING→COMPLETED và PENDING→COMPLETED để ghi nhận hoàn qua VNPay. Đây là lịch sử ứng dụng, không tự xác nhận tiền tại ngân hàng.

### hotel_contracts

Hợp đồng hoa hồng theo khách sạn/Owner, kỳ hiệu lực và dấu từng được kích hoạt.

**Nguồn tạo/thay cấu trúc:** `V20261104190000000__hotel_inventory_pricing_finance_schema.sql`, `V20261110130000000__add_hotel_contract_active_period_exclusion.sql`, `V20261124160000000__track_contract_activation.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | `gen_random_uuid()` | PK | Định danh bản ghi. |
| `contract_code` | `character varying(100)` | Không | — | UK | Mã hợp đồng; đơn mới tự sinh HD-năm-số thứ tự toàn hệ thống. |
| `hotel_id` | `uuid` | Không | — | FK → hotels | Khách sạn sở hữu/phạm vi dữ liệu; xem FK ghép để biết mức ràng buộc. |
| `owner_user_id` | `uuid` | Không | — | FK → users | Owner; ở bảng snapshot là người hưởng lịch sử, không tự đổi theo chủ hiện tại. |
| `commission_rate` | `numeric(5,2)` | Không | — | — | Tỷ lệ hoa hồng phần trăm, tối đa hai chữ số thập phân. |
| `commission_basis` | `commission_basis__t` | Không | — | — | Enum còn chứa ba căn cứ; hợp đồng dùng cho đơn mới hiện yêu cầu AFTER_DISCOUNT. |
| `starts_at` | `timestamp with time zone` | Không | — | — | Mốc bắt đầu hiệu lực, bao gồm mốc này. |
| `ends_at` | `timestamp with time zone` | Không | — | — | Mốc kết thúc hiệu lực, loại trừ mốc này. |
| `status` | `hotel_contract_status__t` | Không | `'DRAFT'::hotel_contract_status__t` | — | DRAFT, ACTIVE, EXPIRED hoặc TERMINATED; hiệu lực thực còn phụ thuộc kỳ starts_at/ends_at. |
| `created_by_user_id` | `uuid` | Không | — | FK → users | Tài khoản tạo bản ghi. |
| `created_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm tạo bản ghi. |
| `updated_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm cập nhật; DEFAULT now() không tự chạy lại khi UPDATE. |
| `has_been_activated` | `boolean` | Không | `false` | — | Dấu từng kích hoạt để bảo vệ điều khoản hợp đồng đã có hiệu lực. |

**Ràng buộc thật trong schema:**

- `ck_hotel_contracts_dates`: `CHECK (ends_at > starts_at)`.
- `ck_hotel_contracts_rate`: `CHECK (commission_rate >= 0.00 AND commission_rate <= 100.00)`.
- `ex_hotel_contracts_active_period`: `EXCLUDE USING gist (hotel_id WITH =, tstzrange(starts_at, ends_at, '[)'::text) WITH &&) WHERE (status = 'ACTIVE'::hotel_contract_status__t)`.
- `hotel_contracts_created_by_user_id_fkey`: `FOREIGN KEY (created_by_user_id) REFERENCES users(id)`.
- `hotel_contracts_hotel_id_fkey`: `FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE`.
- `hotel_contracts_owner_user_id_fkey`: `FOREIGN KEY (owner_user_id) REFERENCES users(id)`.
- `hotel_contracts_pkey`: `PRIMARY KEY (id)`.
- `uq_hotel_contracts_code`: `UNIQUE (contract_code)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `ex_hotel_contracts_active_period` | `CREATE INDEX ex_hotel_contracts_active_period ON public.hotel_contracts USING gist (hotel_id, tstzrange(starts_at, ends_at, '[)'::text)) WHERE (status = 'ACTIVE'::hotel_contract_status__t)` |
| `hotel_contracts_pkey` | `CREATE UNIQUE INDEX hotel_contracts_pkey ON public.hotel_contracts USING btree (id)` |
| `idx_hotel_contracts_hotel` | `CREATE INDEX idx_hotel_contracts_hotel ON public.hotel_contracts USING btree (hotel_id, status)` |
| `ix_hotel_contracts_activated_owner` | `CREATE INDEX ix_hotel_contracts_activated_owner ON public.hotel_contracts USING btree (owner_user_id) WHERE has_been_activated` |
| `uq_hotel_contracts_code` | `CREATE UNIQUE INDEX uq_hotel_contracts_code ON public.hotel_contracts USING btree (contract_code)` |

**Đọc theo ứng dụng:** Exclusion constraint chặn chồng các kỳ hợp đồng ACTIVE theo `[starts_at, ends_at)`. Enum DB còn căn cứ cũ; hợp đồng/booking mới chỉ dùng AFTER_DISCOUNT. Trigger bảo vệ điều khoản đã từng kích hoạt.

### hotel_contract_renewals

Liên kết hợp đồng kế tiếp với hợp đồng trước; không cập nhật đè điều khoản cũ.

**Nguồn tạo/thay cấu trúc:** `V20261124110000000__booking_commission_snapshots.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `next_contract_id` | `uuid` | Không | — | FK → hotel_contracts; PK | Hợp đồng kế tiếp, khóa chính của liên kết gia hạn. |
| `previous_contract_id` | `uuid` | Không | — | FK → hotel_contracts | Hợp đồng gốc được gia hạn; schema không giới hạn chỉ một hợp đồng kế tiếp. |

**Ràng buộc thật trong schema:**

- `hotel_contract_renewals_check`: `CHECK (next_contract_id <> previous_contract_id)`.
- `hotel_contract_renewals_next_contract_id_fkey`: `FOREIGN KEY (next_contract_id) REFERENCES hotel_contracts(id)`.
- `hotel_contract_renewals_pkey`: `PRIMARY KEY (next_contract_id)`.
- `hotel_contract_renewals_previous_contract_id_fkey`: `FOREIGN KEY (previous_contract_id) REFERENCES hotel_contracts(id)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `hotel_contract_renewals_pkey` | `CREATE UNIQUE INDEX hotel_contract_renewals_pkey ON public.hotel_contract_renewals USING btree (next_contract_id)` |

**Đọc theo ứng dụng:** Chỉ `next_contract_id` duy nhất. `previous_contract_id` không UNIQUE: lực lượng từ hợp đồng gốc sang các liên kết gia hạn là 0..n ở mức DB.

### hotel_financial_access

Bảng cấp quyền tài chính cũ còn trong schema; ứng dụng hiện kiểm quyền Admin/Owner thay cho quyền cấp thủ công này.

**Nguồn tạo/thay cấu trúc:** `V20261104190000000__hotel_inventory_pricing_finance_schema.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | `gen_random_uuid()` | PK | Định danh bản ghi. |
| `hotel_id` | `uuid` | Không | — | FK → hotels; UK ghép | Khách sạn sở hữu/phạm vi dữ liệu; xem FK ghép để biết mức ràng buộc. |
| `user_id` | `uuid` | Không | — | FK → users; UK ghép | Tài khoản liên quan. |
| `is_granted` | `boolean` | Không | `false` | — | Cờ cấp quyền tài chính cũ, không dùng xác định quyền ứng dụng hiện tại. |
| `access_scope` | `character varying(50)` | Không | `'FINANCE_READ'::character varying` | — | Phạm vi quyền tài chính cũ. |
| `reason` | `text` | Có | — | — | Lý do thao tác/trạng thái; không tự phát sinh giao dịch tiền. |
| `granted_by_user_id` | `uuid` | Không | — | FK → users | Người cấp quyền tài chính trong lịch sử cũ. |
| `granted_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm cấp quyền tài chính cũ. |
| `version` | `bigint` | Không | `0` | — | Phiên bản để kiểm soát cập nhật cạnh tranh; không đồng nhất phiên bản token. |

**Ràng buộc thật trong schema:**

- `hotel_financial_access_granted_by_user_id_fkey`: `FOREIGN KEY (granted_by_user_id) REFERENCES users(id)`.
- `hotel_financial_access_hotel_id_fkey`: `FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE`.
- `hotel_financial_access_pkey`: `PRIMARY KEY (id)`.
- `hotel_financial_access_user_id_fkey`: `FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE`.
- `uq_hotel_financial_access_hotel_user`: `UNIQUE (hotel_id, user_id)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `hotel_financial_access_pkey` | `CREATE UNIQUE INDEX hotel_financial_access_pkey ON public.hotel_financial_access USING btree (id)` |
| `idx_hotel_financial_access_user` | `CREATE INDEX idx_hotel_financial_access_user ON public.hotel_financial_access USING btree (user_id)` |
| `uq_hotel_financial_access_hotel_user` | `CREATE UNIQUE INDEX uq_hotel_financial_access_hotel_user ON public.hotel_financial_access USING btree (hotel_id, user_id)` |

### hotel_financial_access_history

Lịch sử cấp quyền tài chính cũ được giữ lại, không làm căn cứ quyền hiện hành.

**Nguồn tạo/thay cấu trúc:** `V20261104190000000__hotel_inventory_pricing_finance_schema.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | `gen_random_uuid()` | PK | Định danh bản ghi. |
| `financial_access_id` | `uuid` | Không | — | FK → hotel_financial_access | Bản ghi cấp quyền tài chính cũ. |
| `hotel_id` | `uuid` | Không | — | — | Khách sạn sở hữu/phạm vi dữ liệu; xem FK ghép để biết mức ràng buộc. |
| `user_id` | `uuid` | Không | — | — | Tài khoản liên quan. |
| `is_granted` | `boolean` | Không | — | — | Cờ cấp quyền tài chính cũ, không dùng xác định quyền ứng dụng hiện tại. |
| `access_scope` | `character varying(50)` | Có | — | — | Phạm vi quyền tài chính cũ. |
| `reason` | `text` | Có | — | — | Lý do thao tác/trạng thái; không tự phát sinh giao dịch tiền. |
| `version` | `bigint` | Không | — | — | Phiên bản để kiểm soát cập nhật cạnh tranh; không đồng nhất phiên bản token. |
| `changed_by_user_id` | `uuid` | Không | — | FK → users | Tài khoản thực hiện chuyển trạng thái/quyền. |
| `changed_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm thay đổi trạng thái/quyền. |

**Ràng buộc thật trong schema:**

- `hotel_financial_access_history_changed_by_user_id_fkey`: `FOREIGN KEY (changed_by_user_id) REFERENCES users(id)`.
- `hotel_financial_access_history_financial_access_id_fkey`: `FOREIGN KEY (financial_access_id) REFERENCES hotel_financial_access(id) ON DELETE CASCADE`.
- `hotel_financial_access_history_pkey`: `PRIMARY KEY (id)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `hotel_financial_access_history_pkey` | `CREATE UNIQUE INDEX hotel_financial_access_history_pkey ON public.hotel_financial_access_history USING btree (id)` |
| `idx_financial_access_history` | `CREATE INDEX idx_financial_access_history ON public.hotel_financial_access_history USING btree (financial_access_id, version)` |

## 10. Media

### media_objects

Metadata object ảnh lưu R2, phạm vi khách sạn/người dùng, checksum và trạng thái tải.

**Nguồn tạo/thay cấu trúc:** `V20261107130000000__create_media_objects.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | — | PK | Định danh bản ghi. |
| `storage_provider` | `character varying(32)` | Không | — | UK ghép | Nhà cung cấp object storage, hiện dùng R2. |
| `bucket_name` | `character varying(100)` | Không | — | UK ghép | Bucket lưu object ảnh. |
| `object_key` | `character varying(512)` | Không | — | UK ghép | Đường dẫn object trong bucket, không phải URL ký tạm. |
| `original_filename` | `character varying(255)` | Không | — | — | Tên tệp gốc sau xử lý an toàn. |
| `content_type` | `character varying(100)` | Không | — | — | MIME type xác định từ nội dung ảnh. |
| `size_bytes` | `bigint` | Không | — | — | Kích thước tệp theo byte. |
| `checksum_sha256` | `character varying(64)` | Có | — | — | SHA-256 nội dung tệp. |
| `purpose` | `character varying(32)` | Không | — | — | HOTEL_IMAGE hoặc USER_IMAGE theo CHECK hiện tại. |
| `hotel_id` | `uuid` | Có | — | FK → hotels | Khách sạn sở hữu/phạm vi dữ liệu; xem FK ghép để biết mức ràng buộc. |
| `status` | `media_status__t` | Không | `'PENDING'::media_status__t` | — | PENDING, READY hoặc DELETED. |
| `created_by_user_id` | `uuid` | Không | — | FK → users | Tài khoản tạo bản ghi. |
| `created_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm tạo bản ghi. |
| `deleted_at` | `timestamp with time zone` | Có | — | — | Thời điểm đánh dấu media đã xóa. |

**Ràng buộc thật trong schema:**

- `ck_media_objects_deleted_at`: `CHECK (status = 'DELETED'::media_status__t AND deleted_at IS NOT NULL OR status <> 'DELETED'::media_status__t AND deleted_at IS NULL)`.
- `ck_media_objects_hotel_scope`: `CHECK ((purpose::text <> 'HOTEL_IMAGE'::text OR hotel_id IS NOT NULL) AND (purpose::text <> 'USER_IMAGE'::text OR hotel_id IS NULL))`.
- `ck_media_objects_purpose`: `CHECK (purpose::text = ANY (ARRAY['USER_IMAGE'::character varying, 'HOTEL_IMAGE'::character varying, 'PRIVATE_EVIDENCE'::character varying]::text[]))`.
- `ck_media_objects_size`: `CHECK (size_bytes > 0)`.
- `media_objects_created_by_user_id_fkey`: `FOREIGN KEY (created_by_user_id) REFERENCES users(id)`.
- `media_objects_hotel_id_fkey`: `FOREIGN KEY (hotel_id) REFERENCES hotels(id)`.
- `media_objects_pkey`: `PRIMARY KEY (id)`.
- `uq_media_objects_storage_key`: `UNIQUE (storage_provider, bucket_name, object_key)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `idx_media_objects_created_by` | `CREATE INDEX idx_media_objects_created_by ON public.media_objects USING btree (created_by_user_id, created_at DESC)` |
| `idx_media_objects_hotel` | `CREATE INDEX idx_media_objects_hotel ON public.media_objects USING btree (hotel_id)` |
| `idx_media_objects_status_created_at` | `CREATE INDEX idx_media_objects_status_created_at ON public.media_objects USING btree (status, created_at)` |
| `media_objects_pkey` | `CREATE UNIQUE INDEX media_objects_pkey ON public.media_objects USING btree (id)` |
| `uq_media_objects_storage_key` | `CREATE UNIQUE INDEX uq_media_objects_storage_key ON public.media_objects USING btree (storage_provider, bucket_name, object_key)` |

### media_cleanup_tasks

Hàng đợi đối soát và dọn dẹp bền vững cho object media có kết quả upload chưa xác định (timeout/lỗi storage hoặc `PUT` hoàn tất muộn).

**Nguồn tạo/thay cấu trúc:** `V20261206120000000__add_media_cleanup_tasks.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `media_object_id` | `uuid` | Không | — | PK; FK → media_objects | Định danh bản ghi media cần đối soát dọn object trên storage. |
| `object_key` | `character varying(512)` | Không | — | — | Khóa object trên R2/S3 cần gửi lệnh `DELETE` đối soát. |
| `status` | `character varying(16)` | Không | `'PENDING'` | — | `PENDING` hoặc `COMPLETED`. |
| `attempt_count` | `integer` | Không | `0` | — | Số lần thực hiện quét/dọn đã thử. |
| `next_attempt_at` | `timestamp with time zone` | Không | — | — | Mốc thời gian sớm nhất cho lượt quét tiếp theo. |
| `reconcile_until` | `timestamp with time zone` | Không | — | — | Mốc kết thúc cửa sổ ân hạn để bắt các `PUT` hoàn tất muộn trước khi chốt `DELETED`. |
| `last_error` | `character varying(500)` | Có | — | — | Tóm tắt lỗi gần nhất (đã loại ký tự điều khiển và cắt độ dài). |
| `created_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm tạo task đối soát. |
| `updated_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm cập nhật gần nhất. |
| `completed_at` | `timestamp with time zone` | Có | — | — | Thời điểm hoàn tất đối soát và chốt `COMPLETED`. |

**Ràng buộc thật trong schema:**

- `ck_media_cleanup_tasks_attempt_count`: `CHECK (attempt_count >= 0)`.
- `ck_media_cleanup_tasks_completed_at`: `CHECK ((status = 'COMPLETED' AND completed_at IS NOT NULL) OR (status = 'PENDING' AND completed_at IS NULL))`.
- `ck_media_cleanup_tasks_status`: `CHECK (status IN ('PENDING', 'COMPLETED'))`.
- `media_cleanup_tasks_media_object_id_fkey`: `FOREIGN KEY (media_object_id) REFERENCES media_objects(id) ON DELETE CASCADE`.
- `media_cleanup_tasks_pkey`: `PRIMARY KEY (media_object_id)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `idx_media_cleanup_tasks_due` | `CREATE INDEX idx_media_cleanup_tasks_due ON public.media_cleanup_tasks USING btree (status, next_attempt_at) WHERE (status = 'PENDING')` |
| `media_cleanup_tasks_pkey` | `CREATE UNIQUE INDEX media_cleanup_tasks_pkey ON public.media_cleanup_tasks USING btree (media_object_id)` |

### hotel_image_albums

Album ảnh thuộc một khách sạn.

**Nguồn tạo/thay cấu trúc:** `V20261110105552954__add_hotel_image_albums.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | — | PK; UK ghép | Định danh bản ghi. |
| `hotel_id` | `uuid` | Không | — | FK → hotels; UK ghép; UK ghép | Khách sạn sở hữu/phạm vi dữ liệu; xem FK ghép để biết mức ràng buộc. |
| `name` | `character varying(100)` | Không | — | — | Tên hiển thị của đối tượng. |
| `description` | `text` | Có | — | — | Mô tả bổ sung. |
| `sort_order` | `integer` | Không | — | UK ghép | Thứ tự album trong khách sạn. |
| `created_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm tạo bản ghi. |
| `updated_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm cập nhật; DEFAULT now() không tự chạy lại khi UPDATE. |

**Ràng buộc thật trong schema:**

- `ck_hotel_image_albums_name`: `CHECK (length(btrim(name::text)) > 0)`.
- `ck_hotel_image_albums_order`: `CHECK (sort_order >= 0)`.
- `hotel_image_albums_hotel_id_fkey`: `FOREIGN KEY (hotel_id) REFERENCES hotels(id)`.
- `hotel_image_albums_pkey`: `PRIMARY KEY (id)`.
- `uq_hotel_image_albums_order`: `UNIQUE (hotel_id, sort_order) DEFERRABLE INITIALLY DEFERRED`.
- `uq_hotel_image_albums_scope`: `UNIQUE (hotel_id, id)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `hotel_image_albums_pkey` | `CREATE UNIQUE INDEX hotel_image_albums_pkey ON public.hotel_image_albums USING btree (id)` |
| `uq_hotel_image_albums_order` | `CREATE UNIQUE INDEX uq_hotel_image_albums_order ON public.hotel_image_albums USING btree (hotel_id, sort_order)` |
| `uq_hotel_image_albums_scope` | `CREATE UNIQUE INDEX uq_hotel_image_albums_scope ON public.hotel_image_albums USING btree (hotel_id, id)` |

### hotel_images

Ảnh khách sạn, thứ tự, ảnh bìa và album tùy chọn.

**Nguồn tạo/thay cấu trúc:** `V20261107130000000__create_media_objects.sql`, `V20261110105552954__add_hotel_image_albums.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `hotel_id` | `uuid` | Không | — | FK → hotel_image_albums (ghép); FK → hotels; PK ghép; UK ghép | Khách sạn sở hữu/phạm vi dữ liệu; xem FK ghép để biết mức ràng buộc. |
| `media_object_id` | `uuid` | Không | — | FK → media_objects; PK ghép | Media được gắn; ứng dụng còn kiểm tra trạng thái và phạm vi sở hữu. |
| `display_order` | `integer` | Không | — | UK ghép | Thứ tự ảnh trong khách sạn. |
| `is_cover` | `boolean` | Không | `false` | — | Ảnh bìa khách sạn; partial UNIQUE bảo đảm tối đa một ảnh được chọn. |
| `alt_text` | `character varying(255)` | Có | — | — | Văn bản thay thế cho ảnh. |
| `created_at` | `timestamp with time zone` | Không | `now()` | — | Thời điểm tạo bản ghi. |
| `album_id` | `uuid` | Có | — | FK → hotel_image_albums (ghép) | Album tùy chọn, phải thuộc cùng hotel bằng FK ghép. |

**Ràng buộc thật trong schema:**

- `ck_hotel_images_display_order`: `CHECK (display_order >= 0)`.
- `fk_hotel_images_album`: `FOREIGN KEY (hotel_id, album_id) REFERENCES hotel_image_albums(hotel_id, id)`.
- `hotel_images_hotel_id_fkey`: `FOREIGN KEY (hotel_id) REFERENCES hotels(id)`.
- `hotel_images_media_object_id_fkey`: `FOREIGN KEY (media_object_id) REFERENCES media_objects(id)`.
- `hotel_images_pkey`: `PRIMARY KEY (hotel_id, media_object_id)`.
- `uq_hotel_images_display_order`: `UNIQUE (hotel_id, display_order)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `hotel_images_pkey` | `CREATE UNIQUE INDEX hotel_images_pkey ON public.hotel_images USING btree (hotel_id, media_object_id)` |
| `idx_hotel_images_album` | `CREATE INDEX idx_hotel_images_album ON public.hotel_images USING btree (hotel_id, album_id)` |
| `idx_hotel_images_media_object` | `CREATE INDEX idx_hotel_images_media_object ON public.hotel_images USING btree (media_object_id)` |
| `uq_hotel_images_cover` | `CREATE UNIQUE INDEX uq_hotel_images_cover ON public.hotel_images USING btree (hotel_id) WHERE (is_cover = true)` |
| `uq_hotel_images_display_order` | `CREATE UNIQUE INDEX uq_hotel_images_display_order ON public.hotel_images USING btree (hotel_id, display_order)` |

### room_type_images

Liên kết media ảnh thuộc đúng khách sạn với loại phòng; schema hiện không có is_cover riêng cho loại phòng.

**Nguồn tạo/thay cấu trúc:** `V20261118120000000__add_user_avatars_and_room_type_images.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `id` | `uuid` | Không | — | PK | Định danh bản ghi. |
| `hotel_id` | `uuid` | Không | — | FK → room_types (ghép) | Khách sạn sở hữu/phạm vi dữ liệu; xem FK ghép để biết mức ràng buộc. |
| `room_type_id` | `uuid` | Không | — | FK → room_types (ghép); UK ghép | Loại phòng liên quan. |
| `media_object_id` | `uuid` | Không | — | FK → media_objects; UK ghép | Media được gắn; ứng dụng còn kiểm tra trạng thái và phạm vi sở hữu. |
| `created_at` | `timestamp with time zone` | Không | — | — | Thời điểm tạo bản ghi. |

**Ràng buộc thật trong schema:**

- `fk_room_type_image_hotel`: `FOREIGN KEY (room_type_id, hotel_id) REFERENCES room_types(id, hotel_id) ON DELETE CASCADE`.
- `room_type_images_media_object_id_fkey`: `FOREIGN KEY (media_object_id) REFERENCES media_objects(id)`.
- `room_type_images_pkey`: `PRIMARY KEY (id)`.
- `uq_room_type_media`: `UNIQUE (room_type_id, media_object_id)`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `idx_room_type_images_media` | `CREATE INDEX idx_room_type_images_media ON public.room_type_images USING btree (media_object_id)` |
| `room_type_images_pkey` | `CREATE UNIQUE INDEX room_type_images_pkey ON public.room_type_images USING btree (id)` |
| `uq_room_type_media` | `CREATE UNIQUE INDEX uq_room_type_media ON public.room_type_images USING btree (room_type_id, media_object_id)` |

**Đọc theo ứng dụng:** Không có is_cover/display_order cho liên kết loại phòng. Một media có thể liên kết nhiều loại phòng trong cùng hotel nếu ứng dụng cho phép.

### user_avatars

Liên kết avatar hiện hành, tối đa một ảnh mỗi user và mỗi media chỉ thuộc một avatar.

**Nguồn tạo/thay cấu trúc:** `V20261118120000000__add_user_avatars_and_room_type_images.sql`.

| Cột | Kiểu PostgreSQL | Cho NULL | Mặc định/identity | Khóa | Ý nghĩa |
| --- | --- | --- | --- | --- | --- |
| `user_id` | `uuid` | Không | — | PK; FK → users | Tài khoản liên quan. |
| `media_object_id` | `uuid` | Không | — | FK → media_objects; UK | Media được gắn; ứng dụng còn kiểm tra trạng thái và phạm vi sở hữu. |

**Ràng buộc thật trong schema:**

- `user_avatars_media_object_id_fkey`: `FOREIGN KEY (media_object_id) REFERENCES media_objects(id)`.
- `user_avatars_media_object_id_key`: `UNIQUE (media_object_id)`.
- `user_avatars_pkey`: `PRIMARY KEY (user_id)`.
- `user_avatars_user_id_fkey`: `FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE`.

**Index (gồm index phục vụ PK/UNIQUE):**

| Tên | Định nghĩa PostgreSQL |
| --- | --- |
| `user_avatars_media_object_id_key` | `CREATE UNIQUE INDEX user_avatars_media_object_id_key ON public.user_avatars USING btree (media_object_id)` |
| `user_avatars_pkey` | `CREATE UNIQUE INDEX user_avatars_pkey ON public.user_avatars USING btree (user_id)` |

**Đọc theo ứng dụng:** PK user_id và UNIQUE media_object_id tạo liên kết tùy chọn một-một; thay avatar cập nhật liên kết hiện hành.

## 11. Enum PostgreSQL

| Kiểu enum | Giá trị theo thứ tự khai báo |
| --- | --- |
| `amenity_category__t` | `HOTEL`, `ROOM` |
| `booking_status__t` | `PENDING_PAYMENT`, `CONFIRMED`, `CHECKED_IN`, `CHECKED_OUT`, `CANCELLED`, `EXPIRED`, `NO_SHOW` |
| `booking_stay_status__t` | `CONFIRMED`, `CHECKED_IN`, `CHECKED_OUT`, `NO_SHOW` |
| `commission_basis__t` | `BEFORE_DISCOUNT`, `AFTER_DISCOUNT`, `AFTER_HOTEL_DISCOUNT` |
| `complaint_category__t` | `ROOM_CONDITION`, `SERVICE_QUALITY`, `STAFF_BEHAVIOR`, `BILLING`, `CANCELLATION_REFUND`, `OFF_PLATFORM_PAYMENT`, `OTHER` |
| `complaint_status__t` | `OPEN`, `IN_REVIEW`, `RESOLVED`, `REJECTED` |
| `hotel_contract_status__t` | `DRAFT`, `ACTIVE`, `EXPIRED`, `TERMINATED` |
| `hotel_member_role__t` | `HOTEL_MANAGER`, `RECEPTIONIST` |
| `hotel_status__t` | `DRAFT`, `ACTIVE`, `SUSPENDED`, `LOCKED` |
| `inventory_reservation_status__t` | `HELD`, `CONFIRMED`, `RELEASED` |
| `media_status__t` | `PENDING`, `READY`, `DELETED` |
| `room_assignment_status__t` | `ASSIGNED`, `CHECKED_IN`, `CHECKED_OUT`, `RELEASED` |
| `room_block_status__t` | `ACTIVE`, `RELEASED` |
| `room_readiness__t` | `READY`, `DIRTY` |
| `user_status__t` | `active`, `inactive`, `pending`, `banned` |

Các trạng thái dạng VARCHAR như payment/refund/voucher/review request được kiểm tra bằng CHECK tại bảng, không tính vào 15 enum PostgreSQL.

## 12. Trigger và sequence

| Bảng | Trigger | Định nghĩa |
| --- | --- | --- |
| `guest_reviews` | `trg_guest_review_immutable` | `CREATE TRIGGER trg_guest_review_immutable BEFORE UPDATE ON guest_reviews FOR EACH ROW EXECUTE FUNCTION protect_guest_review_content()` |
| `hotel_contracts` | `trg_hotel_contract_activation` | `CREATE TRIGGER trg_hotel_contract_activation BEFORE INSERT OR UPDATE ON hotel_contracts FOR EACH ROW EXECUTE FUNCTION track_hotel_contract_activation()` |
| `hotel_review_requests` | `trg_hotel_review_immutable` | `CREATE TRIGGER trg_hotel_review_immutable BEFORE UPDATE ON hotel_review_requests FOR EACH ROW EXECUTE FUNCTION protect_hotel_review_snapshot()` |
| `media_objects` | `trg_hotel_review_media` | `CREATE TRIGGER trg_hotel_review_media BEFORE UPDATE ON media_objects FOR EACH ROW EXECUTE FUNCTION protect_hotel_review_media()` |
| `voucher_redemptions` | `trg_voucher_redemption_snapshot` | `CREATE TRIGGER trg_voucher_redemption_snapshot BEFORE UPDATE ON voucher_redemptions FOR EACH ROW EXECUTE FUNCTION protect_voucher_redemption_snapshot()` |

| Sequence | Kiểu | Bắt đầu | Bước tăng |
| --- | --- | ---: | ---: |
| `hotel_contract_code_seq` | `bigint` | 1 | 1 |
| `roles_id_seq` | `integer` | 1 | 1 |

## 13. Khác biệt với thiết kế tháng 10

- Schema hiện tại không có `permissions`, `role_permissions`, `payment_attempts`, `payment_webhook_events`, `refunds`, `reviews`, `promotions`, `promotion_redemptions`, `user_images`, `notifications`, `outbox_events`, `booking_financials` hoặc `hotel_payouts`.
- Luồng thực dùng `payment_transactions`, `payment_refunds`, `payment_refund_actions`, `guest_reviews`, `hotel_vouchers`, `voucher_redemptions`, `booking_commissions`, `user_avatars` và các bảng hồ sơ/nhân sự/vận hành đã liệt kê.
- Không chuyển số liệu DBML cũ thành tuyên bố về môi trường đang chạy. Những ràng buộc chỉ có ở ứng dụng được ghi rõ; schema không tự chứng minh đầy đủ các quy tắc nghiệp vụ.

## 14. Phạm vi kiểm chứng

Đã dựng đủ 43 migration versioned trên PostgreSQL tạm, đọc catalog để kiểm đếm và đối chiếu schema cho tài liệu. Chưa chạy lại toàn bộ test backend, chưa xác nhận upload R2, email, thanh toán/hoàn tiền VNPay thật hoặc tình trạng triển khai.
