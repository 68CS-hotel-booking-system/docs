# UC-003 — Đăng ký tài khoản

[Mục lục module Auth](README.md)

## Mô tả ngắn gọn

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC-003 |
| Mục tiêu | Tạo tài khoản khách hàng mới để sử dụng các chức năng cần đăng nhập. |
| Tác nhân chính | Khách truy cập |
| Tác nhân hỗ trợ | Dịch vụ email |
| Điều kiện trước | Email và số điện thoại hợp lệ, chưa thuộc tài khoản khác; thông tin và mật khẩu đáp ứng kiểm tra đầu vào. |
| Kết quả | Có tài khoản PENDING với vai trò CUSTOMER, hash mật khẩu và mã xác minh; yêu cầu gửi email được xếp hàng. Chưa tạo phiên đăng nhập. |
| Trạng thái triển khai | Có xử lý trong source; chưa chạy lại kiểm thử ở lần viết tài liệu này |

## Sơ đồ Use Case

![Sơ đồ UML UC-003 — Đăng ký tài khoản](diagrams/UC-003-register.svg)

[Nguồn PlantUML](diagrams/UC-003-register.puml)

## Luồng chính

1. Khách nhập họ tên, email, số điện thoại và mật khẩu.
2. Hệ thống kiểm tra dữ liệu, chuẩn hóa email/số điện thoại và kiểm tra trùng.
3. Hệ thống tạo tài khoản chờ xác minh, gán CUSTOMER và tạo mã xác minh có hạn dùng.
4. Hệ thống xếp hàng gửi email xác minh và thông báo đăng ký thành công.

## Ngoại lệ và ràng buộc

- Email hoặc số điện thoại đã đăng ký: trả lỗi tương ứng; không tạo thêm tài khoản.
- Dữ liệu không hợp lệ hoặc lỗi giao dịch lưu trữ: không hoàn tất đăng ký.
- Khách không tự chọn ADMIN/HOTEL_OWNER khi tự đăng ký; xác minh email là Use Case độc lập UC-004, không phải bước tự động đã hoàn tất khi đăng ký.

## Tham chiếu

- API: `POST /api/v1/auth/register`.
- Quy tắc: `ID-01`, `ID-02`, `ID-04` trong [business rules](../../business/module-scope-and-rules-draft.md).
- Source backend: `identity/api/controller/AuthController.java`, `identity/application/usecase/impl/RegisterService.java`, `identity/domain/model/User.java`, `identity/domain/service/PhoneNumberPolicy.java`.
- Mốc đối chiếu: 05/12/2026, backend HEAD `8489b76`; đường Java tương đối với `src/main/java/com/team/hotelbooking/`.
