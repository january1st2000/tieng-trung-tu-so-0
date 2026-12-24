# Độ phủ từ vựng HSK 1 đến 3 (bản 2.5)

Tạo bằng `tools/hsk-table.js` và kiểm bằng `tools/hsk-cumulative.js`. Bài kiểm “23 độ phủ HSK cộng dồn” trong `tests/regress.test.js` chặn việc lùi lại.

## Vì sao có 150, 151 và 297

Mục tiêu 150, 300, 600 là số từ cộng dồn: hết HSK 1 biết 150 từ, hết HSK 2 biết 300, hết HSK 3 biết 600.

| Tệp danh sách | Số dòng | Trùng với cấp dưới | Mục mới |
| --- | --- | --- | --- |
| Cấp 1 | 150 | 0 | 150 |
| Cấp 2 | 151 | 0 | 151 |
| Cấp 3 | 300 | 3 (过, 还, 长) | 297 |

- 过, 还, 长 nằm ở cả cấp 2 và cấp 3 vì mỗi lần một nghĩa, một âm: 过 guo và guò, 还 hái và huán, 长 cháng và zhǎng. Trang dạy âm thứ nhất trên thẻ, âm thứ hai ở phần “Từ đã học, gặp lại trong bài này” của hsk3-25, hsk3-24, hsk3-14.
- Vì vậy tổng số chữ khác nhau là 598, còn tổng số dòng là 601. Trang ghi đúng con số đếm được, không làm tròn thành 600.

## Trước và sau

| Học hết cấp | Trước (bản đang chạy) | Sau |
| --- | --- | --- |
| HSK 1 | 120 trên 150 (80,0%) | 150 trên 150 (100%) |
| HSK 2, cộng dồn | 264 trên 301 (87,7%) | 301 trên 301 (100%) |
| HSK 3, cộng dồn | 598 trên 598 (100%) | 598 trên 598 (100%) |

Danh sách 58 từ đã chuyển: `VOCABULARY_MAPPING.md`. Từ còn thiếu: không có.

## Tổng số

| Cấp trên trang | Lượt thẻ từ | Từ duy nhất | Bị trùng | Đúng cấp | Thuộc cấp thấp hơn | Thuộc cấp cao hơn | Ngoài danh sách |
| --- | --- | --- | --- | --- | --- | --- | --- |
| HSK 1 | 172 | 172 | 0 | 150 | 0 | 18 | 4 |
| HSK 2 | 211 | 211 | 0 | 136 | 0 | 35 | 40 |
| HSK 3 | 340 | 340 | 0 | 259 | 0 | 0 | 81 |
| Cả ba cấp | 723 | 723 | 0 |  |  |  | 125 |

## Độ phủ

“Đã dạy khi học hết cấp” tính các từ có thẻ học ở cấp đó hoặc cấp dưới trên trang.

| Danh sách chuẩn | Số mục | Có thẻ ở đâu đó trên trang | Đã dạy khi học hết cấp cùng tên | Còn thiếu hẳn |
| --- | --- | --- | --- | --- |
| Riêng HSK 1 | 150 | 150 (100,0%) | 150 (100,0%) | 0 |
| Riêng HSK 2 | 151 | 151 (100,0%) | 151 (100,0%) | 0 |
| Cộng dồn HSK 1 đến 2 | 301 | 301 (100,0%) | 301 (100,0%) | 0 |
| Riêng HSK 3 | 297 | 297 (100,0%) | 297 (100,0%) | 0 |
| Cộng dồn HSK 1 đến 3 | 598 | 598 (100,0%) | 598 (100,0%) | 0 |

## Từ ngoài danh sách

**HSK 1:** 越南 多大 没 饭馆.

**HSK 2:** 斤 下班 每天 贵姓 名片 电话 父亲 母亲 职员 点菜 肉 杯 辣 买单 开车 走路 风 度 夏天 冬天 越来越 雨伞 西服 鞋 踢 足球 常常 大学 毕业 今年 以后 数字 左右 差不多 一半 假期 计划 海 男人 女人.

**HSK 3:** 文件 上面 里面 产品 材料 塑料 质量 价格 轻 客户 箱子 不如 房子 忘 钥匙 堵车 没问题 帮 抱歉 不好意思 下次 开会 建议 意见 提 改 邀请 请客 聚会 有空 可惜 晚饭 恭喜 祝 顺利 成功 生意 开业 新年 干杯 加班 麻烦 无聊 吵 受不了 棒 厉害 流利 进步 做饭 哪里 感谢 支持 合作 多亏 眼镜 厨房 糖 果汁 葡萄 黄 普通话 词语 字典 云 刮 河 兴趣 刷 举行 表演 敢 以为 出现 低 相同 作用 表示 使 信 花园.

Các từ này giữ lại vì hội thoại công việc và đời sống cần tới.

## Chưa xác minh

- Danh sách dùng để đối chiếu lấy từ kho cộng đồng `glxxyz/hskhsk.com` (tệp ghi là bản chính thức 2012). Hai trang www.chinesetest.cn và www.hskhsk.com bị mạng của môi trường làm việc chặn, nên **chưa đối chiếu trực tiếp với cơ quan tổ chức kỳ thi**.
- Bốn danh sách công khai khác (clem109, plaktos, gigacool: 150, 150, 299 mục; drkameleon: 150, 147, 298 mục) thuộc một bản cũ hơn, xếp lệch cấp vài chục từ. Khi lệch, trang theo bản 2012.
- Độ phủ ngữ pháp: chưa có danh sách đủ tin cậy để đối chiếu nên không ghi phần trăm.
- 140 cụm từ giao tiếp không tính vào bất kỳ con số nào ở trên.
