# Sổ tay dì út

Công cụ tra cứu cho game *Cơ Ngơi của Dì Út* (bản 2.3.0). Toàn bộ trang nằm trong một file `index.html`, không cần build.

## Chức năng

- Hỏi theo từ khóa, có dấu hoặc không dấu.
- Xếp hạng 10 tiệm theo đặc điểm mặt bằng, kèm kết luận nên hay không nên thuê.
- Tra hoa theo 26 dịp, kèm mùa bán, giá nhập và số ngày để được. Chọn tháng trong game để biết hoa nào hết mùa.
- Chọn thêm tông màu khách dặn để lọc hoa vừa đúng dịp vừa đúng tông.
- Tab cơm tấm theo hướng dẫn trong game: việc mỗi ngày, lời mỗi đĩa, bếp tối, nướng, sao, giá, nhập hàng.
- Tab nấu ăn: 52 công thức ở Bếp trong game, lọc theo loại món và đồ đang có.
- Tab tiệm xôi: mẹo có ghi nguồn, vốn, chỗ nên chọn và quán đã mở.
- Mẹo và vốn mở tiệm (sửa được giá).
- Lưu mặt bằng kèm tiệm đã mở, tự dò tiệm gần (cùng đường hoặc cùng khu vực).
- Lưu và đọc lại mọi thứ bằng `so-tay-di-ut.json`, trong một repo GitHub private hoặc trên máy.

## Chạy

Mở `index.html` bằng trình duyệt. Dữ liệu lưu trong `localStorage`, khóa `diut-1`, riêng cho từng trình duyệt và từng địa chỉ trang.

## File dữ liệu

Một file `so-tay-di-ut.json` dùng cho cả lưu và đọc, dạng `{app, v, luc, data}`.

- **Lưu vào file:** Chrome và Edge trên máy tính ghi đè đúng file đã chọn. Trình duyệt khác tải file xuống, có thể tự thêm số vào tên nếu đã có file cũ.
- **Mở file:** kiểm tra từng trường rồi thay toàn bộ dữ liệu đang có.
- **Hoàn tác:** trả lại dữ liệu cũ, cho đến khi tải lại trang.

Khi chạy dưới dạng artifact, lưu file cần capability `downloads`. File chứa thông tin riêng nên `.gitignore` đã chặn.

## Lưu lên repo GitHub private

1. Tạo [fine-grained token](https://github.com/settings/personal-access-tokens/new): chỉ chọn repo dữ liệu, quyền **Contents: Read and write**, có ngày hết hạn.
2. Trong trang, nhập repo và dán khóa, bấm **Kết nối**.

- File nằm ở `co-ngoi-di-ut-game-data/so-tay-di-ut.json`.
- Trang từ chối lưu nếu repo đang public, và hỏi lại nếu trên GitHub có bản khác.
- Khóa nằm trong `localStorage` của trình duyệt (khóa `diut-gh`), không vào code hay file dữ liệu. Mọi trang cùng địa chỉ `*.github.io` của bạn đều đọc được `localStorage` này.
- Content Security Policy chỉ cho trang kết nối tới `api.github.com`.
- Không dùng được khi trang chạy dưới dạng artifact.

Trang mở lần đầu không có sẵn mặt bằng hay số tiền nào.

## Dữ liệu trong `index.html`

| Biến | Nội dung |
| --- | --- |
| `TR` | Nhãn mặt bằng và từ khóa |
| `SH` | 10 tiệm: vốn `c`, số ngày `d`, điểm hợp `w`, `g` = phỏng đoán |
| `OCC` | Dịp, hoa nên dùng, hoa nên tránh |
| `FI` | 48 loại hoa và lá: giá, độ bền, mùa |
| `TONE`, `FILL` | 8 tông màu, hoa phụ và lá |
| `GX` | Phần cẩm nang ghi thêm cho từng dịp, hiện thành mục riêng |
| `TIPS` | Mẹo chung |
| `MENU`, `FC` | Thực đơn cơm tấm và giá nhập mỗi phần, để tính lời |
| `DISH`, `CKT` | Công thức nấu ăn: số phần, loại, nguyên liệu; mẹo nấu |
| `FOOD`, `GEN` | Mẹo cho cơm tấm, xôi và phần dùng chung (có ghi nguồn) |

## Nguồn và giới hạn

- Số liệu mặt bằng: cẩm nang người chơi congoicuadiut.my.to, không ghi phiên bản.
- Mùa hoa, giá nhập, độ bền: cẩm nang trên; 9 loại hoa theo mùa đã đối chiếu với ảnh chợ hoa đêm trong game.
- Vốn mở tiệm: ảnh chụp trong game bản 2.2.9, tuần 15, chỗ 18 m².
- Tiệm váy cưới (bản 2.3.0) chưa có số liệu nên chưa xếp hạng.
- Tiệm có dấu `*` là phỏng đoán.
- Điểm xếp hạng và ngưỡng thuê do công cụ tự đặt, không phải công thức của game.
