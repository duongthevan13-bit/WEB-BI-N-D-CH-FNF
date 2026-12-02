# V5.4.0 — Gemini Free-tier preference + FNF Knowledge Expansion

- Chọn `gemini-3.7-flash` làm model đề xuất mặc định; tài khoản vẫn cần xác nhận model/quota Free tier.
- Mở rộng 8 module knowledge mới với playbook chart, song/level, character/atlas, stage placement, script/events, media, archive security và runtime QA.
- Tri thức mới có keywords, symptom, check, recommended_action, confidence, source references để retrieval tốt hơn.
- Gemini summary có thể nhận top local knowledge findings sau consent; ZIP/audio/images/source không được gửi.
- Pack manager chặn từng gói >25 MB, kiểm tra tổng manifest và tổng dung lượng cài ≤500 MB.
- Version bump Service Worker, HTML entries, knowledge cache key, report metadata.
- Added regression tests for knowledge breadth, manifest consistency and aggregate budget.
- Chưa xác minh runtime FNF Android hay live Gemini API với key của người dùng.
