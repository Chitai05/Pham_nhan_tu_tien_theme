# Antigravity Custom Theme — Phàm Nhân Tu Tiên (Lạc Vân Tông)

Giao diện tùy biến (Custom Theme Mod) dành cho **Google Antigravity IDE**, lấy cảm hứng từ thế giới tu tiên **Phàm Nhân Tu Tiên (Lạc Vân Tông)**. Hỗ trợ cài đặt 1-click không làm hỏng file cài đặt gốc.

> **English Summary:** A Cultivation-themed UI mod (*A Record of a Mortal's Journey to Immortality*) for Google Antigravity IDE. Features an animated boot splash screen, 3 custom Bamboo-Sword chat frames, a 3D interactive spirit pet (*Ngân Nguyệt*), voice notifications, and a built-in **Custom Theme Studio**.

---

## Tính năng nổi bật / Key Features

- **Giao diện Tu Tiên Lạc Vân Tông:** Tông màu thủy mặc – thanh trúc dịu mắt, tối ưu cho lập trình lâu dài.
- **Màn hình khởi động (Boot Splash):** *Cung Nghênh Thái Thượng Trưởng Lão* với hiệu ứng video/hình ảnh và âm thanh chào mừng.
- **3 Khung Chat Thanh Trúc Phong Vân Kiếm (Frame 1 – 3):** Hiệu ứng viền kiếm trận và lá trúc 9-slice sắc nét.
- **Linh Thú 3D Ngân Nguyệt:** Nhân vật 3D/WebM tương tác chạy dọc viền khung chat với nhiều trạng thái (đứng, ngồi, nằm, ngủ, tung hứng, cổ vũ).
- **Custom Theme Studio:** Bảng điều khiển tích hợp ngay trong Antigravity giúp đổi ảnh/video nền, điều chỉnh độ mờ/độ tối, hiệu ứng vẽ nét loang màu (*Sketch Reveal*), và giọng nói thông báo.
- **Voice thông báo xong task:** Tự động phát âm thanh/giọng nói khi Agent hoàn thành nhiệm vụ.

---
## Screenshots / Preview
<img width="1918" height="1017" alt="SANH" src="https://github.com/user-attachments/assets/0471fa20-a53c-42c6-aeab-ddfd4750905c" />

<img width="1122" height="885" alt="KHO HIEU UNG" src="https://github.com/user-attachments/assets/b0643ce0-8174-4253-a38a-fe746392e210" />

https://github.com/user-attachments/assets/b43f46a1-2906-47ab-a082-1a7d6263f34a


---

## Hướng dẫn cài đặt / Installation

### Yêu cầu / Requirements
- **Windows 10/11** (hoặc macOS/Linux qua `scripts/install-unix.sh`).
- **Node.js** (v18+ khuyến nghị) — nếu chưa có, tải tại [nodejs.org](https://nodejs.org/). *(Bản Windows đã kèm sẵn `node_host.exe` dự phòng).*

### Cách 1: Cài đặt 1-Click trên Windows (Khuyên dùng)
1. Tải hoặc clone repository này về máy.
2. Nhấp đúp chuột vào file **`install.bat`** ở thư mục gốc (hoặc chạy `powershell -ExecutionPolicy Bypass -File scripts/install-win.ps1`).
3. Script sẽ tự động:
   - Thêm cờ `--remote-debugging-port=0` vào shortcut Antigravity để kích hoạt CDP.
   - Đăng ký daemon chạy ngầm khi khởi động Windows.
   - Khởi chạy `daemon/theme_daemon.js` để tự động inject theme.
4. **Khởi động lại Antigravity IDE** để tận hưởng giao diện mới.

### Cách 2: Build lại payload (nếu bạn tự chỉnh sửa theme/assets)
```bash
node scripts/build_payload.js
```

---

## Tải thêm Gói Video Động (Live Wallpapers Pack)

Để giữ dung lượng repository nhẹ khi tải về, các video nền động (`.mp4`) chất lượng gốc được phát hành riêng trên mục **GitHub Releases**:

1. Truy cập trang Releases: [Pham_Nhan_Tu_Tien_Live_Wallpapers.zip](https://github.com/Chitai05/Pham_nhan_tu_tien_theme/releases)
2. Tải tệp `Pham_Nhan_Tu_Tien_Live_Wallpapers.zip`.
3. Giải nén toàn bộ các tệp `.mp4` vào thư mục `themes/user_media/` bên trong repo (hoặc mở **Custom Theme Studio** và chọn trực tiếp video bằng nút **"Chọn Ảnh / Video"**).

---

## Mở Custom Theme Studio / How to Customize

- Bên trong Antigravity IDE, mở **Custom Theme Studio** từ nút/biểu tượng giao diện trên thanh công cụ (hoặc phím tắt cấu hình).
- Tại đây bạn có thể:
  - Thay đổi ảnh nền / video nền động.
  - Bật/tắt hiệu ứng *Sketch Reveal* (vẽ nét loang màu).
  - Tùy chỉnh giọng nói thông báo xong task và lời chào khởi động.

---

## Gỡ cài đặt sạch sẽ / Uninstallation

Để khôi phục Antigravity về giao diện gốc nguyên bản:
1. Nhấp đúp chuột vào file **`uninstall.bat`** ở thư mục gốc (hoặc chạy `node scripts/uninstall.js`).
2. Script sẽ tự động tắt daemon ngầm, xóa shortcut khởi động cùng Windows, và gỡ bỏ toàn bộ theme khỏi Antigravity ngay lập tức.
