# FNF Converter Web 2.0

Web app chạy hoàn toàn trong trình duyệt, đọc ZIP Psych Engine và chuyển các thành phần hỗ trợ sang cấu trúc mod FNF V-Slice 0.8.8. Tệp ZIP được xử lý trên thiết bị, không tải lên máy chủ.

## Cập nhật GitHub Pages

1. Giải nén `FNF-Converter-Web-2.0.zip`.
2. Trong repository GitHub `APP-BI-ND-CH-`, thay **`index.html` ở thư mục gốc** bằng tệp `index.html` trong gói mới.
3. Thay `sw.js` ở thư mục gốc để dọn service worker/cache cũ. Có thể thay `FNF-Converter.html` nếu bạn vẫn dùng đường dẫn phụ.
4. Giữ nguyên các tệp Android như `MainActivity.java`, `build.gradle` nếu repository vẫn cần chúng.
5. Commit lên nhánh `main`. Giữ GitHub Pages ở `main` và `/(root)`, đợi triển khai có dấu tích xanh rồi mở URL Pages.
6. Nếu vẫn hiện giao diện cũ, đóng tab, mở lại trang và làm mới thêm một lần để trình duyệt bỏ bản cache cũ.

**Quan trọng:** GitHub Pages mở `index.html` ở thư mục gốc. Chỉ thay `FNF-Converter.html` sẽ không đổi trang chủ.

## Cách sử dụng

1. Chọn một tệp `.zip` là mod Psych Engine (không chọn APK hoặc bộ game PC `.exe`).
2. Nhấn **Phân tích ZIP** để xem số bài, chart, nốt, nhân vật, stage, Lua và event.
3. Xem cảnh báo rồi nhấn **Chuyển đổi V-Slice**.
4. Tải `FNF-Converted.zip`, giải nén và chép thư mục `FNF-Converted` vào thư mục `mods` của FNF V-Slice.
5. Đọc `_conversion_report.txt` và `_lua_compatibility.json` để biết phần nào cần chỉnh thủ công.

## Phạm vi và giới hạn

- Chuyển các chart Psych dạng JSON, nốt dài, BPM/time changes, một số event có tương đương V-Slice, stem nhạc nhận diện được, nhân vật JSON/atlas và một phần stage tĩnh.
- Lua chỉ được **phân tích tĩnh**, không thực thi. Một số khai báo sprite stage đơn giản có thể dựng lại; callback gameplay, timer/tween, video, custom event và custom note type cần viết lại bằng HScript/API phù hợp. Công cụ không tuyên bố dịch toàn bộ Lua tự động.
- Nếu nguồn chỉ có `Voices.ogg` đã trộn giọng, không thể tách giọng người chơi và đối thủ. Báo cáo sẽ nêu rõ.
- ZIP trên 100 MB có thể tốn nhiều RAM trên điện thoại. Nếu trình duyệt bị thoát hoặc hết bộ nhớ, thử trên máy tính.
- Đầu ra là bản chuyển đổi có giới hạn, chưa được xác nhận chạy trực tiếp trên mọi bản game. Cần thử trong game và kiểm tra báo cáo.
- Nếu mod nguồn không khai báo giấy phép, web không tự đặt giấy phép cho bản chuyển đổi. Hãy kiểm tra credit và điều khoản của tác giả gốc.

## Tham khảo định dạng chính thức

- Bài hát: https://funkincrew.github.io/funkin-modding-docs/02-custom-songs-and-custom-levels/02-02-adding-the-custom-song.html
- Level/Freeplay: https://funkincrew.github.io/funkin-modding-docs/02-custom-songs-and-custom-levels/02-03-adding-a-custom-level.html
- Nhân vật: https://funkincrew.github.io/funkin-modding-docs/03-custom-characters/03-02-creating-a-character.html
- Sân khấu: https://funkincrew.github.io/funkin-modding-docs/04-custom-stages/04-01-creating-a-stage.html
- HScript: https://funkincrew.github.io/funkin-modding-docs/20-using-hscript/20-01-what-is-hscript.html

## Thư viện bên thứ ba

JSZip 3.10.1 được đóng gói cục bộ trong `index.html` (giấy phép kép MIT/GPL-3.0). JSZip sử dụng pako; xem ghi chú thư viện trong mã nguồn và giấy phép tương ứng của dự án.
