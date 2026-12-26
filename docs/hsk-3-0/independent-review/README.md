# Soát độc lập trước chặng 3

Ngày 26/12/2026 · [Kế hoạch 9f42843](https://github.com/january1st2000/tieng-trung-tu-so-0/tree/9f4284343e3b5b85d091b8feb760797f38a42565/docs/hsk-3-0/stage-3-planning) · [ứng dụng dd17711](https://github.com/january1st2000/tieng-trung-tu-so-0/commit/dd17711d0a59eb71afa449eb8030d4158ef49779).

**Đề xuất giữ bảy bài, thử lịch viết đã điều chỉnh và tách bài 23 thành ba buổi ngắn.** Chưa chuyển thẻ trên ứng dụng. [Ca đề 554](../../../tools/independent-review/check.js) vẫn trượt trên mốc này khi mô phỏng đổi giáo trình. Trước lúc chuyển nội dung, thử lại trên bản đã ghép phần sửa ngân hàng và dùng SHA thật của bản phát hành.

## Hồ sơ bàn giao

| Cần làm | Dữ liệu để mở |
|---|---|
| So từ, âm, nhãn, nghĩa, bài đích | [500 mục HSK 1–2](tu500.tsv) |
| Giao bài cho người soạn | [78 mẫu kiểm ngữ pháp](ngu-phap78.tsv) và [phân tích bảy bài](BAI_HOC.md) |
| Tra bộ, âm, ví dụ, số nét và lịch thử | [100 chữ viết](viet100.tsv) |
| Kiểm lộ trình, lưu trữ và điều kiện phát hành | [Phiếu nghiệm thu](NGHIEM_THU.md) |
| Ước lượng HSK 3 | [224 mục chưa dạy](khoi-luong-hsk3.tsv) và [150 chữ tiếp theo](viet150.tsv) |

Các bảng TSV dùng UTF-8. Số mục là khóa đối chiếu. Dùng cả chữ, âm và chỉ số nghĩa khi tra. Mã thẻ hiện vẫn là chữ Hán. Các ví dụ và lịch thử là đề xuất của AI, cần giáo viên xem trước khi đưa vào bài.

## HSK 2 còn thiếu gì

Trên mốc này, 417/500 mục đã có bằng chứng đúng hoặc sớm hơn cấp. Hai số **447 mục gắn thẻ** và **417 mục đã học đúng cấp** dùng hai tiêu chí khác nhau. Trong 447 mục có thẻ, 31 mục nằm ở cấp sau. 416 mục học đúng cấp cộng lượng từ 只 zhī được giảng riêng thành 417. Còn 83 mục gồm 31 mục chuyển trên 30 thẻ, 49 thẻ mới và ba nghĩa cần giảng riêng là 点2, 过去1, 过 guò. Hai từ bù 名单 và 病人 thuộc HSK 3. Dự kiến 827 + 49 + 2 = 878 thẻ.

Bảng 500 đối chiếu pinyin, chữ, nhãn gốc với nhãn cũ của thẻ và nghĩa tiếng Việt theo từng hàng. Âm trên thẻ đã bỏ khác biệt khoảng cách khi so. Bốn hàng cần quyết định cách hiển thị là 面条儿／面条, 谁 shéi/shuí, 喂1 wèi／wéi và 学生 xuéshēng／xuésheng. Giữ âm tra cứu và âm hội thoại riêng. Với 面条儿, cho phép đúng cặp ghi trong bảng, từ chối âm sai.

**Từ loại.** Tách phần ngoài ngoặc của cột 词性 trong PDF. Quy đổi nhãn chỉ thời gian, vị trí và nơi chốn về danh từ khi so. Trong 500 hàng có 393 khớp nhãn chính, 34 chỉ khớp một phần, 12 khác nhãn, 8 có thẻ nhưng đề cương bỏ trống nhãn, 53 chưa gắn thẻ cho nghĩa tương ứng. Khác nhãn là tín hiệu soát. Một thẻ có thể gom nhiều nghĩa, một nhãn dạy học có thể mô tả chức năng giao tiếp. Không lấy 46 chênh lệch làm số lỗi hay tự đổi TT.INFO.

| Ưu tiên soát | Việc cần làm |
|---|---|
| 喂1, 站1, 花2 | Thẻ đều ghi động từ. Cần chỉ rõ thán từ khi nghe điện thoại, danh từ chỉ trạm và danh từ chỉ hoa. Giữ nguyên lịch của 站 và 花. |
| 可能, 离 | Đối chiếu vai trò trong câu và cách phân loại của đề cương trước khi ánh xạ bộ lọc. |
| 对不起, 谢谢, 再见 | Giữ cách gọi giao tiếp trên giao diện nếu phù hợp. Tách trường từ loại phục vụ đối chiếu. |
| 日, 一点儿, 一下, 一会儿 | Phân biệt đơn vị, cụm số lượng và chức năng thời gian. |

**Nghĩa.** Cột cuối kế thừa 14 phần nghĩa trên 13 mục trong partial.tsv. Ví dụ cần chứng minh 包 bằng cả động từ gói và lượng từ một gói, 还是 bằng nghĩa vẫn hoặc lời khuyên, 口 bằng miệng. Bốn mở rộng từ cấp 1 lên cấp 2 cần kiểm riêng là 多 (十多个 và cảm thán), 给 (người hưởng lợi), 好 (mức độ), 那 (vậy thì). Đã có dẫn chứng đúng cấp cho 那. Không cộng bốn hàng vào số 500. Nghĩa đề xuất và khớp nhãn chưa chứng minh mọi ngữ cảnh đã được dạy.

## Chuẩn bị chặng 4

Mốc 229 trong [kế hoạch tổng](../KE_HOACH.md) đếm mục HSK 3 chưa có thẻ riêng. Trong 500 mục tăng thêm của cấp 3 đã có 271 mục trên thẻ và 5 mục giảng bổ sung (不用, 还, 可是, 长, 最好). Còn 224 mục thiếu bằng chứng. Nếu hai từ bù được dạy đầy đủ, chặng 4 còn **222 mục**. Đề xuất 217 thẻ mới và 5 nghĩa dùng mã đã có (得 dé, 得 děi, 地 dì, 会2, 站2). Dự kiến 878 + 217 = 1.095 thẻ nếu không thay đổi mô hình. Các mục đã gặp trong câu hoặc chỉ mới nhắc nghĩa vẫn cần bài và bài luyện.

- Đợt A có thể xếp 10 bài với 115 thẻ (5 bài × 12 và 5 bài × 11). Ưu tiên nhóm từ làm ngữ cảnh cho 15 chữ thiếu nét, thêm bài phân biệt âm của 得 và 地. Kiểm lại số thẻ và từ bù sau khi duyệt.
- Đợt B dự kiến 9 bài cho 102 thẻ (3 bài × 12 và 6 bài × 11). Bổ sung 会2, 站2 và kiểm lại toàn bộ 1.000 mục. Đây là phép chia dung lượng, chưa ấn định từng từ.
- Ngữ pháp HSK 3 có 24/96 mục đã giảng, 9 mới gặp, 29 chưa đủ và 34 chưa có. Đếm lại sau chặng 3, đặc biệt khi điều chuyển ví dụ. Còn 72 mục cần xử lý theo mốc hiện tại.
- 150 chữ cấp 3 không trùng 100 chữ đầu. Mốc d87b444 thiếu 16 chữ trong thẻ. Nay đã có 饺 qua 饺子 ở bài 16. Còn **15 chữ** vừa thiếu trong thẻ vừa chưa có dữ liệu nét là 处 丢 活 凉 毛 区 全 勺 适 收 挺 言 养 页 咱. Xem cột cuối bảng viết để tìm mục từ làm ngữ cảnh. Chỉ 42/150 có thẻ đơn trong mô phỏng. Cần tái dùng kho tiến độ chữ độc lập cho 108 chữ còn lại.

## Chạy lại từ gốc kho

Dùng Node 24 và Python 3 có PyMuPDF. Mốc kiểm thuần túy dùng bản kế hoạch, không ghi tiến độ vào trang. Lệnh cuối là ca lỗi độc lập, trên mốc này phải báo lỗi để người tích hợp thấy rủi ro.

```sh
node tools/independent-review/check.js
node --test tools/independent-review/check.test.js
python tools/independent-review/sources.py /path/outline.pdf --unicode /path/Unihan.zip /path/CJKRadicals.txt
node tools/independent-review/check.js --bank
```

- [Đề cương gốc](https://hsk.cn-bj.ufileos.com/3.0/%E6%96%B0%E7%89%88HSK%E8%80%83%E8%AF%95%E5%A4%A7%E7%BA%B21219.pdf), SHA-256 d8b6646599bc9a0c9616a4cb06d4b37461f8792f70a3171016d00fcd8eda09ad. Trang PDF 80–92 cho 500 từ, 93 và 99 cho hai từ bù, 389–391 cho ngữ pháp, 377–378 cho chữ viết. Số in ít hơn số PDF ba trang. Phép so lớp văn bản dùng lại verify_pdf.py của nhánh kế hoạch, kiểm thêm nhãn và 150 chữ. Việc so PDF không xác nhận bản dịch tiếng Việt.
- Dữ liệu khóa từ và pinyin của [kho](../../../tools/hsk3/words.tsv) dựa trên [itsyujay/hsk3-vocabulary](https://github.com/itsyujay/hsk3-vocabulary), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Bảng phân tích đã ghép nghĩa, nhãn và phương án xử lý. Các nhận xét không phải xác nhận của tác giả gốc.
- Bộ tra cứu lấy giá trị đầu kRSUnicode từ [Unihan 17](https://www.unicode.org/Public/17.0.0/ucd/Unihan.zip), ánh xạ cột cuối của [CJKRadicals](https://www.unicode.org/Public/17.0.0/ucd/CJKRadicals.txt) theo [giấy phép Unicode](UNICODE-LICENSE.txt). Đây là bộ dùng để tra, hình thành phần có thể khác khi nằm trong chữ. Số nét lấy từ dữ liệu ứng dụng.
