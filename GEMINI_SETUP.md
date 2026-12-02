# Gemini API setup — V6.0.0

- Tạo key riêng trong Google AI Studio; nhập trực tiếp trong trình duyệt khi sử dụng.
- Model đề xuất: `gemini-3.8-flash`. Dự phòng: `gemini-3.5-flash-lite`.
- Client ưu tiên Gemini Interactions API (`store: false`) và tự chuyển sang `generateContent` khi endpoint không phù hợp với project/model. Lỗi 404 model cũ sẽ đi tiếp model dự phòng; lỗi 401/403 dừng để tránh thử key sai nhiều lần.
- Với 408/425/429/5xx/timeout, client thử lại một lần có giới hạn rồi chuyển model. Đây không phải bảo đảm quota hoặc thời gian hoạt động.
- API key chỉ nằm trong bộ nhớ trang; không lưu localStorage, không đưa vào ZIP, GitHub hay báo cáo. Tuy vậy key vẫn được dùng từ trình duyệt và có thể nhìn thấy trong công cụ developer/network trên thiết bị; hãy dùng key riêng và hạn chế restriction theo API/referrer nếu triển khai công khai.
- Chỉ metadata summary được gửi Gemini sau khi người dùng tích ô đồng ý; ZIP gốc, audio, ảnh, chart đầy đủ và script không được tải lên Gemini.
- Nếu key từng bị dán vào chat hoặc kho mã công khai, hãy thu hồi key đó và tạo key mới.
