# HSK 2 • Kế hoạch chặng 3

Ngày 25/12/2026. Mốc thiết kế là [PR #10 tại dd17711](https://github.com/january1st2000/tieng-trung-tu-so-0/commit/dd17711d0a59eb71afa449eb8030d4158ef49779). So với a513e26, chỉ báo cáo CHANG_2.md thay đổi. Đây là đề xuất để duyệt. Kho hiện dạy **417/500 mục từ**, ghi **31/78 mục ngữ pháp đã giảng** và có hình nét của **100/100 chữ**. Bảy bài, bài luyện viết và ngân hàng đề tiếp theo chưa được triển khai.

## Quyết định đề nghị

Giữ thứ tự 73 mã hiện tại gồm 4 bài làm quen và 69 bài giao tiếp. Thêm hsk2-18 đến hsk2-24 sau hsk2-17, trước hsk3-1. Người vừa xong 17 bài nhưng chưa sang HSK 3 được đề xuất bài 18. Người đã sang HSK 3 đi tiếp ở HSK 3. Cả hai giữ 17 bài hoàn thành và thấy rõ 7 bài bổ sung. Tổ chức luyện viết thành lộ trình riêng có thể mở lại từ bất kỳ bài nào. Chỉ bắt đầu soạn sau khi nghiệm thu chặng 2 và chạy đối chiếu lại trên bản được duyệt.

| Tài liệu | Cách dùng |
|---|---|
| [tu.tsv](tu.tsv) | 500 dòng theo STT đề cương, sau đó hai dòng bù. Lọc “xử lý” để giao việc. Bài dẫn là nơi đang có bằng chứng, thẻ trước là nơi sở hữu mã chữ. |
| [ngu-phap.tsv](ngu-phap.tsv) | 78 mục, trang, trạng thái gốc, địa chỉ giảng và luyện, bài chịu trách nhiệm, phần thiếu |
| [chu-viet.tsv](chu-viet.tsv) | 100 chữ theo số gốc, tệp nét, số nét, lịch học và hai điều kiện kỹ thuật cần kiểm |
| [BAI_HOC.md](BAI_HOC.md) | Bảy bài đủ bốn kỹ năng, phần cần bổ sung trong 17 bài cũ và cách xử lý từ đa nghĩa |
| [VIET.md](VIET.md) | Hai dạng viết, giới hạn chấm, lưu dữ liệu và tiêu chí thử trên máy thật |
| [Công cụ](../../../tools/hsk3-stage3/) | Mô phỏng trong bộ nhớ, kiểm tra bảng, đọc PDF ngoại tuyến và kiểm thử bảo toàn dữ liệu |

## Ba nhóm việc

| Xử lý | Mục | Thẻ mới | Quy tắc |
|---|---:|---:|---|
| Giữ | 417 | 0 | 300 ở HSK 1 và 117 mục tiếp theo. 416 mục có thẻ, 只 zhī giảng riêng. |
| Chuyển | 31 | 0 | Chuyển 30 thẻ từ 21 bài. Hai nghĩa 花 cùng đi với một mã. Giữ câu cũ trong bài ôn. |
| Thêm | 49 | 49 | Soạn từ, nghĩa, câu mẫu, âm, nét, luyện và đáp án. |
| Giảng | 3 | 0 | 点2, 过去1 và 过 guò cần lời giảng, ví dụ và bài luyện riêng. |
| Bù HSK 3 | 2 | 2 | Nằm ngoài 500. Chỉ thêm trong hai bài HSK 3 bị thiếu từ. |

**Giải thích mốc 52.** Bảng từ ghi 32 mục muộn và 51 chưa dạy. Trong 32 có 31 mục trên thẻ và một động từ 过 guò chỉ giảng ở hsk3-25. Vì vậy nhóm 52 là 51 cộng 1. Trong 51, có 1 mới nhắc nghĩa, 11 xuất hiện trong câu và 39 chưa có. Cách tính 49 thẻ cộng 3 nghĩa giúp tránh ghi chồng lên 点 ở bai-6, 过 guo ở hsk2-10 và 过去2 ở hsk3-28. Trạng thái gốc trong bảng dùng the cho thẻ, ke cho nghĩa giảng bổ sung, neu cho mới nhắc, cau cho chỉ gặp trong câu và khong cho chưa dạy nghĩa này.

**Từ bù.** hsk3-1 chuyển 里面 và 上面, còn 5 thẻ, thêm 名单 míngdān để kiểm danh sách đồng nghiệp. hsk3-5 chuyển 帮, còn 5 thẻ, thêm 病人 bìngrén để nói về người bệnh. Hai từ đều thuộc HSK 3, chưa có thẻ. Giữ ít nhất 6 và tối đa 13 thẻ mới, cả ôn ít nhất 10. Các bài nguồn khác vẫn đạt ngưỡng khi giữ phần ôn. Không đưa từ bù vào thống kê HSK 2.

Tổng số thẻ dự kiến 827 + 49 + 2 = **878**. Bảy bài nhận 30 + 49 = **79** thẻ. 500/500 chỉ là số mục đã được phân chỗ. Sau khi soạn phải kiểm nghĩa và lời giảng lại bằng công cụ chính thức của kho. Không lấy cột đích làm bằng chứng đã học.

## Nguồn và cách so

[Đề cương HSK chính thức](https://hsk.cn-bj.ufileos.com/3.0/%E6%96%B0%E7%89%88HSK%E8%80%83%E8%AF%95%E5%A4%A7%E7%BA%B21219.pdf) gồm 406 trang, phát hành 11/2025. SHA-256 của tệp đã đọc là `d8b6646599bc9a0c9616a4cb06d4b37461f8792f70a3171016d00fcd8eda09ad`. Trang PDF đếm từ 1 và hơn số in 3 trang.

| Nội dung | Trang in | Trang PDF | Phạm vi xác minh |
|---|---|---|---|
| Nhiệm vụ, chủ đề HSK 2 | 6–10, 58–59 | 9–13, 61–62 | Định hướng tình huống của bài, chưa đánh giá toàn bộ kỹ năng |
| Từ 1–500 | 77–89 | 80–92 | Cấp chính, STT, chữ và chỉ số nghĩa, pinyin giữ thanh. Trang 84 đổi cấp, trang 89 dừng tại 500. |
| 病人 và 名单 | 90, 96 | 93, 99 | STT 537 và 771 |
| HSK（一级）~（二级）书写字 | 374 | 377 | STT 1–100 và chữ theo đúng thứ tự, không lấy bảng nhận đọc |
| Ngữ pháp HSK 2 | 386–388 | 389–391 | Mục 1–34, 35–65, 66–78 theo thứ tự bảng của kho. Số mục là cách nhóm của dự án. |

Đối chiếu theo lớp văn bản PDF, bỏ khoảng cách, gạch nối, nháy ngăn âm và khác biệt hoa thường khi so âm. Kiểm nội dung dòng ngữ pháp theo thứ tự trên trang, tên nhóm tìm ở phần trước vì có ô gộp. Đã đối chiếu các liên kết trong giáo trình bằng audit của kho. Không suy ra từ loại trong ngoặc hoặc đủ nghĩa chỉ từ hình chữ. Nguồn tên từ trong bảng là [words.tsv](../../../tools/hsk3/words.tsv), ghi công itsyujay/hsk3-vocabulary, CC BY 4.0 theo [match.js](../../../tools/hsk3/match.js). Phần dịch trọng tâm, đích bài và phân nhóm là đề xuất mới.

Đã rà [kế hoạch](../KE_HOACH.md), [ảnh hưởng di chuyển](../ANH_HUONG_CHUYEN_TU.md), [chặng 1.1](../CHANG_1_1.md), [chặng 2](../CHANG_2.md), [bảng từ](../DOI_CHIEU_TU.md), [bảng ngữ pháp](../DOI_CHIEU_NGU_PHAP.md) và [bản vá QA lịch sử](../qa-hsk3-chang-1-1.patch). Giữ ràng buộc về mã, ngân hàng đề, hạn mức bài, lời giảng và thử lại. Không áp lại bản vá cũ. Khi kiểm chặng 2 xem thêm [báo cáo QA riêng](https://github.com/january1st2000/tieng-trung-tu-so-0/blob/feature/codex-hsk3-qa/tools/qa-hsk3/STAGE2.md).

## Chạy lại từ gốc kho

Cần Node 24, Python 3 và PyMuPDF. Dùng các bản sao mã nguồn ở đúng commit. Chỉ lệnh có `--write` ghi lại ba bảng trong thư mục kế hoạch.

```sh
node tools/hsk3-stage3/project.js
python tools/hsk3-stage3/verify_pdf.py /path/to/hsk.pdf
node --test tools/hsk3-stage3/simulate.test.js
old=$(mktemp -d)
nine=$(mktemp -d)
git archive d87b444 js tools/content-files.js | tar -x -C "$old"
git archive 69fdc19 js tools/content-files.js | tar -x -C "$nine"
node tools/hsk3-stage3/simulate.test.js "$old" "$nine"
```

Lệnh mặc định dùng hai bố cục đóng băng với mã của PR. Lệnh cuối chạy mã hai đời cũ thật. Khi đổi phương án, sửa plan.js, chạy `node tools/hsk3-stage3/project.js --write`, so diff ba bảng rồi chạy lại mọi phép thử. Các mốc số lượng cố ý khóa theo SHA đánh giá.

## Lỗi chặn khi chuyển tiếp • đề HSK 3 rút gọn số 554

Chạy riêng `node tools/hsk3-stage3/check-bank.js`. **Đã tái hiện, trả mã 1**. Trước khi thay đổi, ba bản gốc đều mở được đề từ hạt giống 554. Với bản PR, giữ nguyên `qs` thì đề vẫn mở được sau chuyển. Xóa `qs` như trường hợp cần tiết kiệm bộ nhớ, thêm bố cục PR vào ngân hàng số 3 trong VM và gọi restore. Đề này trả về null. Không gộp ca trượt vào kết quả xanh của 100 hạt giống đầu.

Tại js/mock.js dòng 94, đề đang chạy dùng TT.checkOrder, mọi ngân hàng khác đều dùng oldSame. Với câu 我们 下午 两 点 开会。, các bản d87b444 và 69fdc19 giữ thứ tự xáo 下午 两 点 我们 开会, dấu đề 6623c6b5. PR coi đây là một đáp án đúng nên đảo ô thành 开会 点 两 下午 我们, dấu đề 3dc17dc6. Khi PR trở thành ngân hàng cũ, cùng bố cục cũng không đủ để khôi phục đúng dấu đề này.

Đề nghị lưu phiên bản thuật toán sinh đề cùng từng ngân hàng. Giữ nguyên nhánh cũ cho ngân hàng 1 và 2. Với ngân hàng của bản phát hành chặng 2, đóng băng cả tập trật tự hợp lệ của từng câu xếp khi sinh đề, kể cả ngoại lệ. Lúc dựng đề dùng tập này để quyết định đảo ô, còn chấm đáp án theo quy tắc đã duyệt. Đừng ghi bản rút gọn nếu không chứng minh dựng lại được đề từ ngân hàng tương ứng. Không bỏ kiểm tra dấu đề. Khóa hạt 554 cùng hạt 1–100 vào phép thử tương thích trước khi thay đổi giáo trình.

## Kết quả mô phỏng và điều kiện nghiệm thu

Đã chạy 9/9 phép thử trong simulate.test.js với mã thật của hai mốc cũ. Đã chạy riêng phép thử 554 bên trên và phép thử này trượt.

- Đối chiếu trực tiếp PDF đủ 500 mục, 2 từ bù, 78 mục ngữ pháp, 100 chữ. Kiểm đủ liên kết cũ bằng match và audit trước khi xếp lại. Sau đó công cụ xét đích từng dòng, thẻ, cách đọc và giới hạn bài. Đã thử đưa vào danh sách trùng, thiếu nghĩa, thiếu từ bù, bù trùng mã. Công cụ từ chối cả năm phương án sai.
- Môi trường VM giữ thẻ cũ, dùng thẻ giả và mượn khung kỹ năng hsk2-17 cho bảy bài mới. 73 mã ban đầu giữ thứ tự, 827 thẻ và TT.INFO cũ giữ nguyên. Hồ sơ giả của d87b444, 69fdc19 và PR được đọc tại chỗ, nhập thay, gộp hai lần, mở lại và so ngày ôn tại ba mốc cùng ghi chú, yêu thích, bài xong. Thêm phép thử 42 phiên thẻ và nghe chép của 21 bài PR, ba đề dở và ba điểm thi qua tải lại và nhập lặp.
- Dùng hạt giống 1–100 mỗi cấp mỗi mốc. 600 đề rút gọn của hai bản cũ khôi phục đúng bằng hai ngân hàng đang có. Khi chưa lưu bố cục PR, mất khả năng dựng lại 0/100 đề HSK 1, 100/100 HSK 2 và 100/100 HSK 3 của PR trong mô phỏng. Đề PR có kèm câu hỏi vẫn mở đúng. Khi thêm bản chụp PR vào RAM, khôi phục đúng 300/300 đề rút gọn. So câu, trạng thái phiên và kết quả chấm. Đây là kiểm thử đề HSK 2.0 đang có trong ứng dụng.
- **Điều kiện trước khi đổi nội dung** là khóa SHA thực sự phát hành chặng 2 trong RELEASED, tạo lại ngân hàng với cả phần thay đổi câu mẫu và kỹ năng, lưu bộ đối chứng trước khi soạn và chạy lại sau khi soạn. Mã số 3 trong thử nghiệm chỉ dành cho VM. Không dùng SHA tạm thay cho bản phát hành.
- **Chưa kiểm tra** bài mới thật, thay ví dụ hay âm thanh thật, luồng mở bài sau khi thêm 7 bài, bộ lọc và TT.SENSES sau sinh lại, tương tác viết hoặc nâng cấp lưu trữ chữ. Cần thử đủ cả khi đầy bộ nhớ và hai tab, nút hoàn tác, lịch ôn, gói ngoại tuyến, Chromium, Firefox, WebKitGTK, Safari và thiết bị cảm ứng thật. Phải có đối soát độc lập nội dung, ghi rõ mức giáo viên và người thật đã kiểm.
- Nghiệm thu nội dung khi có bằng chứng cho 500 mục, 78 mục ngữ pháp có giảng, mẫu và luyện đúng cấp hoặc lý do miễn hợp lệ, 100 chữ mở được và lưu được tiến độ, hai dạng viết đã duyệt. Kiểm lại 70 mục cấp 1, các trật tự câu đúng, dữ liệu cũ và mọi đề rút gọn. Chỉ báo mức hoàn thành thực tế.
