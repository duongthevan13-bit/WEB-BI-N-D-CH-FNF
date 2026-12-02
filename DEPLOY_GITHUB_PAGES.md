# Deploy FNF Conversion AI V6.0.0 to GitHub Pages

1. Giải nén bản phát hành.
2. Đưa toàn bộ nội dung thư mục dự án lên root của repository Pages (không chỉ `index.html`).
3. Bảo đảm `scripts/archive-guard.js`, `scripts/gemini-client.js`, `packs/manifest.json` và toàn bộ file packs vẫn đúng thư mục.
4. Bật GitHub Pages bằng HTTPS; mở `index.html`.
5. Đóng tab cũ, mở lại trang hoặc xóa dữ liệu site nếu service worker cũ còn giữ cache. V6.0.0 dùng shell-cache mới và dọn cache shell/pack cũ khi activate.
6. Kiểm tra Gemini API và chạy phân tích ZIP nhỏ trước; sau đó thử mod lớn dần. ZIP tối đa 500 MB nhưng Android có thể thiếu RAM với archive lớn.
