# Sổ tay dì út

Công cụ tra cứu cho game *Cơ Ngơi của Dì Út* (bản 2.3.81). Giao diện và logic nằm trong `index.html`, nội dung game nằm trong các file JSON ở `data/`. Không cần build.

## Chức năng

- Hỏi theo từ khóa, có dấu hoặc không dấu. Mẹo của mọi tab đều hỏi được.
- Menu theo nhóm: Chọn tiệm, Các tiệm, Tra cứu, Mẹo.
- Tab riêng cho tiệm hoa, quán nước, trà sữa, bánh kem, kem gelato, tiệm may, váy cưới, khách sạn: vốn, số ngày, chỗ hợp (tiệm có trong bảng xếp hạng) và mẹo có ghi nguồn. Tiệm chưa có hướng dẫn thì ghi rõ còn thiếu.
- Tab công ty, nhân viên và tab gia đình, đời sống.
- Tab thuê kho (nhóm Chọn tiệm): nhập kho đang có và một kho đang xem, trang khuyên Nên thuê, Cân nhắc hoặc Không nên thuê, kèm lý do và số liệu. Lưu, mở lại, xóa từng kho theo địa chỉ. Mẹo về kho chỉ trả lời ở ô hỏi (`meoChiHoi`).
- Xếp hạng 11 tiệm theo đặc điểm mặt bằng, kèm kết luận nên hay không nên thuê.
- Tra hoa theo 26 dịp, kèm mùa bán, giá nhập và số ngày để được. Chọn tháng trong game để biết hoa nào hết mùa.
- Chọn thêm tông màu khách dặn để lọc hoa vừa đúng dịp vừa đúng tông.
- Tab cơm tấm theo hướng dẫn trong game: việc mỗi ngày, lời mỗi đĩa, bếp tối, nướng, sao, giá, nhập hàng.
- Tab chọn lan, cây cảnh (nhóm Tra cứu): cách chọn lan và cây xanh (chọn loại cây và yêu cầu của đơn, nhập số chậu để biết cần bao nhiêu cành đứng, cành rủ hoặc cây cao, cây thấp, độ nở, mua ở đâu), bảng số cành mỗi chậu.
- Tab tiệm lan: việc mỗi ngày, bảng chấm điểm chậu, giá bán, tiền dựng, số ngày, sức chứa theo diện tích và hướng dẫn trong game.
- Tab siêu thị: việc mỗi ngày, tiền dựng và số ngày theo diện tích, tiền thuê kệ tủ, hướng dẫn trong game.
- Tab nấu ăn: 52 công thức ở Bếp trong game, lọc theo loại món và đồ đang có.
- Tab tiệm xôi: mẹo có ghi nguồn.
- Mẹo chung và vốn mở tiệm (sửa được giá).
- Lưu mặt bằng kèm tiệm đã mở, tự dò tiệm gần (cùng đường hoặc cùng khu vực).
- Lưu kho đang xem cùng chỗ với mặt bằng (trình duyệt, file, GitHub).
- Lưu và đọc lại mọi thứ bằng `so-tay-di-ut.json`, trong một repo GitHub private hoặc trên máy.

## Cấu trúc

```
index.html       giao diện, style, logic
data/*.json      nội dung game
data/menu.json   nhóm, thứ tự và tên tab
data/tab/*.json  các tab chỉ có dữ liệu
tests/check.mjs  kiểm tra dữ liệu
```

## Chạy

Trang tải `data/*.json` khi mở nên phải chạy qua địa chỉ web (GitHub Pages hoặc máy chủ cục bộ), mở thẳng file `index.html` thì không được. Xem trước trên máy:

```
python3 -m http.server
```

rồi mở `http://localhost:8000`. Bản artifact cũng cần có thư mục `data/` đi kèm. Dữ liệu người dùng lưu trong `localStorage`, khóa `diut-1`, riêng cho từng trình duyệt và từng địa chỉ trang.

## File dữ liệu

Một file `so-tay-di-ut.json` dùng cho cả lưu và đọc, dạng `{app, v, luc, data}`.

Phần kho nằm ở `data.kho`: `{co, dung, thue, n, m2, rent, cho, hd, ds}`, đều là chữ, tiền thuê tính bằng nghìn. `co`, `dung`, `thue` là kho đang có; `n`, `m2`, `rent`, `cho`, `hd` là kho đang xem; `ds` là các kho đã lưu `{n, m2, rent, cho, hd}`. File ghi `v: 2` khi phần kho có nội dung, còn lại `v: 1`. Trang đọc được cả hai (file cũ thì kho trống). Bản trang cũ gặp `v: 2` sẽ từ chối, để không bỏ mất kho rồi lưu đè.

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
- Content Security Policy chỉ cho trang kết nối tới chính địa chỉ của trang (để tải `data/`) và `api.github.com`.
- Không dùng được khi trang chạy dưới dạng artifact.

Trang mở lần đầu không có sẵn mặt bằng hay số tiền nào.

## Sửa nội dung

Sửa file trong `data/` (JSON, UTF-8, không viết HTML), rồi chạy lệnh sau trước khi push:

```
node tests/check.mjs
```

Lệnh này báo lỗi cú pháp, thiếu trường, trùng tên và tên hoa, nhãn, món không khớp nhau.

- `id` tiệm và `ma` nhãn được ghi trong dữ liệu người dùng đã lưu, **không bao giờ đổi**. Muốn đổi chữ hiển thị thì sửa `ten`.
- `ten` của hoa, dịp và tông cũng được lưu. Đổi tên thì lựa chọn cũ trở về mặc định, mặt bằng đã lưu vẫn còn.
- Trong `ghiChuNho`, `ghiChuM2`, `duoi18.ghiChu` và `luongKhach.cau`, chữ trong `{ }` như `{nho}` được thay bằng số.
- Thêm tiệm mới thì chưa có hình ở mặt tiền (hình vẽ nằm trong `index.html`).

| File | Nội dung |
| --- | --- |
| `data/tiem.json` | Nhãn mặt bằng; 11 tiệm: vốn, số ngày (bỏ cả hai nếu chưa rõ, câu thay thế ở `chuaRo`), điểm hợp, tiền dựng; ngưỡng diện tích và giá thuê |
| `data/hoa.json` | Hoa: giá, độ bền, mùa; tông màu; hoa phụ và lá; dịp nên dùng, nên tránh, phần cẩm nang ghi thêm |
| `data/com-tam.json` | Thực đơn, giá nhập mỗi phần, hướng dẫn và mẹo cơm tấm |
| `data/xoi.json` | Mẹo tiệm xôi |
| `data/sieu-thi.json` | Hướng dẫn và mẹo siêu thị, loại kệ tủ và tiền thuê, các diện tích hiện trong bảng tiền dựng |
| `data/lan.json` | Cách chọn lan, mẹo và hướng dẫn tiệm lan, bảng chấm điểm, giá bán, sức chứa và các diện tích hiện trong bảng |
| `data/nau-an.json` | Công thức, loại món, tên gọi khác của nguyên liệu, mẹo nấu |
| `data/meo.json` | Mẹo chung (`meoChung` hiện cả ở tab Xôi), dòng ghi nguồn, phiên bản game của giá vốn |
| `data/menu.json` | Nhóm và tab trong menu, tên các tab có sẵn trong `index.html`, chữ trên thẻ tiệm |
| `data/tab/<id>.json` | Một tab: tên, tiệm liên quan, nhóm mẹo, phần còn thiếu; máy tính góp vốn (`gopVon`) và thuê kho (`khoThue`: chữ, ngưỡng gần đầy `nguongDay`, ngưỡng thuê thêm kho nhỏ `nguongHet`, chênh giá coi như ngang `ganBang`, số tuần tiền thuê cần có `tuanDuTru`, giá tham khảo `giaMoc`, số chỗ mỗi m², số tuần mỗi tháng, số kho lưu tối đa) |

## Thêm tab mới

Không cần sửa code.

1. Tạo `data/tab/<id>.json`, `id` chỉ gồm `a-z`, `0-9`, `-`.
2. Thêm `id` đó vào `tab` của một nhóm trong `data/menu.json`.
3. Chạy `node tests/check.mjs`.

Ví dụ tối thiểu:

```json
{
  "ten": "Tên tab",
  "nhom": [
    {
      "ten": "Tên nhóm mẹo",
      "meo": [{"ten": "Tên mẹo", "noiDung": "Nội dung.", "nguon": "Cẩm nang", "tuKhoa": ["từ khóa"]}]
    }
  ]
}
```

Không bắt buộc: `ghiChu` (dòng đầu tab), `meoChiHoi` (mẹo chỉ dùng để hỏi, không hiện trong tab), `conThieu` (dòng cuối, bắt buộc khi `nhom` trống), `tiem` (`id` trong `tiem.json`, hiện thẻ vốn và chỗ hợp), `tuKhoa` (tên gọi để hỏi bằng chữ, dùng cho tab không gắn tiệm). Tên mẹo không được trùng nhau giữa các tab và `meo.json`.

## Nguồn và giới hạn

- Số liệu mặt bằng: cẩm nang người chơi congoicuadiut.my.to, không ghi phiên bản.
- Mùa hoa, giá nhập, độ bền: cẩm nang trên; 9 loại hoa theo mùa đã đối chiếu với ảnh chợ hoa đêm trong game.
- Vốn mở tiệm: ảnh chụp trong game bản 2.2.9, tuần 15, chỗ 18 m².
- Siêu thị: theo hướng dẫn trong game. Game chỉ ghi tiền dựng ở 50 m² và từ 200 m², các mức ở giữa do trang chia đều; 30 triệu hàng và kệ tủ là ước tính.
- Tiệm váy cưới chưa có số liệu vốn và chỗ hợp nên chưa xếp hạng.
- Tiệm có dấu `*` là phỏng đoán.
- Điểm xếp hạng và ngưỡng thuê do công cụ tự đặt, không phải công thức của game.
