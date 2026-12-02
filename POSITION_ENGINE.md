# Position Engine · Maintained in FNF Conversion AI V3.4.0

## Hai hệ tọa độ

- Psych stage JSON đặt nhóm nhân vật tại `boyfriend`, `opponent`, `girlfriend`; JSON nhân vật có thể thêm offset qua `position`.
- V-Slice StageData đặt nhân vật bằng điểm chân (`center-bottom`); Stage engine trừ `characterOrigin` trước khi vẽ.
- Converter dùng idle atlas frame size đã nhân scale để tính origin khi có geometry. Character JSON `offsets`/`cameraOffsets` tiếp tục được giữ riêng; không cộng offset vào stage anchor lần thứ hai.

Công thức stage anchor khi geometry hợp lệ:

`VSliceFeet = PsychStageGroupPosition + [scaledIdleWidth / 2, scaledIdleHeight]`

Psych character `position` được bảo toàn trong CharacterData offsets, không cộng lại vào stage anchor.

## Quy tắc an toàn

- Không có geometry: không ghi stage position đoán mò. Với custom stage, trường position bị bỏ qua và V-Slice mặc định `[0,0]`; cảnh báo yêu cầu căn tay.
- Mỗi bài hát chỉ có một stage/cast metadata. Nếu độ khó có cấu hình khác nhau, Converter dùng chart master (nhiều event nhất, sau đó nhiều notes nhất) làm nguồn metadata và ghi các biến thể/cảnh báo.
- Với mỗi stage dùng nhiều bộ nhân vật giữa các bài, chọn bộ được dùng ở nhiều bài nhất; đếm mỗi bài một lượt, lưu toàn bộ variants trong `position-map.json`.

## APK target reference

`REFERENCE/FNF_VSLICE_0.8.8_104_MANIFEST_INDEX.json` được sinh từ `assets/manifest/default.json` trong APK giải mã FNF 0.8.8(104) người dùng cung cấp. Index này xác nhận ID asset có trong manifest, nhưng không chứa JSON nhân vật/stage thực tế hay pixel geometry của atlas. Vì vậy ID stock có thể được nhận diện đúng, nhưng kích thước frame stock không thể suy ra chỉ từ file APK này.


## 3.3.4 Preview Placement
- Added a canvas-based placement preview with manually selected stage/character images.
- Drag BF/Dad/GF preview images to adjust position; drag-derived offsets populate existing calibration fields.
- Preview is an approximation and does not reproduce runtime camera, animation, atlas, or exact game rendering.
