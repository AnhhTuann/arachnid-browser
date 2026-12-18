# Arachnid Browser · Solstice Gold 0.3.0

Hai thành phần Manifest V3 độc lập cho Brave và Chrome trên máy tính.

- **NewTab** · trang tab mới với đồng hồ 24 giờ, lịch, ghi chú, hình nền Solstice và tìm kiếm.
- **Theme** · màu khung trình duyệt Solstice Gold. Màu vẫn theo V0.2, có thể giữ theme đã cài.

## Cài đặt

Giải nén vào thư mục cố định. Truy cập brave://extensions hoặc chrome://extensions, bật Developer mode và dùng Load unpacked để chọn riêng thư mục NewTab chứa manifest.json. Có thể lặp lại với Theme. Nhấn Ctrl+T. Nếu trình duyệt hỏi, chọn giữ thay đổi.

Nâng từ V0.2 để giữ dữ liệu: sao lưu thư mục cũ rồi chép toàn bộ nội dung NewTab mới gồm icons/ vào đúng NewTab đã nạp. Nhấn Reload trên thẻ tiện ích, bật lại nếu được hỏi quyền favicon. Không gỡ tiện ích trước khi cập nhật. Chuyển đường dẫn hoặc đổi profile có thể tạo ID mới và kho dữ liệu khác.

## Sử dụng

- Nhấn + để thêm địa chỉ. Bấm nút tùy chỉnh phía trên bên phải để sửa hoặc xóa, rồi Lưu. Kéo thả hoặc dùng Alt + ←/→ khi tập trung vào lối tắt. Không giới hạn 6 ô như trước.
- Đổi ảnh PNG/JPEG/WebP dưới 20 MB, chỉnh độ mờ và độ tối. Hủy để bỏ thay đổi.
- Lịch và ghi chú mặc định ẩn. Nhấn tiêu đề tháng để về hiện tại. Ghi chú tự lưu trên máy, không mã hóa.
- Tìm kiếm bằng Brave Search, Google hoặc DuckDuckGo. Ô tìm kiếm không thay đổi thanh địa chỉ của trình duyệt.
- Tắt NewTab để quay về trang tab mới trước đó. Gỡ hẳn có thể xóa dữ liệu riêng của tiện ích.

## Quyền riêng tư và nguồn

Lối tắt và tùy chọn nằm trong localStorage. Ảnh tùy chỉnh nằm trong IndexedDB. Favicon lấy qua API favicon của Chromium khi có sẵn. Không đọc danh sách lịch sử hoặc dấu trang. Tìm kiếm chỉ gửi khi xác nhận. Thời tiết tùy chọn dùng thành phố nhập tay, kết quả địa danh đầu tiên và nhiệt độ hiện tại từ [Open-Meteo](https://open-meteo.com/) (CC BY 4.0, dữ liệu địa danh GeoNames). Không định vị GPS. Khi bật, trang có thể gửi tên thành phố và tọa độ tương ứng cho dịch vụ, tái sử dụng kết quả trong 30 phút. Có thể thu hồi quyền trong chi tiết tiện ích.

Logo của các dịch vụ lấy từ [Simple Icons 13.21.0](https://github.com/simple-icons/simple-icons/tree/13.21.0), đổi màu theo palette. Nhãn hiệu thuộc chủ sở hữu tương ứng. Ảnh Solstice từ AnhhTuann/arachnid-desktop, icon từ AnhhTuann/arachnid-vscode. Xem ASSET-NOTICES.txt.

## Kiểm tra

Chạy node --test tests.cjs với Node 20+. Không cần npm install. Nạp trực tiếp hai thư mục, không cần build.
