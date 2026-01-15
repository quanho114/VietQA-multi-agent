# Hướng dẫn sử dụng Supervisor Role

## Tổng quan
Supervisor là role cao nhất trong hệ thống VietQA, có toàn quyền quản lý Admin và User.

## Cách đăng nhập Supervisor

### Phương pháp 1: Từ màn hình đăng nhập
1. Tại màn hình đăng nhập, nhấn vào icon **👑 (Crown)** ở góc trên bên phải
2. Nhập mã PIN Supervisor: `01012004`
3. Hoặc sử dụng Face ID để xác thực

### Phương pháp 2: Nâng cấp từ User
1. Đăng nhập với tài khoản User bình thường
2. Vào menu Profile (góc trên bên phải)
3. Chọn "Chuyển sang Admin"
4. Nhập mã PIN Supervisor: `01012004`

## Quyền hạn của Supervisor

### 1. Quản lý Admin
- **Nâng cấp User lên Admin**: Chọn user trong danh sách → Nhấn "Nâng lên ADMIN" → Nhập PIN xác nhận
- **Hạ cấp Admin xuống User**: Chọn admin trong danh sách → Nhấn "Hạ xuống USER" → Nhập PIN xác nhận

### 2. Quản lý Quota
- Cấp/thu hồi quota cho bất kỳ user nào
- Supervisor có **quota không giới hạn (∞)** cho tất cả models

### 3. Xem logs hệ thống
- Theo dõi tất cả hoạt động của users và admins
- Xem lịch sử truy cập và sử dụng

## Mã PIN

| Role | Mã PIN | Quyền hạn |
|------|--------|-----------|
| Admin | `311203` | Quản lý quota users, xem logs |
| Supervisor | `01012004` | Quản lý admins, quản lý quota, xem logs |

## Giao diện Supervisor

Khi đăng nhập với role Supervisor:
- Header hiển thị icon **👑 (Crown)** màu tím
- Button "Supervisor" màu tím thay vì "Admin" màu đỏ
- Console title: "Supervisor Console" thay vì "Admin Console"
- Có thêm nút quản lý role cho users

## Lưu ý bảo mật
- **KHÔNG chia sẻ mã PIN Supervisor** với bất kỳ ai
- Mã PIN được lưu trong code, chỉ nên dùng cho môi trường development
- Trong production, nên implement authentication backend thực sự
