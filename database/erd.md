# ERD và quan hệ — Hotel Booking

**Ngày đối chiếu: 05/12/2026 · Backend `features/guest-reviews`, HEAD `8489b76` · 43 migration versioned.**

**49 bảng · 480 cột · 104 FK · 155 index (gồm index PK/UNIQUE) · 91 CHECK · 15 enum PostgreSQL · 5 trigger nghiệp vụ.**

Nguồn cấu trúc là `src/main/resources/db/migration/V*.sql` của backend, đã chạy tuần tự trên PostgreSQL 17.11 trong container kiểm tra độc lập. Không chạy seed demo/repeatable, không kết nối database local/staging/production; không tính `flyway_schema_history`. Đây là schema dựng từ source hiện tại, không phải xác nhận môi trường đã triển khai cùng phiên bản.

[Từ điển dữ liệu đầy đủ](data-dictionary.md) · [Quy tắc nghiệp vụ](../business/module-scope-and-rules-draft.md)

## 1. Quy ước và phạm vi

- Tám vùng dưới đây bao phủ đủ 49 bảng. Một bảng ngoài vùng có thể xuất hiện lại làm điểm nối; không cộng bảng lặp vào tổng.
- Mỗi đường nối trong tám ERD là một FK có thật. Bộ 104 FK chỉ liệt kê một lần ở mục 10; không vẽ FK suy diễn từ tên cột.
- `||` là một bản ghi cha bắt buộc, `|o` là cha có thể vắng khi FK NULL; phía con `o{` là 0..n, `o|` là 0..1 nếu FK được PK/UNIQUE bảo đảm duy nhất toàn bảng.
- Partial UNIQUE như chỉ một payment PENDING không biến toàn bộ quan hệ booking→payment thành một-một.
- Các cột được rút gọn để sơ đồ dễ đọc. PK/UK/FK ghép được chú thích trên các cột thành phần; không diễn giải từng cột thành UNIQUE riêng. Loại đường nối dùng thống nhất để biểu diễn FK.
- Ba bảng `room_inventory`, `hotel_financial_access`, `hotel_financial_access_history` còn trong schema; vai trò hiện hành xem từ điển.

## 2. Identity

```mermaid
erDiagram
    email_verification_tokens {
        uuid id PK
        uuid user_id FK
    }
    google_identities {
        varchar subject PK
        uuid user_id FK,UK
    }
    password_reset_tokens {
        uuid id PK
        uuid user_id FK
    }
    refresh_tokens {
        uuid id PK
        uuid user_id FK
    }
    roles {
        integer id PK
    }
    user_roles {
        uuid id PK
        uuid user_id FK,UK
        integer role_id FK,UK
    }
    user_status_changes {
        uuid id PK
        uuid user_id FK
        uuid actor_id FK
    }
    users {
        uuid id PK
        user_status__t status
        bigint version
    }
    roles ||--o{ user_roles : "role_id"
    users ||--o{ user_roles : "user_id"
    users ||--o{ email_verification_tokens : "user_id"
    users ||--o{ refresh_tokens : "user_id"
    users ||--o{ password_reset_tokens : "user_id"
    users ||--o{ user_status_changes : "actor_id"
    users ||--o{ user_status_changes : "user_id"
    users ||--o| google_identities : "user_id"
```

## 3. Hotel và tiện ích

```mermaid
erDiagram
    amenities {
        uuid id PK,UK
        varchar code UK
        varchar name
    }
    cities {
        uuid id PK
        varchar name
    }
    custom_amenities {
        uuid id PK
        uuid hotel_id FK
        uuid room_id FK
        varchar name
        bigint version
    }
    hotel_amenities {
        uuid hotel_id PK,FK
        uuid amenity_id PK,FK
        amenity_category__t amenity_category FK
    }
    hotel_members {
        uuid id PK
        uuid hotel_id FK,UK
        uuid user_id FK,UK
        hotel_member_role__t role UK
        bigint version
        uuid updated_by FK
    }
    hotel_status_history {
        uuid id PK
        uuid hotel_id FK
        uuid changed_by_user_id FK
    }
    hotels {
        uuid id PK
        uuid owner_user_id FK
        uuid city_id FK
        varchar name
        hotel_status__t status
        bigint version
    }
    room_amenities {
        uuid room_id PK,FK
        uuid amenity_id PK,FK
        amenity_category__t amenity_category FK
    }
    room_type_amenities {
        uuid room_type_id PK,FK
        uuid amenity_id PK,FK
        amenity_category__t amenity_category FK
    }
    room_types {
        uuid id PK,UK
        uuid hotel_id FK,UK
        varchar name
        bigint version
    }
    rooms {
        uuid id PK,UK
        uuid hotel_id FK,UK
        uuid room_type_id FK,UK
        uuid readiness_updated_by FK
        bigint version
    }
    users {
        uuid id PK
    }
    cities ||--o{ hotels : "city_id"
    users ||--o{ hotels : "owner_user_id"
    hotels ||--o{ room_types : "hotel_id"
    hotels ||--o{ rooms : "hotel_id"
    users |o--o{ rooms : "readiness_updated_by"
    room_types ||--o{ rooms : "room_type_id, hotel_id"
    hotels ||--o{ hotel_members : "hotel_id"
    users |o--o{ hotel_members : "updated_by"
    users ||--o{ hotel_members : "user_id"
    amenities ||--o{ hotel_amenities : "amenity_id, amenity_category"
    hotels ||--o{ hotel_amenities : "hotel_id"
    amenities ||--o{ room_type_amenities : "amenity_id, amenity_category"
    room_types ||--o{ room_type_amenities : "room_type_id"
    amenities ||--o{ room_amenities : "amenity_id, amenity_category"
    rooms ||--o{ room_amenities : "room_id"
    hotels ||--o{ custom_amenities : "hotel_id"
    rooms |o--o{ custom_amenities : "room_id, hotel_id"
    users ||--o{ hotel_status_history : "changed_by_user_id"
    hotels ||--o{ hotel_status_history : "hotel_id"
```

## 4. Hồ sơ duyệt khách sạn

```mermaid
erDiagram
    hotel_review_request_images {
        uuid request_id PK,FK
        uuid media_id PK,FK
    }
    hotel_review_requests {
        uuid id PK
        uuid hotel_id FK
        varchar status
        uuid submitted_by FK
        uuid reviewed_by FK
        bigint version
    }
    hotels {
        uuid id PK
        uuid owner_user_id FK
        uuid city_id FK
    }
    media_objects {
        uuid id PK
        uuid hotel_id FK
        uuid created_by_user_id FK
    }
    users {
        uuid id PK
    }
    hotels ||--o{ hotel_review_requests : "hotel_id"
    users |o--o{ hotel_review_requests : "reviewed_by"
    users ||--o{ hotel_review_requests : "submitted_by"
    media_objects ||--o{ hotel_review_request_images : "media_id"
    hotel_review_requests ||--o{ hotel_review_request_images : "request_id"
```

## 5. Inventory và vận hành lưu trú

```mermaid
erDiagram
    booking_stay_operations {
        uuid booking_id PK
        uuid hotel_id FK
        booking_stay_status__t stay_status
        uuid late_arrival_recorded_by FK
        uuid checked_in_by FK
        uuid checked_out_by FK
        uuid no_show_marked_by FK
    }
    hotels {
        uuid id PK
        uuid owner_user_id FK
        uuid city_id FK
    }
    inventory_reservations {
        uuid id PK
        uuid booking_item_id
        uuid room_type_id FK
        inventory_reservation_status__t status
        uuid booking_id
    }
    room_assignments {
        uuid id PK
        uuid hotel_id FK
        uuid booking_id
        uuid booking_item_id
        uuid room_type_id FK
        uuid room_id FK
        date start_date
        date end_date
        room_assignment_status__t status
        uuid assigned_by_user_id FK
        uuid checked_in_by_user_id FK
        uuid checked_out_by_user_id FK
        uuid released_by_user_id FK
    }
    room_blocks {
        uuid id PK
        uuid hotel_id FK
        uuid room_type_id FK
        uuid room_id FK
        date start_date
        date end_date
        room_block_status__t status
        uuid created_by_user_id FK
        uuid released_by_user_id FK
        uuid updated_by_user_id FK
    }
    room_inventory {
        uuid room_type_id PK,FK
        date inventory_date PK
    }
    room_types {
        uuid id PK,UK
        uuid hotel_id FK,UK
    }
    rooms {
        uuid id PK,UK
        uuid hotel_id FK,UK
        uuid room_type_id FK,UK
        uuid readiness_updated_by FK
    }
    users {
        uuid id PK
    }
    room_types ||--o{ room_inventory : "room_type_id"
    users ||--o{ room_blocks : "created_by_user_id"
    hotels ||--o{ room_blocks : "hotel_id"
    users |o--o{ room_blocks : "released_by_user_id"
    rooms |o--o{ room_blocks : "room_id"
    room_types ||--o{ room_blocks : "room_type_id"
    users |o--o{ room_blocks : "updated_by_user_id"
    room_types ||--o{ inventory_reservations : "room_type_id"
    users |o--o{ room_assignments : "assigned_by_user_id"
    users |o--o{ room_assignments : "checked_in_by_user_id"
    users |o--o{ room_assignments : "checked_out_by_user_id"
    hotels ||--o{ room_assignments : "hotel_id"
    users |o--o{ room_assignments : "released_by_user_id"
    rooms ||--o{ room_assignments : "room_id"
    room_types ||--o{ room_assignments : "room_type_id"
    users |o--o{ booking_stay_operations : "checked_in_by"
    users |o--o{ booking_stay_operations : "checked_out_by"
    hotels ||--o{ booking_stay_operations : "hotel_id"
    users |o--o{ booking_stay_operations : "late_arrival_recorded_by"
    users |o--o{ booking_stay_operations : "no_show_marked_by"
```

## 6. Pricing và voucher

```mermaid
erDiagram
    bookings {
        uuid id PK,UK
        uuid customer_id FK
        uuid hotel_id FK,UK
    }
    hotel_vouchers {
        uuid id PK
        uuid hotel_id FK,UK
        varchar code UK
        varchar name
        uuid created_by FK
        bigint version
    }
    hotels {
        uuid id PK
        uuid owner_user_id FK
        uuid city_id FK
    }
    room_rates {
        uuid room_type_id PK,FK
        date rate_date PK
        bigint amount
        uuid updated_by_user_id FK
    }
    room_types {
        uuid id PK,UK
        uuid hotel_id FK,UK
    }
    users {
        uuid id PK
    }
    voucher_redemptions {
        uuid booking_id PK,FK
        uuid voucher_id FK
        varchar code
        varchar status
    }
    room_types ||--o{ room_rates : "room_type_id"
    users |o--o{ room_rates : "updated_by_user_id"
    users ||--o{ hotel_vouchers : "created_by"
    hotels ||--o{ hotel_vouchers : "hotel_id"
    bookings ||--o| voucher_redemptions : "booking_id"
    hotel_vouchers ||--o{ voucher_redemptions : "voucher_id"
```

## 7. Booking, khiếu nại và đánh giá

```mermaid
erDiagram
    booking_commissions {
        uuid booking_id PK,FK
        uuid contract_id FK
        uuid owner_user_id FK
    }
    booking_items {
        uuid id PK,UK
        uuid booking_id FK
        uuid hotel_id FK
        uuid room_type_id FK,UK
    }
    booking_night_prices {
        uuid booking_item_id PK,FK
        date stay_date PK
    }
    booking_status_history {
        uuid id PK
        uuid booking_id FK
        uuid changed_by_user_id FK
    }
    bookings {
        uuid id PK,UK
        uuid customer_id FK
        uuid hotel_id FK,UK
        date check_in
        date check_out
        booking_status__t status
        bigint total_amount
        bigint version
        varchar cancellation_policy_snapshot
    }
    complaint_actions {
        uuid id PK
        uuid complaint_id FK,UK
        uuid actor_user_id FK
        bigint version UK
    }
    complaints {
        uuid id PK
        uuid booking_id FK
        uuid customer_id FK
        uuid hotel_id FK
        complaint_status__t status
        bigint version
    }
    guest_reviews {
        uuid id PK
        uuid booking_id FK,UK
        uuid customer_id FK
        uuid hotel_id FK
        smallint rating
        uuid replied_by FK
        bigint version
    }
    hotel_contracts {
        uuid id PK
        uuid hotel_id FK
        uuid owner_user_id FK
        uuid created_by_user_id FK
    }
    hotels {
        uuid id PK
        uuid owner_user_id FK
        uuid city_id FK
    }
    room_types {
        uuid id PK,UK
        uuid hotel_id FK,UK
    }
    users {
        uuid id PK
    }
    users ||--o{ bookings : "customer_id"
    hotels ||--o{ bookings : "hotel_id"
    bookings ||--o{ booking_items : "booking_id, hotel_id"
    room_types ||--o{ booking_items : "room_type_id, hotel_id"
    booking_items ||--o{ booking_night_prices : "booking_item_id"
    users |o--o{ booking_status_history : "changed_by_user_id"
    bookings ||--o{ booking_status_history : "booking_id"
    bookings ||--o| booking_commissions : "booking_id"
    hotel_contracts ||--o{ booking_commissions : "contract_id"
    users ||--o{ booking_commissions : "owner_user_id"
    bookings ||--o{ complaints : "booking_id, hotel_id"
    users ||--o{ complaints : "customer_id"
    users ||--o{ complaint_actions : "actor_user_id"
    complaints ||--o{ complaint_actions : "complaint_id"
    bookings ||--o| guest_reviews : "booking_id"
    users ||--o{ guest_reviews : "customer_id"
    hotels ||--o{ guest_reviews : "hotel_id"
    users |o--o{ guest_reviews : "replied_by"
```

## 8. Payment và hợp đồng

```mermaid
erDiagram
    bookings {
        uuid id PK,UK
        uuid customer_id FK
        uuid hotel_id FK,UK
    }
    hotel_contract_renewals {
        uuid next_contract_id PK,FK
        uuid previous_contract_id FK
    }
    hotel_contracts {
        uuid id PK
        uuid hotel_id FK
        uuid owner_user_id FK
        hotel_contract_status__t status
        uuid created_by_user_id FK
    }
    hotel_financial_access {
        uuid id PK
        uuid hotel_id FK,UK
        uuid user_id FK,UK
        uuid granted_by_user_id FK
        bigint version
    }
    hotel_financial_access_history {
        uuid id PK
        uuid financial_access_id FK
        bigint version
        uuid changed_by_user_id FK
    }
    hotels {
        uuid id PK
        uuid owner_user_id FK
        uuid city_id FK
    }
    payment_refund_actions {
        uuid id PK
        uuid refund_id FK,UK
        uuid actor_id FK
        bigint version UK
    }
    payment_refunds {
        uuid id PK
        uuid payment_id FK,UK
        uuid booking_id FK
        uuid customer_id FK
        uuid hotel_id FK
        bigint amount
        varchar status
        bigint version
    }
    payment_transactions {
        uuid id PK
        uuid booking_id FK
        uuid customer_id FK
        varchar status
        boolean booking_confirmed
    }
    users {
        uuid id PK
    }
    bookings ||--o{ payment_transactions : "booking_id"
    users ||--o{ payment_transactions : "customer_id"
    bookings ||--o{ payment_refunds : "booking_id"
    users ||--o{ payment_refunds : "customer_id"
    hotels ||--o{ payment_refunds : "hotel_id"
    payment_transactions ||--o| payment_refunds : "payment_id"
    users ||--o{ payment_refund_actions : "actor_id"
    payment_refunds ||--o{ payment_refund_actions : "refund_id"
    users ||--o{ hotel_contracts : "created_by_user_id"
    hotels ||--o{ hotel_contracts : "hotel_id"
    users ||--o{ hotel_contracts : "owner_user_id"
    hotel_contracts ||--o| hotel_contract_renewals : "next_contract_id"
    hotel_contracts ||--o{ hotel_contract_renewals : "previous_contract_id"
    users ||--o{ hotel_financial_access : "granted_by_user_id"
    hotels ||--o{ hotel_financial_access : "hotel_id"
    users ||--o{ hotel_financial_access : "user_id"
    users ||--o{ hotel_financial_access_history : "changed_by_user_id"
    hotel_financial_access ||--o{ hotel_financial_access_history : "financial_access_id"
```

## 9. Media

```mermaid
erDiagram
    hotel_image_albums {
        uuid id PK,UK
        uuid hotel_id FK,UK
        varchar name
    }
    hotel_images {
        uuid hotel_id PK,FK,UK
        uuid media_object_id PK,FK
        uuid album_id FK
    }
    hotels {
        uuid id PK
        uuid owner_user_id FK
        uuid city_id FK
    }
    media_objects {
        uuid id PK
        uuid hotel_id FK
        media_status__t status
        uuid created_by_user_id FK
    }
    room_type_images {
        uuid id PK
        uuid hotel_id FK
        uuid room_type_id FK,UK
        uuid media_object_id FK,UK
    }
    room_types {
        uuid id PK,UK
        uuid hotel_id FK,UK
    }
    user_avatars {
        uuid user_id PK,FK
        uuid media_object_id FK,UK
    }
    users {
        uuid id PK
    }
    users ||--o{ media_objects : "created_by_user_id"
    hotels |o--o{ media_objects : "hotel_id"
    hotels ||--o{ hotel_image_albums : "hotel_id"
    hotel_image_albums |o--o{ hotel_images : "hotel_id, album_id"
    hotels ||--o{ hotel_images : "hotel_id"
    media_objects ||--o{ hotel_images : "media_object_id"
    room_types ||--o{ room_type_images : "room_type_id, hotel_id"
    media_objects ||--o{ room_type_images : "media_object_id"
    media_objects ||--o| user_avatars : "media_object_id"
    users ||--o| user_avatars : "user_id"
```

## 10. Toàn bộ 104 khóa ngoại

Mỗi dòng là một ràng buộc vật lý. `NO ACTION` là hành vi mặc định khi migration không khai báo hành vi riêng. FK ghép được giữ nguyên cặp bộ cột.

| STT | Bảng con | Tên FK | Cột con → Bảng cha (cột) | ON DELETE | ON UPDATE |
| ---: | --- | --- | --- | --- | --- |
| 1 | `booking_commissions` | `booking_commissions_booking_id_fkey` | `(booking_id) → bookings (id)` | CASCADE | NO ACTION |
| 2 | `booking_commissions` | `booking_commissions_contract_id_fkey` | `(contract_id) → hotel_contracts (id)` | RESTRICT | NO ACTION |
| 3 | `booking_commissions` | `booking_commissions_owner_user_id_fkey` | `(owner_user_id) → users (id)` | RESTRICT | NO ACTION |
| 4 | `booking_items` | `fk_booking_items_booking_hotel` | `(booking_id, hotel_id) → bookings (id, hotel_id)` | CASCADE | NO ACTION |
| 5 | `booking_items` | `fk_booking_items_room_type_hotel` | `(room_type_id, hotel_id) → room_types (id, hotel_id)` | RESTRICT | NO ACTION |
| 6 | `booking_night_prices` | `fk_booking_night_prices_booking_item` | `(booking_item_id) → booking_items (id)` | CASCADE | NO ACTION |
| 7 | `booking_status_history` | `fk_booking_status_history_actor` | `(changed_by_user_id) → users (id)` | SET NULL | NO ACTION |
| 8 | `booking_status_history` | `fk_booking_status_history_booking` | `(booking_id) → bookings (id)` | CASCADE | NO ACTION |
| 9 | `booking_stay_operations` | `booking_stay_operations_checked_in_by_fkey` | `(checked_in_by) → users (id)` | SET NULL | NO ACTION |
| 10 | `booking_stay_operations` | `booking_stay_operations_checked_out_by_fkey` | `(checked_out_by) → users (id)` | SET NULL | NO ACTION |
| 11 | `booking_stay_operations` | `booking_stay_operations_hotel_id_fkey` | `(hotel_id) → hotels (id)` | CASCADE | NO ACTION |
| 12 | `booking_stay_operations` | `booking_stay_operations_late_arrival_recorded_by_fkey` | `(late_arrival_recorded_by) → users (id)` | SET NULL | NO ACTION |
| 13 | `booking_stay_operations` | `booking_stay_operations_no_show_marked_by_fkey` | `(no_show_marked_by) → users (id)` | SET NULL | NO ACTION |
| 14 | `bookings` | `fk_bookings_customer` | `(customer_id) → users (id)` | RESTRICT | NO ACTION |
| 15 | `bookings` | `fk_bookings_hotel` | `(hotel_id) → hotels (id)` | RESTRICT | NO ACTION |
| 16 | `complaint_actions` | `complaint_actions_actor_user_id_fkey` | `(actor_user_id) → users (id)` | RESTRICT | NO ACTION |
| 17 | `complaint_actions` | `complaint_actions_complaint_id_fkey` | `(complaint_id) → complaints (id)` | RESTRICT | NO ACTION |
| 18 | `complaints` | `fk_complaints_booking_hotel` | `(booking_id, hotel_id) → bookings (id, hotel_id)` | RESTRICT | NO ACTION |
| 19 | `complaints` | `fk_complaints_customer` | `(customer_id) → users (id)` | RESTRICT | NO ACTION |
| 20 | `custom_amenities` | `custom_amenities_hotel_id_fkey` | `(hotel_id) → hotels (id)` | CASCADE | NO ACTION |
| 21 | `custom_amenities` | `fk_custom_amenities_room_hotel` | `(room_id, hotel_id) → rooms (id, hotel_id)` | CASCADE | NO ACTION |
| 22 | `email_verification_tokens` | `email_verification_tokens_user_id_fkey` | `(user_id) → users (id)` | NO ACTION | NO ACTION |
| 23 | `google_identities` | `google_identities_user_id_fkey` | `(user_id) → users (id)` | NO ACTION | NO ACTION |
| 24 | `guest_reviews` | `guest_reviews_booking_id_fkey` | `(booking_id) → bookings (id)` | NO ACTION | NO ACTION |
| 25 | `guest_reviews` | `guest_reviews_customer_id_fkey` | `(customer_id) → users (id)` | NO ACTION | NO ACTION |
| 26 | `guest_reviews` | `guest_reviews_hotel_id_fkey` | `(hotel_id) → hotels (id)` | NO ACTION | NO ACTION |
| 27 | `guest_reviews` | `guest_reviews_replied_by_fkey` | `(replied_by) → users (id)` | NO ACTION | NO ACTION |
| 28 | `hotel_amenities` | `fk_hotel_amenities_amenity` | `(amenity_id, amenity_category) → amenities (id, category)` | NO ACTION | NO ACTION |
| 29 | `hotel_amenities` | `fk_hotel_amenities_hotel` | `(hotel_id) → hotels (id)` | CASCADE | NO ACTION |
| 30 | `hotel_contract_renewals` | `hotel_contract_renewals_next_contract_id_fkey` | `(next_contract_id) → hotel_contracts (id)` | NO ACTION | NO ACTION |
| 31 | `hotel_contract_renewals` | `hotel_contract_renewals_previous_contract_id_fkey` | `(previous_contract_id) → hotel_contracts (id)` | NO ACTION | NO ACTION |
| 32 | `hotel_contracts` | `hotel_contracts_created_by_user_id_fkey` | `(created_by_user_id) → users (id)` | NO ACTION | NO ACTION |
| 33 | `hotel_contracts` | `hotel_contracts_hotel_id_fkey` | `(hotel_id) → hotels (id)` | CASCADE | NO ACTION |
| 34 | `hotel_contracts` | `hotel_contracts_owner_user_id_fkey` | `(owner_user_id) → users (id)` | NO ACTION | NO ACTION |
| 35 | `hotel_financial_access` | `hotel_financial_access_granted_by_user_id_fkey` | `(granted_by_user_id) → users (id)` | NO ACTION | NO ACTION |
| 36 | `hotel_financial_access` | `hotel_financial_access_hotel_id_fkey` | `(hotel_id) → hotels (id)` | CASCADE | NO ACTION |
| 37 | `hotel_financial_access` | `hotel_financial_access_user_id_fkey` | `(user_id) → users (id)` | CASCADE | NO ACTION |
| 38 | `hotel_financial_access_history` | `hotel_financial_access_history_changed_by_user_id_fkey` | `(changed_by_user_id) → users (id)` | NO ACTION | NO ACTION |
| 39 | `hotel_financial_access_history` | `hotel_financial_access_history_financial_access_id_fkey` | `(financial_access_id) → hotel_financial_access (id)` | CASCADE | NO ACTION |
| 40 | `hotel_image_albums` | `hotel_image_albums_hotel_id_fkey` | `(hotel_id) → hotels (id)` | NO ACTION | NO ACTION |
| 41 | `hotel_images` | `fk_hotel_images_album` | `(hotel_id, album_id) → hotel_image_albums (hotel_id, id)` | NO ACTION | NO ACTION |
| 42 | `hotel_images` | `hotel_images_hotel_id_fkey` | `(hotel_id) → hotels (id)` | NO ACTION | NO ACTION |
| 43 | `hotel_images` | `hotel_images_media_object_id_fkey` | `(media_object_id) → media_objects (id)` | NO ACTION | NO ACTION |
| 44 | `hotel_members` | `hotel_members_hotel_id_fkey` | `(hotel_id) → hotels (id)` | CASCADE | NO ACTION |
| 45 | `hotel_members` | `hotel_members_updated_by_fkey` | `(updated_by) → users (id)` | SET NULL | NO ACTION |
| 46 | `hotel_members` | `hotel_members_user_id_fkey` | `(user_id) → users (id)` | CASCADE | NO ACTION |
| 47 | `hotel_review_request_images` | `hotel_review_request_images_media_id_fkey` | `(media_id) → media_objects (id)` | NO ACTION | NO ACTION |
| 48 | `hotel_review_request_images` | `hotel_review_request_images_request_id_fkey` | `(request_id) → hotel_review_requests (id)` | NO ACTION | NO ACTION |
| 49 | `hotel_review_requests` | `hotel_review_requests_hotel_id_fkey` | `(hotel_id) → hotels (id)` | NO ACTION | NO ACTION |
| 50 | `hotel_review_requests` | `hotel_review_requests_reviewed_by_fkey` | `(reviewed_by) → users (id)` | NO ACTION | NO ACTION |
| 51 | `hotel_review_requests` | `hotel_review_requests_submitted_by_fkey` | `(submitted_by) → users (id)` | NO ACTION | NO ACTION |
| 52 | `hotel_status_history` | `fk_hotel_status_history_actor` | `(changed_by_user_id) → users (id)` | NO ACTION | NO ACTION |
| 53 | `hotel_status_history` | `fk_hotel_status_history_hotel` | `(hotel_id) → hotels (id)` | NO ACTION | NO ACTION |
| 54 | `hotel_vouchers` | `hotel_vouchers_created_by_fkey` | `(created_by) → users (id)` | NO ACTION | NO ACTION |
| 55 | `hotel_vouchers` | `hotel_vouchers_hotel_id_fkey` | `(hotel_id) → hotels (id)` | NO ACTION | NO ACTION |
| 56 | `hotels` | `fk_hotels_city` | `(city_id) → cities (id)` | NO ACTION | NO ACTION |
| 57 | `hotels` | `fk_hotels_owner` | `(owner_user_id) → users (id)` | NO ACTION | NO ACTION |
| 58 | `inventory_reservations` | `inventory_reservations_room_type_id_fkey` | `(room_type_id) → room_types (id)` | CASCADE | NO ACTION |
| 59 | `media_objects` | `media_objects_created_by_user_id_fkey` | `(created_by_user_id) → users (id)` | NO ACTION | NO ACTION |
| 60 | `media_objects` | `media_objects_hotel_id_fkey` | `(hotel_id) → hotels (id)` | NO ACTION | NO ACTION |
| 61 | `password_reset_tokens` | `fk_password_reset_tokens_user` | `(user_id) → users (id)` | CASCADE | NO ACTION |
| 62 | `payment_refund_actions` | `payment_refund_actions_actor_id_fkey` | `(actor_id) → users (id)` | NO ACTION | NO ACTION |
| 63 | `payment_refund_actions` | `payment_refund_actions_refund_id_fkey` | `(refund_id) → payment_refunds (id)` | NO ACTION | NO ACTION |
| 64 | `payment_refunds` | `payment_refunds_booking_id_fkey` | `(booking_id) → bookings (id)` | NO ACTION | NO ACTION |
| 65 | `payment_refunds` | `payment_refunds_customer_id_fkey` | `(customer_id) → users (id)` | NO ACTION | NO ACTION |
| 66 | `payment_refunds` | `payment_refunds_hotel_id_fkey` | `(hotel_id) → hotels (id)` | NO ACTION | NO ACTION |
| 67 | `payment_refunds` | `payment_refunds_payment_id_fkey` | `(payment_id) → payment_transactions (id)` | NO ACTION | NO ACTION |
| 68 | `payment_transactions` | `payment_transactions_booking_id_fkey` | `(booking_id) → bookings (id)` | RESTRICT | NO ACTION |
| 69 | `payment_transactions` | `payment_transactions_customer_id_fkey` | `(customer_id) → users (id)` | RESTRICT | NO ACTION |
| 70 | `refresh_tokens` | `refresh_tokens_user_id_fkey` | `(user_id) → users (id)` | NO ACTION | NO ACTION |
| 71 | `room_amenities` | `fk_room_amenities_catalog` | `(amenity_id, amenity_category) → amenities (id, category)` | NO ACTION | NO ACTION |
| 72 | `room_amenities` | `room_amenities_room_id_fkey` | `(room_id) → rooms (id)` | CASCADE | NO ACTION |
| 73 | `room_assignments` | `room_assignments_assigned_by_user_id_fkey` | `(assigned_by_user_id) → users (id)` | SET NULL | NO ACTION |
| 74 | `room_assignments` | `room_assignments_checked_in_by_user_id_fkey` | `(checked_in_by_user_id) → users (id)` | SET NULL | NO ACTION |
| 75 | `room_assignments` | `room_assignments_checked_out_by_user_id_fkey` | `(checked_out_by_user_id) → users (id)` | SET NULL | NO ACTION |
| 76 | `room_assignments` | `room_assignments_hotel_id_fkey` | `(hotel_id) → hotels (id)` | CASCADE | NO ACTION |
| 77 | `room_assignments` | `room_assignments_released_by_user_id_fkey` | `(released_by_user_id) → users (id)` | SET NULL | NO ACTION |
| 78 | `room_assignments` | `room_assignments_room_id_fkey` | `(room_id) → rooms (id)` | RESTRICT | NO ACTION |
| 79 | `room_assignments` | `room_assignments_room_type_id_fkey` | `(room_type_id) → room_types (id)` | CASCADE | NO ACTION |
| 80 | `room_blocks` | `room_blocks_created_by_user_id_fkey` | `(created_by_user_id) → users (id)` | NO ACTION | NO ACTION |
| 81 | `room_blocks` | `room_blocks_hotel_id_fkey` | `(hotel_id) → hotels (id)` | CASCADE | NO ACTION |
| 82 | `room_blocks` | `room_blocks_released_by_user_id_fkey` | `(released_by_user_id) → users (id)` | NO ACTION | NO ACTION |
| 83 | `room_blocks` | `room_blocks_room_id_fkey` | `(room_id) → rooms (id)` | SET NULL | NO ACTION |
| 84 | `room_blocks` | `room_blocks_room_type_id_fkey` | `(room_type_id) → room_types (id)` | CASCADE | NO ACTION |
| 85 | `room_blocks` | `room_blocks_updated_by_user_id_fkey` | `(updated_by_user_id) → users (id)` | NO ACTION | NO ACTION |
| 86 | `room_inventory` | `room_inventory_room_type_id_fkey` | `(room_type_id) → room_types (id)` | CASCADE | NO ACTION |
| 87 | `room_rates` | `room_rates_room_type_id_fkey` | `(room_type_id) → room_types (id)` | CASCADE | NO ACTION |
| 88 | `room_rates` | `room_rates_updated_by_user_id_fkey` | `(updated_by_user_id) → users (id)` | SET NULL | NO ACTION |
| 89 | `room_type_amenities` | `fk_room_type_amenities_amenity` | `(amenity_id, amenity_category) → amenities (id, category)` | NO ACTION | NO ACTION |
| 90 | `room_type_amenities` | `fk_room_type_amenities_room_type` | `(room_type_id) → room_types (id)` | CASCADE | NO ACTION |
| 91 | `room_type_images` | `fk_room_type_image_hotel` | `(room_type_id, hotel_id) → room_types (id, hotel_id)` | CASCADE | NO ACTION |
| 92 | `room_type_images` | `room_type_images_media_object_id_fkey` | `(media_object_id) → media_objects (id)` | NO ACTION | NO ACTION |
| 93 | `room_types` | `fk_room_types_hotel` | `(hotel_id) → hotels (id)` | NO ACTION | NO ACTION |
| 94 | `rooms` | `fk_rooms_hotel` | `(hotel_id) → hotels (id)` | NO ACTION | NO ACTION |
| 95 | `rooms` | `fk_rooms_readiness_updated_by` | `(readiness_updated_by) → users (id)` | NO ACTION | NO ACTION |
| 96 | `rooms` | `fk_rooms_room_type_hotel` | `(room_type_id, hotel_id) → room_types (id, hotel_id)` | NO ACTION | NO ACTION |
| 97 | `user_avatars` | `user_avatars_media_object_id_fkey` | `(media_object_id) → media_objects (id)` | NO ACTION | NO ACTION |
| 98 | `user_avatars` | `user_avatars_user_id_fkey` | `(user_id) → users (id)` | CASCADE | NO ACTION |
| 99 | `user_roles` | `user_roles_role_id_fkey` | `(role_id) → roles (id)` | NO ACTION | NO ACTION |
| 100 | `user_roles` | `user_roles_user_id_fkey` | `(user_id) → users (id)` | NO ACTION | NO ACTION |
| 101 | `user_status_changes` | `user_status_changes_actor_id_fkey` | `(actor_id) → users (id)` | NO ACTION | NO ACTION |
| 102 | `user_status_changes` | `user_status_changes_user_id_fkey` | `(user_id) → users (id)` | NO ACTION | NO ACTION |
| 103 | `voucher_redemptions` | `voucher_redemptions_booking_id_fkey` | `(booking_id) → bookings (id)` | NO ACTION | NO ACTION |
| 104 | `voucher_redemptions` | `voucher_redemptions_voucher_id_fkey` | `(voucher_id) → hotel_vouchers (id)` | NO ACTION | NO ACTION |

## 11. Liên kết do ứng dụng quản lý, chưa có FK

| Cột | Đối tượng logic | Cách hiểu |
| --- | --- | --- |
| `inventory_reservations.booking_id` | `bookings.id` | Ứng dụng giữ/xác nhận/giải phóng theo booking; DB chỉ FK room_type_id. |
| `inventory_reservations.booking_item_id` | `booking_items.id` | Liên kết hạng mục theo logic, chưa có FK. |
| `room_assignments.booking_id`, `booking_item_id` | Booking và booking item | Được kiểm tra khi gán/vận hành; schema không FK tới hai bảng này. |
| `booking_stay_operations.booking_id` | `bookings.id` | PK một dòng vận hành/booking nhưng chưa có FK; trạng thái đồng bộ qua ứng dụng. |
| `hotel_financial_access_history.hotel_id`, `user_id` | Snapshot hotel/user của quyền tài chính cũ | Không có FK cho hai cột này; vẫn có FK financial_access_id và changed_by_user_id. |
| `refresh_tokens.family_id` | Nhóm phiên refresh | Không tham chiếu bảng family riêng. |

## 12. Các lực lượng quan hệ cần chú ý

- `bookings` → `booking_items`: một đơn có 0..n dòng ở mức FK; điều kiện phải có ít nhất một hạng mục được ứng dụng bảo vệ.
- `bookings` → `booking_commissions`, `voucher_redemptions`, `guest_reviews`: mỗi đơn có tối đa một dòng từng loại. Không bắt buộc đơn nào cũng có snapshot/mã/đánh giá.
- `payment_transactions` → `payment_refunds`: mỗi lần thu có tối đa một khoản hoàn; một booking có thể có nhiều lần thu và nhiều khoản hoàn từ những lần thu khác nhau.
- `hotel_contracts` → `hotel_contract_renewals`: một hợp đồng là hợp đồng kế tiếp của tối đa một liên kết; ở vai trò hợp đồng gốc có thể được tham chiếu bởi nhiều liên kết theo schema.
- `users` ↔ `google_identities` và `users` ↔ `user_avatars`: tùy chọn một-một. Không suy ra mọi tài khoản đều đăng nhập Google hoặc có avatar.
- `hotel_images.album_id` nullable nên ảnh có thể không thuộc album; FK ghép `(hotel_id, album_id)` giữ album trong đúng hotel khi được gán.

## 13. Schema bảo vệ được gì và còn cần ứng dụng

- PK/UNIQUE/FK/CHECK, exclusion kỳ ACTIVE của hợp đồng và các trigger snapshot là ràng buộc thực, xem chi tiết ở từ điển.
- Kiểm tra đúng người/khách sạn, sức chứa, đủ phòng vật lý liên tục, không chồng lịch gán/chặn, giữ chỗ còn hạn và tổng tiền hoàn không vượt khoản thu cần phối hợp ở ứng dụng; không suy ra chỉ từ sự tồn tại FK.
- `room_assignments` có index kiểm tra lịch nhưng không có exclusion constraint chống chồng lịch. `hotel_members` chỉ UNIQUE `(hotel_id,user_id,role)`; điều kiện một phân công ACTIVE được kiểm tra trong transaction.
- Không có bảng chi trả Owner, outbox hoặc webhook event riêng trong schema hiện tại; không vẽ bổ sung theo thiết kế cũ.

## 14. Kiểm chứng lần cập nhật

Đã chạy đủ 43 migration versioned trên PostgreSQL tạm và lấy schema từ catalog. ERD và danh sách FK được sinh từ cùng snapshot với từ điển dữ liệu; mỗi FK xuất hiện đúng một lần trong vùng sở hữu bảng con. Chưa xác nhận schema của môi trường triển khai hoặc chạy lại toàn bộ test nghiệp vụ.
