# YenNhi-Birthday-Digital: Thiệp mời Thôi Nôi bé Yến Nhi (Bé Gạo)

## Cấu trúc
- `index.html`: toàn bộ thiệp (ảnh, font, nhạc đã nhúng sẵn, chạy độc lập, KHÔNG cần thư mục assets/fonts)
- `backend/Code.gs`: mã Google Apps Script (nhận RSVP, cấp cấu hình, xem danh sách khách)
- `CNAME`: tên miền yennhi.digitalbirthday.thiepcuoidoloan.com
- `.nojekyll`: bảo GitHub Pages phục vụ file nguyên trạng

## Đưa lên GitHub Pages
1. Tạo repo trên GitHub, upload toàn bộ nội dung thư mục này (nhớ cả `CNAME` và `.nojekyll`).
2. Settings → Pages → Source: Deploy from a branch → Branch: `main` / `(root)` → Save.
3. Settings → Pages → Custom domain: yennhi.digitalbirthday.thiepcuoidoloan.com → bật Enforce HTTPS.
4. Ở nơi quản lý DNS của thiepcuoidoloan.com, tạo bản ghi CNAME: `yennhi.digitalbirthday` → `<tên-tài-khoản-github>.github.io`.

## Back-end (Google Sheet + Apps Script)
- Link `/exec` đã gắn sẵn trong `index.html` (biến `EXEC`).
- Sửa nội dung/font thiệp: mở Google Sheet, sheet `Config` (cột Giá trị, Font), rồi tải lại thiệp.
- Xem khách xác nhận: sheet `RSVP`, hoặc mở `link-exec?action=admin&key=ADMIN_KEY`.
- Sau khi sửa `Code.gs`: Apps Script → Triển khai → Quản lý bản triển khai → Phiên bản mới.
