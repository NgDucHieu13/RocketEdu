# RocketEdu Việt Nam

[Website RocketEdu](https://rocketedu-viet-nam.soaringparsley4.chatgpt.site/) giới thiệu bốn chương trình Tiếng Anh & IELTS, Lập trình, Trí tuệ nhân tạo và Robotics.

## Chạy trên máy

Dùng Node.js 22 hoặc 24. Dự án sử dụng các mô-đun có sẵn của Node.js.

```sh
npm run build
npm run validate
npm start
```

Mở [http://127.0.0.1:8276](http://127.0.0.1:8276). Sau khi sửa mã nguồn, dừng máy chủ bằng Ctrl+C rồi chạy lại các lệnh trên.

**Lưu ý khi kiểm thử** — Bản chạy trên máy cũng gửi đăng ký đến Google Form thật của RocketEdu. Dùng biểu mẫu thử nghiệm riêng nếu cần kiểm tra thao tác gửi mà không tạo khách hàng trong Google Sheets.

## Cấu trúc

- `index.html` là trang chủ ở thư mục gốc. Bốn trang khóa học, `style.css` và `app.js` nằm cùng cấp. Thư mục `assets/` chứa hình ảnh và phông chữ.
- `worker/index.js` phục vụ trang và xử lý `POST /api/register`. Khi chỉnh sửa Google Form, kiểm tra lại mã trường, các lựa chọn và quy tắc nhận diện nguồn Website trong tab Leads.
- `scripts/build.mjs` đóng gói trang cùng Worker vào `dist/server/index.js`.
- `scripts/validate-artifact.mjs` kiểm tra cấu trúc bản dựng.
- [CREDITS.md](CREDITS.md) ghi nguồn ảnh minh họa.

Khi triển khai, cần môi trường chạy Worker hỗ trợ JavaScript ES modules và Fetch API. Nếu chỉ lưu trữ tệp tĩnh trên GitHub Pages, phần gửi đăng ký sẽ thiếu máy chủ xử lý.

