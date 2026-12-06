# Pagination

PageResponse<T> dùng chung cho danh sách phân trang và nằm trong data của ApiResponse. content chứa model cụ thể của endpoint.

| Trường | Kiểu | Ý nghĩa |
| --- | --- | --- |
| content | T[] | Các phần tử của trang. |
| page | integer | Chỉ số trang từ 0. |
| size | integer | Kích thước trang đã chọn. |
| totalElements | int64 | Tổng số phần tử theo bộ lọc. |
| totalPages | integer | Số trang. |
| first | boolean | Có phải trang đầu. |
| last | boolean | Có phải trang cuối. |

```json
{
  "message": "Thành công.",
  "data": {
    "content": [],
    "page": 0,
    "size": 20,
    "totalElements": 0,
    "totalPages": 0,
    "first": true,
    "last": true
  }
}
```

PaginationSupport mặc định size 20, max-size 100. FinanceContractController dùng PageableDefault(size=10); các endpoint Pageable theo mặc định/validation riêng. Tham số sort không có một cú pháp áp dụng cho mọi API: xem file endpoint/DTO của danh sách tương ứng. Danh sách trả array thuần không tự có envelope phân trang.
