/* Từ gặp lại: đã có thẻ ở bài trước, bài này dùng lại. Không tính là từ mới, không tạo thêm thẻ.
 *   TT.addReview(mã bài, [[chữ, vai trò, [câu, pinyin, nghĩa], phần đổi so với thẻ gốc], …])
 *   vai trò: 'on' (Ôn tập), 'van-dung' (Vận dụng trong tình huống mới), 'mo-rong' (Mở rộng nghĩa).
 *   Phần đổi chỉ ghi khi nghĩa hoặc cách đọc ở bài này khác thẻ gốc, ví dụ 还 đọc huán là trả lại.
 */
TT.addReview = (id, list) => { TT.LESSONS.find(l => l.id === id).review = list.map(([zh, role, ex, more]) => ({ zh, role, ex, ...more })); };
TT.addReview('hsk2-1', [
  ['东西', 'van-dung', ['你 买 什么 东西？', 'nǐ mǎi shénme dōngxi', 'Bạn mua đồ gì?']],
  ['杯子', 'van-dung', ['这个 杯子 多少 钱？', 'zhège bēizi duōshao qián', 'Cái cốc này bao nhiêu tiền?']],
]);
TT.addReview('hsk2-2', [
  ['中午', 'van-dung', ['中午 我 吃 米饭。', 'zhōngwǔ wǒ chī mǐfàn', 'Buổi trưa tôi ăn cơm.']],
]);
TT.addReview('hsk2-3', [
  ['先生', 'on', ['王 先生， 您 好！', 'Wáng xiānsheng nín hǎo', 'Chào ông Vương!']],
  ['小姐', 'on', ['李 小姐 是 老师。', 'Lǐ xiǎojiě shì lǎoshī', 'Cô Lý là giáo viên.']],
  ['请', 'van-dung', ['请 坐！', 'qǐng zuò', 'Mời ngồi!']],
]);
TT.addReview('hsk2-4', [
  ['儿子', 'on', ['我 儿子 五 岁。', 'wǒ érzi wǔ suì', 'Con trai tôi năm tuổi.']],
  ['女儿', 'on', ['我 女儿 是 学生。', 'wǒ nǚ’ér shì xuésheng', 'Con gái tôi là học sinh.']],
  ['都', 'van-dung', ['我们 都 是 越南 人。', 'wǒmen dōu shì Yuènán rén', 'Chúng tôi đều là người Việt Nam.']],
  ['住', 'van-dung', ['你 住 在 哪儿？', 'nǐ zhù zài nǎr', 'Bạn sống ở đâu?']],
]);
TT.addReview('hsk2-5', [
  ['来', 'mo-rong', ['来 两 杯 茶。', 'lái liǎng bēi chá', 'Cho hai cốc trà.'], { vi: 'cho (khi gọi món)' }],
]);
TT.addReview('hsk2-6', [
  ['飞机', 'on', ['我们 坐 飞机 去 北京。', 'wǒmen zuò fēijī qù Běijīng', 'Chúng tôi đi máy bay đến Bắc Kinh.']],
  ['分钟', 'van-dung', ['休息 十 分钟。', 'xiūxi shí fēnzhōng', 'Nghỉ mười phút.']],
]);
TT.addReview('hsk2-8', [
  ['大', 'van-dung', ['这 件 太 大 了。', 'zhè jiàn tài dà le', 'Cái này to quá.']],
  ['小', 'van-dung', ['这个 杯子 很 小。', 'zhège bēizi hěn xiǎo', 'Cái cốc này rất nhỏ.']],
  ['漂亮', 'van-dung', ['你 的 衣服 很 漂亮。', 'nǐ de yīfu hěn piàoliang', 'Quần áo của bạn rất đẹp.']],
]);
TT.addReview('hsk2-10', [
  ['年', 'van-dung', ['三 年', 'sān nián', 'ba năm']],
  ['学习', 'on', ['我 学习 汉语。', 'wǒ xuéxí Hànyǔ', 'Tôi học tiếng Trung.']],
  ['时候', 'van-dung', ['你 什么 时候 来？', 'nǐ shénme shíhou lái', 'Khi nào bạn đến?']],
]);
TT.addReview('hsk2-11', [
  ['多', 'van-dung', ['超市 的 人 很 多。', 'chāoshì de rén hěn duō', 'Siêu thị rất đông người.']],
  ['少', 'van-dung', ['今天 人 很 少。', 'jīntiān rén hěn shǎo', 'Hôm nay ít người.']],
]);
TT.addReview('hsk3-1', [
  ['桌子', 'van-dung', ['桌子 上面 有 一 杯 茶。', 'zhuōzi shàngmiàn yǒu yì bēi chá', 'Trên bàn có một cốc trà.']],
  ['椅子', 'on', ['椅子 在 桌子 旁边。', 'yǐzi zài zhuōzi pángbiān', 'Ghế ở cạnh bàn.']],
  ['电脑', 'van-dung', ['这个 电脑 是 公司 的。', 'zhège diànnǎo shì gōngsī de', 'Máy tính này là của công ty.']],
  ['旁边', 'van-dung', ['银行 旁边 有 一 个 超市。', 'yínháng pángbiān yǒu yí gè chāoshì', 'Cạnh ngân hàng có một siêu thị.']],
  ['新', 'on', ['我 买 了 一 件 新 衣服。', 'wǒ mǎi le yí jiàn xīn yīfu', 'Tôi mua một cái áo mới.']],
  ['长', 'on', ['这 条 裤子 太 长 了。', 'zhè tiáo kùzi tài cháng le', 'Cái quần này dài quá.']],
]);
TT.addReview('hsk3-3', [
  ['最', 'van-dung', ['我 最 喜欢 吃 鱼。', 'wǒ zuì xǐhuan chī yú', 'Tôi thích ăn cá nhất.']],
  ['觉得', 'van-dung', ['你 觉得 怎么样？', 'nǐ juéde zěnmeyàng', 'Bạn thấy thế nào?']],
]);
TT.addReview('hsk3-4', [
  ['起床', 'on', ['我 每天 六 点 起床。', 'wǒ měitiān liù diǎn qǐchuáng', 'Mỗi ngày tôi dậy lúc sáu giờ.']],
  ['知道', 'on', ['你 知道 他 住 在 哪儿 吗？', 'nǐ zhīdào tā zhù zài nǎr ma', 'Bạn có biết anh ấy sống ở đâu không?']],
  ['就', 'mo-rong', ['他 七 点 就 上班 了。', 'tā qī diǎn jiù shàngbān le', 'Bảy giờ anh ấy đã vào làm rồi.'], { vi: 'đã (sớm hơn mình nghĩ)' }],
  ['因为', 'van-dung', ['因为 下雨， 我 没有 去。', 'yīnwèi xiàyǔ wǒ méiyǒu qù', 'Vì trời mưa, tôi không đi.']],
  ['所以', 'van-dung', ['我 很 忙， 所以 没有 来。', 'wǒ hěn máng suǒyǐ méiyǒu lái', 'Tôi rất bận nên không đến.']],
]);
TT.addReview('hsk3-5', [
  ['生病', 'on', ['孩子 生病 了。', 'háizi shēngbìng le', 'Con bị ốm rồi.']],
  ['身体', 'on', ['爸爸 的 身体 很 好。', 'bàba de shēntǐ hěn hǎo', 'Sức khỏe của bố rất tốt.']],
  ['可以', 'van-dung', ['我 可以 坐 这儿 吗？', 'wǒ kěyǐ zuò zhèr ma', 'Tôi ngồi đây được không?']],
  ['能', 'van-dung', ['你 明天 能 来 吗？', 'nǐ míngtiān néng lái ma', 'Ngày mai bạn đến được không?']],
  ['事情', 'van-dung', ['我 有 事情 跟 你 说。', 'wǒ yǒu shìqing gēn nǐ shuō', 'Tôi có chuyện muốn nói với bạn.']],
  ['药', 'on', ['你 吃 药 了 吗？', 'nǐ chī yào le ma', 'Bạn uống thuốc chưa?']],
  ['一点儿', 'van-dung', ['我 想 喝 一点儿 水。', 'wǒ xiǎng hē yìdiǎnr shuǐ', 'Tôi muốn uống một chút nước.']],
]);
TT.addReview('hsk3-6', [
  ['对不起', 'van-dung', ['对不起， 我 迟到 了。', 'duìbuqǐ wǒ chídào le', 'Xin lỗi, tôi đến muộn.']],
  ['没关系', 'van-dung', ['没关系， 明天 再 去 吧。', 'méiguānxi míngtiān zài qù ba', 'Không sao, mai đi cũng được.']],
  ['错', 'van-dung', ['我 说 错 了 吗？', 'wǒ shuō cuò le ma', 'Tôi nói sai à?']],
  ['等', 'on', ['请 等 一下。', 'qǐng děng yíxià', 'Xin đợi một chút.']],
]);
TT.addReview('hsk3-8', [
  ['生日', 'van-dung', ['今天 是 妈妈 的 生日。', 'jīntiān shì māma de shēngrì', 'Hôm nay là sinh nhật mẹ.']],
  ['时间', 'on', ['我 没有 时间。', 'wǒ méiyǒu shíjiān', 'Tôi không có thời gian.']],
]);
TT.addReview('hsk3-9', [
  ['快乐', 'van-dung', ['周末 快乐！', 'zhōumò kuàilè', 'Cuối tuần vui vẻ!']],
]);
TT.addReview('hsk3-10', [
  ['累', 'on', ['你 累 吗？', 'nǐ lèi ma', 'Bạn có mệt không?']],
  ['别', 'on', ['别 说 了！', 'bié shuō le', 'Đừng nói nữa!']],
]);
TT.addReview('hsk3-11', [
  ['真', 'van-dung', ['今天 天气 真 好！', 'jīntiān tiānqì zhēn hǎo', 'Hôm nay thời tiết đẹp thật!']],
  ['写', 'on', ['请 写 你 的 名字。', 'qǐng xiě nǐ de míngzi', 'Xin viết tên của bạn.']],
  ['字', 'on', ['这个 字 怎么 写？', 'zhège zì zěnme xiě', 'Chữ này viết thế nào?']],
]);
TT.addReview('hsk3-12', [
  ['帮助', 'on', ['他 常常 帮助 同事。', 'tā chángcháng bāngzhù tóngshì', 'Anh ấy thường giúp đỡ đồng nghiệp.']],
  ['送', 'mo-rong', ['我 送 你 去 机场。', 'wǒ sòng nǐ qù jīchǎng', 'Tôi đưa bạn ra sân bay.'], { vi: 'tiễn, đưa (ai đến nơi nào)' }],
]);
TT.addReview('hsk3-14', [
  ['长', 'mo-rong', ['她 长 得 很 像 妈妈。', 'tā zhǎng de hěn xiàng māma', 'Cô ấy trông rất giống mẹ.'], { py: 'zhǎng', vi: 'trông (长得…); lớn lên, mọc' }],
]);
TT.addReview('hsk3-18', [
  ['铅笔', 'on', ['请 用 铅笔 写。', 'qǐng yòng qiānbǐ xiě', 'Xin viết bằng bút chì.']],
]);
TT.addReview('hsk3-24', [
  ['还', 'mo-rong', ['我 去 图书馆 还 书。', 'wǒ qù túshūguǎn huán shū', 'Tôi đến thư viện trả sách.'], { py: 'huán', vi: 'trả lại (đồ đã mượn)' }],
]);
TT.addReview('hsk3-25', [
  ['过', 'mo-rong', ['今年 我 在 北京 过 新年。', 'jīnnián wǒ zài Běijīng guò xīnnián', 'Năm nay tôi đón năm mới ở Bắc Kinh.'], { py: 'guò', vi: 'đón, trải qua (ngày lễ, sinh nhật); đi qua' }],
]);
TT.addReview('hsk3-26', [
  ['为什么', 'on', ['你 为什么 学习 汉语？', 'nǐ wèishénme xuéxí Hànyǔ', 'Tại sao bạn học tiếng Trung?']],
]);
TT.addReview('hsk3-27', [
  ['虽然', 'van-dung', ['虽然 很 累， 但是 很 高兴。', 'suīrán hěn lèi dànshì hěn gāoxìng', 'Tuy rất mệt nhưng rất vui.']],
]);
