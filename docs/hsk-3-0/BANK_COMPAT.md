# Khôi phục phiên thi rút gọn khi đổi giáo trình

Ngày 26/12/2026. Nhánh `feature/hsk3-bank-compat` xuất phát từ PR #10 tại `dd17711d0a59eb71afa449eb8030d4158ef49779`. Chỉ thay bộ sinh đề, dữ liệu ngân hàng, kiểm thử và tài liệu. Mọi thao tác chuyển thẻ diễn ra trên bản sao trong bộ nhớ.

## Tái hiện và cách sửa

Đề HSK 3 có phần xếp câu. Sau khi xáo ô, nếu kết quả đã là câu đúng thì bộ sinh đề đảo ô để tránh lộ lời giải. Từ chặng 2, “下午 两 点 我们 开会” được nhận là một trật tự đúng. Với seed 554 và 943, hai đời thuật toán quyết định khác nhau ngay tại bước này. Bản trước dùng cùng quy tắc cũ để dựng mọi ngân hàng đã lưu. Sau khi đổi giáo trình, đề chặng 2 mất phần câu hỏi `qs` vì thiếu dung lượng không dựng lại được từ seed và dấu `cv`. Phiên còn `qs` vẫn mở được.

| Seed | Dấu đề của d87b444 và 69fdc19 | Dấu đề của dd17711 | Trước sửa với ngân hàng chặng 2 chỉ lưu bố cục | Sau sửa |
|---|---|---|---|---|
| 554 | 6623c6b5 | 3dc17dc6 | Không mở được | Khớp cả ba bản |
| 943 | b0c53855 | acd7f43f | Không mở được | Khớp cả ba bản |

[build-mock-bank.js](../../tools/build-mock-bank.js) khóa mã nguồn và trường `generator` cho từng ngân hàng. Hai ngân hàng đầu dùng v1, mỗi bản có 59 bài giao tiếp. Đã so dữ liệu với bản trước, toàn bộ bố cục, thẻ và kỹ năng cũ giống hệt sau khi bỏ hai trường mô tả mới. Ngân hàng 3 dùng v2, có 69 bài giao tiếp của dd17711. Công cụ lấy 22 trật tự hợp lệ của 20 câu đủ điều kiện từ đúng mã nguồn chặng 2. Chạy công cụ hai lần tạo cùng tệp.

[mock.js](../../js/mock.js) dùng quy tắc ứng với ngân hàng khi xáo ô. Chỉ hai ngân hàng đầu được dùng v1 khi tệp cũ chưa có trường phiên bản. Nếu gặp phiên bản lạ, bỏ qua ngân hàng đó và tiếp tục kiểm các nguồn khác. Bộ chấm hiện hành vẫn chấm câu trả lời. Phiên có trọn bộ câu hỏi được ưu tiên. Giữ kiểm tra dấu đề và định dạng lưu trên máy. Không thay đổi điểm đã lưu.

## Kiểm thử

Mỗi ô ứng với các seed 1–1.000 của một cấp. Thử riêng từng ngân hàng bằng cách tắt nguồn sinh đề hiện hành trong VM và chỉ nạp một ngân hàng. Bản trước được cấp thêm bố cục của chặng 2 như trong mô phỏng ban đầu để cô lập lỗi thuật toán. Dữ liệu so sánh sinh bằng mã thật của từng commit. Đã xóa `qs`, so toàn bộ câu hỏi và thứ tự ô, trạng thái phiên gồm đáp án, cờ, vị trí, thời hạn và lịch sử, rồi đối chiếu kết quả chấm.

| Nguồn | HSK 1 trước → sau | HSK 2 trước → sau | HSK 3 trước → sau |
|---|---|---|---|
| d87b444 | 1.000 → 1.000 | 1.000 → 1.000 | 1.000 → 1.000 |
| 69fdc19 | 1.000 → 1.000 | 1.000 → 1.000 | 1.000 → 1.000 |
| dd17711 | 1.000 → 1.000 | 1.000 → 1.000 | 998 → 1.000 |

**Tổng trước sửa 8.998/9.000, sau sửa 9.000/9.000.** Chạy thêm cùng 9.000 tổ hợp trên bố cục mô phỏng 80 bài, 878 thẻ, cho phép tra cả giáo trình mới và ba ngân hàng, khôi phục đúng 9.000/9.000. Đây là hai cách kiểm cùng tập seed.

- `npm test` đạt 236/236, gồm các ca hồi quy seed 554 và 943 với hai phiên bản thuật toán. Đã kiểm trường hợp bộ chấm hiện tại thay đổi, ngân hàng không có trường phiên bản, sai phiên bản và sai dấu đề.
- `check-bank.js` nguyên bản trên mô phỏng chuyển từ trả mã 1 trước sửa và 0 sau sửa. Đã kiểm lại với ngân hàng thực, bỏ bản chụp giả trùng mã 3.
- `simulate.test.js` nguyên bản từ kế hoạch 9f42843 đạt 9/9 trước sửa với 100 seed, chưa chạm hai lỗi. Sau sửa đạt 8/9 vì đối chứng vốn giả định chưa có ngân hàng 3 nay đã tự nạp nó. Đối chứng báo 0 đề lỗi ở cả ba cấp. [Bản vá dành cho bản sao bộ mô phỏng](bank-compat-planning.patch) tách riêng môi trường đối chứng, bỏ ngân hàng 3 chỉ ở đó và yêu cầu chính xác 0/100/100 lượt không mở được ở ba cấp. Nhánh kiểm thực dùng ngân hàng 3 do công cụ sinh. Đã chạy lại đạt 9/9. Nhánh kế hoạch giữ nguyên.
- Bộ dữ liệu QA đạt 22/22 cho từng mốc d87b444, 69fdc19 và dd17711. Bốn ca Chromium về thi thử và nâng cấp đạt ở cả nguồn và bản đóng gói. Chưa kiểm tra máy thật, Firefox hoặc WebKit trong lần sửa này.

## Chạy lại

Cần Node 24, phụ thuộc phát triển của dự án, Git có đủ ba commit nguồn và nhánh kế hoạch tại 9f42843. Từ thư mục gốc, tạo các bản tách riêng để chạy mô phỏng. Lệnh dưới đây dùng HEAD của nhánh sửa lỗi.

```sh
node tools/build-mock-bank.js
git diff --exit-code -- js/mock-bank.js
npm test
tmp=$(mktemp -d)
for item in 1:d87b444 2:69fdc19 3:dd17711; do
  id=${item%:*}
  mkdir "$tmp/$id"
  git archive "${item#*:}" js tools/content-files.js | tar -xf - -C "$tmp/$id"
  node tools/check-mock-banks.js "$id" "$tmp/$id"
done
mkdir "$tmp/sim"
git archive HEAD js tests tools docs/hsk-3-0/bank-compat-planning.patch | tar -xf - -C "$tmp/sim"
git archive 9f42843 tools/hsk3-stage3 | tar -xf - -C "$tmp/sim"
(
  cd "$tmp/sim"
  git apply --no-index docs/hsk-3-0/bank-compat-planning.patch
  node tools/hsk3-stage3/check-bank.js
  node tools/hsk3-stage3/simulate.test.js "$tmp/1" "$tmp/2"
  for id in 1 2 3; do
    for lv in hsk1 hsk2 hsk3; do
      node tools/check-mock-banks.js "$id" "$tmp/$id" "$lv" --projected
    done
  done
)
```

## Trước lần đổi nội dung sau

Giữ các mốc đã ghi, thêm ngân hàng nếu phiên bản thực tế phát hành khác dd17711 về dữ liệu sinh đề. Chạy lại công cụ tạo ngân hàng sau khi sửa nội dung để chụp chênh lệch của thẻ và kỹ năng. Nếu đổi thuật toán xáo, chọn phương án nhiễu hoặc dạng câu hỏi, cần lưu thêm phiên bản tương ứng. Mẫu 1.000 seed mỗi cấp chưa bao quát toàn bộ không gian seed.
