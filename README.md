# CMC Smart Learning Hub — Interactive Prototype

> Dashboard tích hợp AI – All-in-one Learning Hub cho sinh viên Đại học CMC

## 🚀 Cách chạy

```bash
# Cách 1: Mở trực tiếp
open prototype/index.html

# Cách 2: Dùng local server
cd prototype && npx serve .
```

## 📱 Luồng thao tác (User Flow)

```
Login → Onboarding (3 slides) → Dashboard → Tạo mục tiêu (4 bước) → Kết quả
```

### Chi tiết:

1. **Login** — Email + mật khẩu hoặc SSO Microsoft
2. **Quên mật khẩu** — Modal nhập email để reset
3. **Onboarding** — 3 slides giới thiệu tính năng (có nút Skip)
4. **Dashboard** — Thống kê, lịch học, deadline, biểu đồ, thông báo
5. **Tạo mục tiêu** — 4 bước có progress bar:
   - Bước 1: Chọn môn học
   - Bước 2: Nhập tiêu đề, mô tả, hạn hoàn thành
   - Bước 3: Xem trước tổng hợp
   - Bước 4: Xác nhận & Gửi
6. **Kết quả** — Hiển thị kết quả + nút về Dashboard

## 📊 Mock Data

10 bản ghi trong `js/data.js` với schema:

```js
{ id, title, description, status, created_at }
```

**Status**: `completed` | `in_progress` | `pending`

**Tài khoản test**: Nhập bất kỳ email + mật khẩu (≥6 ký tự)

## ✅ 5 Acceptance Test Cases

### TC1 — Login Validation
- **Bước**: Nhấn "Đăng nhập" khi chưa nhập gì
- **Kỳ vọng**: Hiện thông báo lỗi dưới cả 2 trường (email + mật khẩu)

### TC2 — Onboarding → Dashboard
- **Bước**: Đăng nhập thành công → Lướt qua 3 slides → Nhấn "Bắt đầu"
- **Kỳ vọng**: Chuyển tới Dashboard, hiện tên sinh viên, thống kê, lịch học

### TC3 — Main Flow hoàn tất
- **Bước**: Dashboard → Nhấn CTA → Chọn môn → Nhập thông tin → Xem trước → Xác nhận
- **Kỳ vọng**: Hiện loading → popup xác nhận → kết quả thành công + toast notification

### TC4 — Validation lỗi Bước 2
- **Bước**: Ở Bước 2, nhấn "Tiếp theo" khi chưa nhập gì
- **Kỳ vọng**: Hiện inline error cho cả 3 trường, input viền đỏ, không chuyển bước

### TC5 — Responsive Layout
- **Bước**: Mở trên thiết bị có viewport 375px và 1440px
- **Kỳ vọng**: 375px: layout 1 cột, cards full-width. 1440px: layout multi-column, đẹp mắt

## 📁 Cấu trúc dự án

```
prototype/
├── index.html          # Single-page app (tất cả màn hình)
├── css/style.css       # Design system + responsive CSS
├── js/
│   ├── data.js         # Mock data (10 records) + Mock API
│   ├── validation.js   # Form validation
│   └── app.js          # Router + logic ứng dụng
└── README.md           # File này
```
