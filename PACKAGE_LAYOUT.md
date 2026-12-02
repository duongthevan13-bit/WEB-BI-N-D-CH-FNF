# Knowledge pack layout — V6.0.0

- `packs/manifest.json`: danh mục, số byte thật, số quy tắc, giới hạn từng pack 25 MB và tổng ngân sách 500 MB.
- 17 gói tri thức chuyên FNF; tổng cộng 240 quy tắc.
- `conversion-workbench.json`: đối chiếu count, sustain/lane/BPM, stems/offset, song variations, health icon, character orientation/anchor, cast/stage/camera, atlas/video, script/custom events, path/JSON safety, optimize/full mode và Android QA.
- Chỉ tải gói cần dùng; không có file padding. Dung lượng gói là con số được kiểm tra lại từ file thật khi chạy `tests/knowledge-pack-contents.test.cjs`.
