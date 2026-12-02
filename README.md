# FNF Conversion AI Web V6.0.0 — Psych Engine → V-Slice 0.8.8

Công cụ web chuyên Friday Night Funkin: quét ZIP mod tại thiết bị, nhận diện Psych Engine, phân tích song/chart/note/event/nhân vật/stage/ảnh/audio/script và xuất cấu trúc V-Slice 0.8.8 cho phần dữ liệu có thể ánh xạ. Lua/HScript/Haxe và cơ chế gameplay tùy biến chỉ được phân tích tĩnh, không tự dịch/không thực thi.

## Chạy trên Android / GitHub Pages
1. Giải nén toàn bộ ZIP phát hành và đưa **toàn bộ nội dung bên trong** lên thư mục gốc GitHub Pages, giữ nguyên thư mục `scripts/`, `packs/`, `tests/` và `REFERENCE/`.
2. Mở `index.html` qua HTTPS. Không mở bằng `file://` nếu cần service worker và tải knowledge packs.
3. Nhập Gemini key riêng, chọn model `gemini-3.8-flash`, bấm Kiểm tra kết nối. Phân tích ZIP trước; chỉ tick đồng ý khi muốn gửi metadata summary tới Gemini.
4. Chọn **Tối ưu mod** hoặc **Không tối ưu mod** trước khi xuất; luôn kiểm tra `_conversion_report.txt` và JSON report.

## Giới hạn kích thước
- ZIP nguồn tối đa **500,000,000 byte** (500 MB thập phân); ZIP xuất tối đa cùng ngưỡng.
- Giới hạn giải nén an toàn: 900 MiB tổng, 350 MiB mỗi file, tối đa 25.000 file; chặn tỷ lệ nén bất thường.
- Mỗi knowledge pack tối đa 25,000,000 byte; tổng kho kiến thức có ngân sách 500,000,000 byte.
- 500 MB là **mức trần**, không phải mục tiêu nén đủ 500 MB. Bộ phát hành hiện tại chỉ chứa mã/tri thức biên soạn cần thiết; không nhồi file rỗng hoặc tài nguyên trò chơi có bản quyền.

## Nâng cấp V6.0.0
- Client Gemini độc lập: Interactions API trước, GenerateContent tương thích sau; tự thử model dự phòng khi model cũ trả 404 hoặc bị giới hạn tạm thời; không retry vô hạn.
- ZIP guard độc lập: kiểm tra 500 MB trước khi đọc file, kiểm tra file count, expanded size, entry size, compression ratio và kích thước export.
- Knowledge packs: 17 gói / 240 quy tắc, bổ sung quy tắc chống mất chart, sustain, lane, BPM, stem, icon máu, hướng nhân vật, anchor chân, camera, atlas, video, script, custom events, JSON roundtrip và Android QA.
- Service worker cache V6 dọn shell cache và pack cache cũ; helper scripts được cache offline.
- Giữ nguyên khung converter và position calibration đã có; không tự đánh dấu script/gameplay là đã chuyển nếu chưa có runtime proof.

## Kiểm thử cục bộ
Cần Node.js 18+:

```bash
node tests/run-all.cjs
node --check scripts/archive-guard.js
node --check scripts/gemini-client.js
```

Test API dùng mock fetch; không gọi Gemini thật và không cần nhúng API key vào repository. Điều đó kiểm tra luồng request/fallback nhưng không thể chứng minh project/key/quota của bạn đang được Google cấp quyền.

## Giới hạn thực tế
Tạo ZIP thành công không đảm bảo mod đã chạy hoàn hảo. Cần cài thử đúng FNF V-Slice 0.8.8, đặc biệt Freeplay, nhiều độ khó, BPM changes, nốt dài, voice stems, character/health icon, stage/camera, video và custom mechanics. Tài liệu `SOURCES_AND_VERSION_POLICY.md` phân biệt schema đã có nguồn với phần cần xác minh trên đúng build.
