# UC-050 — Cập nhật ảnh đại diện

[Mục lục module Media](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-050 |
| Mục tiêu | Người dùng thay ảnh đại diện hiện hành của chính mình. |
| Tác nhân chính | Người dùng (xem [quy ước tác nhân](README.md#tác-nhân-và-quyền)). |
| Điều kiện trước | Đã đăng nhập bằng tài khoản hợp lệ; R2 được bật; có tệp ảnh đáp ứng kiểm tra nội dung và giới hạn upload. |
| Kết quả | Media mới USER_IMAGE ở READY và được đặt làm avatar hiện tại trong user_avatars; trả mediaId mới. |

## Sơ đồ Use Case

![UML UC-050 — Cập nhật ảnh đại diện](diagrams/UC-050-update-user-avatar.svg)

[Nguồn PlantUML](diagrams/UC-050-update-user-avatar.puml)

## Luồng chính

1. Người dùng xem avatar hiện tại nếu có rồi chọn ảnh mới.
2. Hệ thống kiểm tệp, tạo media PENDING và tải lên R2; khi thành công chuyển READY và thay liên kết avatar của người dùng.
3. Client nhận mediaId, gọi API access để lấy URL tạm thời và hiển thị ảnh.

## Ngoại lệ và ràng buộc

- Dùng cùng kiểm tra JPEG/PNG/WebP, mặc định tối đa 5 MiB và 16.000.000 pixel; không chấp nhận tệp rỗng/sai/không giải mã được. Upload lỗi không được báo đã thay avatar thành công.
- Chưa có avatar: GET trả mediaId=null. Mỗi user có một liên kết avatar hiện hành; thay liên kết không tự xóa file cũ và không sửa snapshot tên/liên hệ của booking trước.
- Chỉ chính người tạo và đang có ảnh đó làm avatar hiện hành được cấp URL mới. Avatar của người khác hoặc avatar cũ sau khi thay không được cấp URL mới; không coi đây là cơ chế thu hồi tức thì URL đã phát.
- Chưa có endpoint xóa avatar hoặc sửa avatar người khác trong bộ controller hiện tại. Không dùng API ảnh hotel để cập nhật avatar.

## Tham chiếu

- API: `GET /api/v1/users/me/avatar`.
- API: `PUT /api/v1/users/me/avatar`.
- API: `GET /api/v1/media/{mediaId}/access`.
- Quy tắc: `MD-01`, `MD-02`, `MD-05`, `MD-06` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source: `media/api/controller/MediaController.java`, `media/application/usecase/impl/ImageUploadService.java`, `media/application/usecase/impl/GetMediaAccessService.java`, `media/infrastructure/config/MediaConfig.java`, `media/infrastructure/persistence/adapter/JpaUserAvatarRepositoryAdapter.java`, `shared/security/SecurityConfig.java`.
- Đối chiếu 05/12/2026, backend HEAD `8489b76`. Đường Java tương đối với `src/main/java/com/team/hotelbooking/`; chưa chạy lại API/test backend ở lượt này.
