/* Từ gặp lại: đã có thẻ ở bài trước, bài này dùng lại. Không tính là từ mới, không tạo thêm thẻ.
 *   TT.addReview(mã bài, [[chữ, vai trò, [câu, pinyin, nghĩa], phần đổi so với thẻ gốc], …])
 *   vai trò: 'on' (Ôn tập), 'van-dung' (Vận dụng trong tình huống mới), 'mo-rong' (Mở rộng nghĩa).
 *   Phần đổi chỉ ghi khi nghĩa hoặc cách đọc ở bài này khác thẻ gốc, ví dụ 还 đọc huán là trả lại.
 */
TT.addReview = (id, list) => { TT.LESSONS.find(l => l.id === id).review = list.map(([zh, role, ex, more]) => ({ zh, role, ex, ...more })); };
TT.addReview('hsk2-1', [
  ['东西', 'van-dung', ['你 买 什么 东西？', 'nǐ mǎi shénme dōngxi', 'Bạn mua đồ gì?']],
  ['杯子', 'van-dung', ['这个 杯子 多少 钱？', 'zhège bēizi duōshao qián', 'Cái cốc này bao nhiêu tiền?']],
  ['超市', 'van-dung', ['我 去 超市。', 'wǒ qù chāoshì', 'Tôi đi siêu thị.']],
  ['卖', 'van-dung', ['超市 卖 水果。', 'chāoshì mài shuǐguǒ', 'Siêu thị bán hoa quả.']],
  ['便宜', 'van-dung', ['这 件 衣服 很 便宜。', 'zhè jiàn yīfu hěn piányi', 'Cái áo này rất rẻ.']],
  ['给', 'van-dung', ['妈妈 给 我 钱。', 'māma gěi wǒ qián', 'Mẹ cho tôi tiền.']],
  ['牛奶', 'van-dung', ['妹妹 喜欢 喝 牛奶。', 'mèimei xǐhuan hē niúnǎi', 'Em gái thích uống sữa.']],
  ['真', 'van-dung', ['苹果 真 便宜！', 'píngguǒ zhēn piányi', 'Táo rẻ thật!']],
  ['找', 'van-dung', ['找 您 十 块。', 'zhǎo nín shí kuài', 'Thối lại anh, chị mười tệ.']],
]);
TT.addReview('hsk2-2', [
  ['中午', 'van-dung', ['中午 我 吃 米饭。', 'zhōngwǔ wǒ chī mǐfàn', 'Buổi trưa tôi ăn cơm.']],
  ['早上', 'van-dung', ['早上 七 点', 'zǎoshang qī diǎn', 'bảy giờ sáng']],
  ['晚上', 'van-dung', ['晚上 你 做 什么？', 'wǎnshang nǐ zuò shénme', 'Buổi tối bạn làm gì?']],
  ['起床', 'van-dung', ['你 早上 几 点 起床？', 'nǐ zǎoshang jǐ diǎn qǐchuáng', 'Buổi sáng mấy giờ bạn dậy?']],
  ['半', 'van-dung', ['现在 九 点 半。', 'xiànzài jiǔ diǎn bàn', 'Bây giờ là chín giờ rưỡi.']],
  ['休息', 'van-dung', ['今天 我 休息。', 'jīntiān wǒ xiūxi', 'Hôm nay tôi nghỉ.']],
  ['时间', 'van-dung', ['你 明天 有 时间 吗？', 'nǐ míngtiān yǒu shíjiān ma', 'Ngày mai bạn có thời gian không?']],
  ['公司', 'van-dung', ['我 在 公司 工作。', 'wǒ zài gōngsī gōngzuò', 'Tôi làm việc ở công ty.']],
  ['上班', 'van-dung', ['你 几 点 上班？', 'nǐ jǐ diǎn shàngbān', 'Mấy giờ bạn vào làm?']],
  ['下班', 'van-dung', ['我 五 点 下班。', 'wǒ wǔ diǎn xiàbān', 'Tôi tan làm lúc năm giờ.']],
  ['忙', 'van-dung', ['你 忙 吗？', 'nǐ máng ma', 'Bạn có bận không?']],
  ['到', 'van-dung', ['从 星期一 到 星期六', 'cóng xīngqīyī dào xīngqīliù', 'từ thứ Hai đến thứ Bảy']],
]);
TT.addReview('hsk2-3', [
  ['先生', 'on', ['王 先生， 您 好！', 'Wáng xiānsheng nín hǎo', 'Chào ông Vương!']],
  ['小姐', 'on', ['李 小姐 是 老师。', 'Lǐ xiǎojiě shì lǎoshī', 'Cô Lý là giáo viên.']],
  ['请', 'van-dung', ['请 坐！', 'qǐng zuò', 'Mời ngồi!']],
  ['一下', 'van-dung', ['你 看 一下。', 'nǐ kàn yíxià', 'Bạn xem một chút nhé.']],
  ['电话', 'van-dung', ['你 的 电话 是 多少？', 'nǐ de diànhuà shì duōshao', 'Số điện thoại của bạn là bao nhiêu?']],
  ['知道', 'van-dung', ['你 知道 他 姓 什么 吗？', 'nǐ zhīdào tā xìng shénme ma', 'Bạn có biết anh ấy họ gì không?']],
]);
TT.addReview('hsk2-4', [
  ['儿子', 'on', ['我 儿子 五 岁。', 'wǒ érzi wǔ suì', 'Con trai tôi năm tuổi.']],
  ['女儿', 'on', ['我 女儿 是 学生。', 'wǒ nǚ’ér shì xuésheng', 'Con gái tôi là học sinh.']],
  ['都', 'van-dung', ['我们 都 是 越南 人。', 'wǒmen dōu shì Yuènán rén', 'Chúng tôi đều là người Việt Nam.']],
  ['住', 'van-dung', ['你 住 在 哪儿？', 'nǐ zhù zài nǎr', 'Bạn sống ở đâu?']],
  ['孩子', 'van-dung', ['你 有 几 个 孩子？', 'nǐ yǒu jǐ gè háizi', 'Bạn có mấy con?']],
]);
TT.addReview('hsk2-5', [
  ['来', 'mo-rong', ['来 两 杯 茶。', 'lái liǎng bēi chá', 'Cho hai cốc trà.'], { vi: 'cho (khi gọi món)' }],
  ['面条', 'van-dung', ['我 想 吃 面条。', 'wǒ xiǎng chī miàntiáo', 'Tôi muốn ăn mì.']],
  ['觉得', 'van-dung', ['我 觉得 羊肉 太 辣 了。', 'wǒ juéde yángròu tài là le', 'Tôi thấy thịt cừu cay quá.']],
  ['可以', 'van-dung', ['我 可以 看 一下 菜单 吗？', 'wǒ kěyǐ kàn yíxià càidān ma', 'Tôi xem thực đơn một chút được không?']],
]);
TT.addReview('hsk2-6', [
  ['飞机', 'on', ['我们 坐 飞机 去 北京。', 'wǒmen zuò fēijī qù Běijīng', 'Chúng tôi đi máy bay đến Bắc Kinh.']],
  ['分钟', 'van-dung', ['休息 十 分钟。', 'xiūxi shí fēnzhōng', 'Nghỉ mười phút.']],
  ['开车', 'van-dung', ['你 会 开车 吗？', 'nǐ huì kāichē ma', 'Bạn có biết lái xe không?']],
]);
TT.addReview('hsk2-7', [
  ['雪', 'van-dung', ['北京 下 雪 了。', 'Běijīng xià xuě le', 'Bắc Kinh có tuyết rồi.']],
]);
TT.addReview('hsk2-8', [
  ['大', 'van-dung', ['这 件 太 大 了。', 'zhè jiàn tài dà le', 'Cái này to quá.']],
  ['小', 'van-dung', ['这个 杯子 很 小。', 'zhège bēizi hěn xiǎo', 'Cái cốc này rất nhỏ.']],
  ['漂亮', 'van-dung', ['你 的 衣服 很 漂亮。', 'nǐ de yīfu hěn piàoliang', 'Quần áo của bạn rất đẹp.']],
  ['穿', 'van-dung', ['你 今天 穿 什么？', 'nǐ jīntiān chuān shénme', 'Hôm nay bạn mặc gì?']],
  ['新', 'van-dung', ['他 的 西服 是 新 的。', 'tā de xīfú shì xīn de', 'Bộ com lê của anh ấy là đồ mới.']],
]);
TT.addReview('hsk2-10', [
  ['年', 'van-dung', ['三 年', 'sān nián', 'ba năm']],
  ['学习', 'on', ['我 学习 汉语。', 'wǒ xuéxí Hànyǔ', 'Tôi học tiếng Trung.']],
  ['时候', 'van-dung', ['你 什么 时候 来？', 'nǐ shénme shíhou lái', 'Khi nào bạn đến?']],
  ['大学', 'van-dung', ['我 儿子 在 北京 上 大学。', 'wǒ érzi zài Běijīng shàng dàxué', 'Con trai tôi học đại học ở Bắc Kinh.']],
  ['今年', 'van-dung', ['你 今年 多大？', 'nǐ jīnnián duōdà', 'Năm nay bạn bao nhiêu tuổi?']],
  ['去年', 'van-dung', ['我们 去年 结婚。', 'wǒmen qùnián jiéhūn', 'Chúng tôi kết hôn năm ngoái.']],
]);
TT.addReview('hsk2-11', [
  ['多', 'van-dung', ['超市 的 人 很 多。', 'chāoshì de rén hěn duō', 'Siêu thị rất đông người.']],
  ['少', 'van-dung', ['今天 人 很 少。', 'jīntiān rén hěn shǎo', 'Hôm nay ít người.']],
  ['男', 'van-dung', ['男 老师', 'nán lǎoshī', 'thầy giáo']],
  ['女', 'van-dung', ['女 医生', 'nǚ yīshēng', 'bác sĩ nữ']],
  ['百', 'van-dung', ['五 百 个 人', 'wǔ bǎi gè rén', 'năm trăm người']],
  ['千', 'van-dung', ['三 千 块 钱', 'sān qiān kuài qián', 'ba nghìn tệ']],
  ['一半', 'van-dung', ['一半 是 女 学生。', 'yíbàn shì nǚ xuésheng', 'Một nửa là học sinh nữ.']],
]);
TT.addReview('hsk2-12', [
  ['玩', 'van-dung', ['孩子 在 前面 玩。', 'háizi zài qiánmiàn wán', 'Bọn trẻ chơi ở phía trước.']],
]);
TT.addReview('hsk2-13', [
  ['课', 'van-dung', ['我 上午 有 课。', 'wǒ shàngwǔ yǒu kè', 'Buổi sáng tôi có tiết học.']],
  ['问', 'van-dung', ['我 想 问 老师。', 'wǒ xiǎng wèn lǎoshī', 'Tôi muốn hỏi thầy cô.']],
  ['问题', 'van-dung', ['你 有 问题 吗？', 'nǐ yǒu wèntí ma', 'Bạn có câu hỏi không?']],
  ['吧', 'van-dung', ['我们 走 吧！', 'wǒmen zǒu ba', 'Mình đi thôi!']],
  ['对', 'van-dung', ['对， 她 是 我们 的 老师。', 'duì tā shì wǒmen de lǎoshī', 'Đúng, cô ấy là cô giáo của chúng tôi.']],
]);
TT.addReview('hsk2-14', [
  ['外', 'van-dung', ['门 外 有 人。', 'mén wài yǒu rén', 'Ngoài cửa có người.']],
  ['再', 'van-dung', ['明天 再 去 吧。', 'míngtiān zài qù ba', 'Để mai hãy đi.']],
]);
TT.addReview('hsk2-15', [
  ['元', 'van-dung', ['一共 三十 元。', 'yígòng sānshí yuán', 'Tổng cộng ba mươi tệ.']],
  ['鸡蛋', 'van-dung', ['早上 我 吃 鸡蛋。', 'zǎoshang wǒ chī jīdàn', 'Buổi sáng tôi ăn trứng gà.']],
  ['还', 'van-dung', ['你 还 要 什么？', 'nǐ hái yào shénme', 'Bạn còn cần gì nữa?']],
  ['非常', 'van-dung', ['今天 非常 热。', 'jīntiān fēicháng rè', 'Hôm nay vô cùng nóng.']],
]);
TT.addReview('hsk2-16', [
  ['它', 'van-dung', ['我 家 的 狗 很 小， 我们 都 爱 它。', 'wǒ jiā de gǒu hěn xiǎo wǒmen dōu ài tā', 'Chó nhà tôi rất nhỏ, cả nhà đều yêu nó.']],
  ['手机', 'van-dung', ['我 的 手机 在 哪儿？', 'wǒ de shǒujī zài nǎr', 'Điện thoại của tôi ở đâu?']],
  ['房间', 'van-dung', ['宾馆 的 房间 很 大。', 'bīnguǎn de fángjiān hěn dà', 'Phòng khách sạn rất rộng.']],
  ['正在', 'van-dung', ['他们 正在 吃 水果。', 'tāmen zhèngzài chī shuǐguǒ', 'Họ đang ăn hoa quả.']],
]);
TT.addReview('hsk2-17', [
  ['大家', 'van-dung', ['大家 好！', 'dàjiā hǎo', 'Chào mọi người!']],
  ['小时', 'van-dung', ['我 每天 工作 八 个 小时。', 'wǒ měitiān gōngzuò bā gè xiǎoshí', 'Mỗi ngày tôi làm việc tám tiếng.']],
  ['生病', 'van-dung', ['他 生病 了， 不 能 去 打篮球。', 'tā shēngbìng le bù néng qù dǎlánqiú', 'Anh ấy ốm rồi, không đi chơi bóng rổ được.']],
]);
TT.addReview('hsk2-23', [
  ['过', 'mo-rong', ['明天 奶奶 过 生日。', 'míngtiān nǎinai guò shēngrì', 'Ngày mai bà mừng sinh nhật.'], { py: 'guò', vi: 'đón, trải qua (ngày lễ, sinh nhật); đi qua' }],
  ['点', 'mo-rong', ['你 想 点 什么 菜？', 'nǐ xiǎng diǎn shénme cài', 'Bạn muốn gọi món gì?'], { vi: 'gọi (món); điểm (danh)' }],
]);
TT.addReview('hsk3-1', [
  ['桌子', 'van-dung', ['桌子 上面 有 一 杯 茶。', 'zhuōzi shàngmiàn yǒu yì bēi chá', 'Trên bàn có một cốc trà.']],
  ['椅子', 'on', ['椅子 在 桌子 旁边。', 'yǐzi zài zhuōzi pángbiān', 'Ghế ở cạnh bàn.']],
  ['电脑', 'van-dung', ['这个 电脑 是 公司 的。', 'zhège diànnǎo shì gōngsī de', 'Máy tính này là của công ty.']],
  ['旁边', 'van-dung', ['银行 旁边 有 一 个 超市。', 'yínháng pángbiān yǒu yí gè chāoshì', 'Cạnh ngân hàng có một siêu thị.']],
  ['新', 'on', ['我 买 了 一 件 新 衣服。', 'wǒ mǎi le yí jiàn xīn yīfu', 'Tôi mua một cái áo mới.']],
  ['长', 'on', ['这 条 裤子 太 长 了。', 'zhè tiáo kùzi tài cháng le', 'Cái quần này dài quá.']],
  ['里面', 'on', ['办公室 里面 没有 人。', 'bàngōngshì lǐmiàn méiyǒu rén', 'Trong văn phòng không có ai.']],
  ['上面', 'on', ['书 在 桌子 上面。', 'shū zài zhuōzi shàngmiàn', 'Sách ở trên bàn.']],
]);
TT.addReview('hsk3-3', [
  ['最', 'van-dung', ['我 最 喜欢 吃 鱼。', 'wǒ zuì xǐhuan chī yú', 'Tôi thích ăn cá nhất.']],
  ['觉得', 'van-dung', ['你 觉得 怎么样？', 'nǐ juéde zěnmeyàng', 'Bạn thấy thế nào?']],
  ['舒服', 'on', ['这个 椅子 很 舒服。', 'zhège yǐzi hěn shūfu', 'Cái ghế này rất thoải mái.']],
]);
TT.addReview('hsk3-4', [
  ['起床', 'on', ['我 每天 六 点 起床。', 'wǒ měitiān liù diǎn qǐchuáng', 'Mỗi ngày tôi dậy lúc sáu giờ.']],
  ['知道', 'on', ['你 知道 他 住 在 哪儿 吗？', 'nǐ zhīdào tā zhù zài nǎr ma', 'Bạn có biết anh ấy sống ở đâu không?']],
  ['就', 'mo-rong', ['他 七 点 就 上班 了。', 'tā qī diǎn jiù shàngbān le', 'Bảy giờ anh ấy đã vào làm rồi.'], { vi: 'đã (sớm hơn mình nghĩ)' }],
  ['因为', 'van-dung', ['因为 下雨， 我 没有 去。', 'yīnwèi xiàyǔ wǒ méiyǒu qù', 'Vì trời mưa, tôi không đi.']],
  ['所以', 'van-dung', ['我 很 忙， 所以 没有 来。', 'wǒ hěn máng suǒyǐ méiyǒu lái', 'Tôi rất bận nên không đến.']],
  ['忘', 'on', ['我 忘 了 他 的 名字。', 'wǒ wàng le tā de míngzi', 'Tôi quên tên anh ấy rồi.']],
]);
TT.addReview('hsk3-5', [
  ['生病', 'on', ['孩子 生病 了。', 'háizi shēngbìng le', 'Con bị ốm rồi.']],
  ['身体', 'on', ['爸爸 的 身体 很 好。', 'bàba de shēntǐ hěn hǎo', 'Sức khỏe của bố rất tốt.']],
  ['可以', 'van-dung', ['我 可以 坐 这儿 吗？', 'wǒ kěyǐ zuò zhèr ma', 'Tôi ngồi đây được không?']],
  ['能', 'van-dung', ['你 明天 能 来 吗？', 'nǐ míngtiān néng lái ma', 'Ngày mai bạn đến được không?']],
  ['事情', 'van-dung', ['我 有 事情 跟 你 说。', 'wǒ yǒu shìqing gēn nǐ shuō', 'Tôi có chuyện muốn nói với bạn.']],
  ['药', 'on', ['你 吃 药 了 吗？', 'nǐ chī yào le ma', 'Bạn uống thuốc chưa?']],
  ['一点儿', 'van-dung', ['我 想 喝 一点儿 水。', 'wǒ xiǎng hē yìdiǎnr shuǐ', 'Tôi muốn uống một chút nước.']],
  ['帮', 'on', ['你 能 帮 我 吗？', 'nǐ néng bāng wǒ ma', 'Bạn giúp tôi được không?']],
]);
TT.addReview('hsk3-6', [
  ['对不起', 'van-dung', ['对不起， 我 迟到 了。', 'duìbuqǐ wǒ chídào le', 'Xin lỗi, tôi đến muộn.']],
  ['没关系', 'van-dung', ['没关系， 明天 再 去 吧。', 'méiguānxi míngtiān zài qù ba', 'Không sao, mai đi cũng được.']],
  ['错', 'van-dung', ['我 说 错 了 吗？', 'wǒ shuō cuò le ma', 'Tôi nói sai à?']],
  ['等', 'on', ['请 等 一下。', 'qǐng děng yíxià', 'Xin đợi một chút.']],
  ['不好意思', 'on', ['不好意思， 我 能 问 一下 吗？', 'bùhǎoyìsi wǒ néng wèn yíxià ma', 'Xin lỗi, cho tôi hỏi một chút được không?']],
]);
TT.addReview('hsk3-8', [
  ['生日', 'van-dung', ['今天 是 妈妈 的 生日。', 'jīntiān shì māma de shēngrì', 'Hôm nay là sinh nhật mẹ.']],
  ['时间', 'on', ['我 没有 时间。', 'wǒ méiyǒu shíjiān', 'Tôi không có thời gian.']],
  ['晚饭', 'van-dung', ['晚饭 你 想 吃 什么？', 'wǎnfàn nǐ xiǎng chī shénme', 'Bữa tối bạn muốn ăn gì?']],
]);
TT.addReview('hsk3-9', [
  ['快乐', 'van-dung', ['周末 快乐！', 'zhōumò kuàilè', 'Cuối tuần vui vẻ!']],
]);
TT.addReview('hsk3-10', [
  ['累', 'on', ['你 累 吗？', 'nǐ lèi ma', 'Bạn có mệt không?']],
  ['别', 'on', ['别 说 了！', 'bié shuō le', 'Đừng nói nữa!']],
  ['坏', 'on', ['我 的 自行车 坏 了。', 'wǒ de zìxíngchē huài le', 'Xe đạp của tôi hỏng rồi.']],
]);
TT.addReview('hsk3-11', [
  ['真', 'van-dung', ['今天 天气 真 好！', 'jīntiān tiānqì zhēn hǎo', 'Hôm nay thời tiết đẹp thật!']],
  ['写', 'on', ['请 写 你 的 名字。', 'qǐng xiě nǐ de míngzi', 'Xin viết tên của bạn.']],
  ['字', 'on', ['这个 字 怎么 写？', 'zhège zì zěnme xiě', 'Chữ này viết thế nào?']],
  ['哪里', 'van-dung', ['哪里， 哪里， 你 太 客气 了。', 'nǎlǐ nǎlǐ nǐ tài kèqi le', 'Đâu có, đâu có, bạn khách sáo quá.']],
  ['做饭', 'van-dung', ['我 丈夫 会 做饭。', 'wǒ zhàngfu huì zuòfàn', 'Chồng tôi biết nấu ăn.']],
  ['中文', 'van-dung', ['你 的 中文 真 棒！', 'nǐ de Zhōngwén zhēn bàng', 'Tiếng Trung của bạn giỏi thật!']],
  ['教', 'on', ['王 老师 教 我们 汉语。', 'Wáng lǎoshī jiāo wǒmen Hànyǔ', 'Cô Vương dạy chúng tôi tiếng Trung.']],
]);
TT.addReview('hsk3-12', [
  ['帮助', 'on', ['他 常常 帮助 同事。', 'tā chángcháng bāngzhù tóngshì', 'Anh ấy thường giúp đỡ đồng nghiệp.']],
  ['送', 'mo-rong', ['我 送 你 去 机场。', 'wǒ sòng nǐ qù jīchǎng', 'Tôi đưa bạn ra sân bay.'], { vi: 'tiễn, đưa (ai đến nơi nào)' }],
]);
TT.addReview('hsk3-13', [
  ['疼', 'on', ['我 头 疼。', 'wǒ tóu téng', 'Tôi đau đầu.']],
]);
TT.addReview('hsk3-14', [
  ['长', 'mo-rong', ['她 长 得 很 像 妈妈。', 'tā zhǎng de hěn xiàng māma', 'Cô ấy trông rất giống mẹ.'], { py: 'zhǎng', vi: 'trông (长得…); lớn lên, mọc' }],
  ['奶奶', 'on', ['奶奶 做 的 菜 最 好吃。', 'nǎinai zuò de cài zuì hǎochī', 'Món bà nội nấu ngon nhất.']],
  ['爷爷', 'on', ['爷爷 喜欢 喝 茶。', 'yéye xǐhuan hē chá', 'Ông nội thích uống trà.']],
]);
TT.addReview('hsk3-15', [
  ['楼', 'on', ['这个 楼 很 高。', 'zhège lóu hěn gāo', 'Tòa nhà này rất cao.']],
  ['洗手间', 'on', ['请 问， 洗手间 在 哪儿？', 'qǐng wèn xǐshǒujiān zài nǎr', 'Xin hỏi, nhà vệ sinh ở đâu?']],
]);
TT.addReview('hsk3-16', [
  ['面包', 'van-dung', ['早上 我 吃 面包 和 鸡蛋。', 'zǎoshang wǒ chī miànbāo hé jīdàn', 'Buổi sáng tôi ăn bánh mì và trứng.']],
]);
TT.addReview('hsk3-17', [
  ['包', 'on', ['你 的 包 里 有 什么？', 'nǐ de bāo li yǒu shénme', 'Trong túi bạn có gì?']],
  ['花', 'on', ['你 花 了 多少 钱？', 'nǐ huā le duōshao qián', 'Bạn tiêu hết bao nhiêu tiền?']],
]);
TT.addReview('hsk3-18', [
  ['铅笔', 'on', ['请 用 铅笔 写。', 'qǐng yòng qiānbǐ xiě', 'Xin viết bằng bút chì.']],
  ['班', 'on', ['我们 班 有 二十 个 学生。', 'wǒmen bān yǒu èrshí gè xuésheng', 'Lớp chúng tôi có hai mươi học sinh.']],
]);
TT.addReview('hsk3-20', [
  ['鸟', 'on', ['树 上 有 很 多 鸟。', 'shù shang yǒu hěn duō niǎo', 'Trên cây có nhiều chim.']],
]);
TT.addReview('hsk3-21', [
  ['站', 'on', ['地铁 站 在 前面。', 'dìtiě zhàn zài qiánmiàn', 'Ga tàu điện ngầm ở phía trước.']],
]);
TT.addReview('hsk3-22', [
  ['个子', 'on', ['他 个子 很 高， 一 米 八。', 'tā gèzi hěn gāo yì mǐ bā', 'Anh ấy dáng người cao, một mét tám.']],
]);
TT.addReview('hsk3-23', [
  ['经常', 'on', ['我 经常 在 图书馆 学习。', 'wǒ jīngcháng zài túshūguǎn xuéxí', 'Tôi thường xuyên học ở thư viện.']],
  ['上网', 'on', ['我 每天 上网 看 新闻。', 'wǒ měitiān shàngwǎng kàn xīnwén', 'Ngày nào tôi cũng lên mạng đọc tin.']],
]);
TT.addReview('hsk3-24', [
  ['还', 'mo-rong', ['我 去 图书馆 还 书。', 'wǒ qù túshūguǎn huán shū', 'Tôi đến thư viện trả sách.'], { py: 'huán', vi: 'trả lại (đồ đã mượn)' }],
  ['一会儿', 'on', ['请 等 一会儿。', 'qǐng děng yíhuìr', 'Xin đợi một lát.']],
  ['自己', 'on', ['我 自己 做饭。', 'wǒ zìjǐ zuòfàn', 'Tôi tự nấu ăn.']],
]);
TT.addReview('hsk3-25', [
  ['过', 'mo-rong', ['今年 我 在 北京 过 新年。', 'jīnnián wǒ zài Běijīng guò xīnnián', 'Năm nay tôi đón năm mới ở Bắc Kinh.'], { py: 'guò', vi: 'đón, trải qua (ngày lễ, sinh nhật); đi qua' }],
  ['啊', 'on', ['是 啊！', 'shì a', 'Đúng vậy!']],
  ['画', 'on', ['她 画 得 很 漂亮。', 'tā huà de hěn piàoliang', 'Cô ấy vẽ rất đẹp.']],
]);
TT.addReview('hsk3-26', [
  ['为什么', 'on', ['你 为什么 学习 汉语？', 'nǐ wèishénme xuéxí Hànyǔ', 'Tại sao bạn học tiếng Trung?']],
  ['地', 'on', ['她 高兴 地 笑 了。', 'tā gāoxìng de xiào le', 'Cô ấy cười vui vẻ.']],
  ['起来', 'on', ['听 了 故事， 她 笑 起来 了。', 'tīng le gùshi tā xiào qǐlái le', 'Nghe chuyện xong, cô ấy bật cười.']],
]);
TT.addReview('hsk3-27', [
  ['虽然', 'van-dung', ['虽然 很 累， 但是 很 高兴。', 'suīrán hěn lèi dànshì hěn gāoxìng', 'Tuy rất mệt nhưng rất vui.']],
]);
TT.addReview('hsk3-28', [
  ['记得', 'on', ['你 还 记得 我 吗？', 'nǐ hái jìde wǒ ma', 'Bạn còn nhớ tôi không?']],
]);
TT.addReview('hsk3-30', [
  ['帮忙', 'on', ['谢谢 你 来 帮忙。', 'xièxie nǐ lái bāngmáng', 'Cảm ơn bạn đến giúp.']],
  ['拿', 'on', ['请 帮 我 拿 一下 包。', 'qǐng bāng wǒ ná yíxià bāo', 'Cầm giúp tôi cái túi một chút.']],
]);
TT.addReview('hsk3-34', [
  ['地', 'mo-rong', ['地 上 有 很 多 水。', 'dì shang yǒu hěn duō shuǐ', 'Trên sàn có nhiều nước.'], { py: 'dì', vi: 'đất, mặt đất, sàn nhà' }],
]);
TT.addReview('hsk3-35', [
  ['把', 'mo-rong', ['请 给 我 一 把 勺子。', 'qǐng gěi wǒ yì bǎ sháozi', 'Cho tôi xin một cái thìa.'], { vi: 'cái, chiếc (đếm đồ có chỗ để cầm)' }],
  ['头', 'mo-rong', ['他 家 有 两 头 牛。', 'tā jiā yǒu liǎng tóu niú', 'Nhà anh ấy có hai con bò.'], { vi: 'con (đếm bò)' }],
  ['班', 'mo-rong', ['下 一 班 车 几 点 开？', 'xià yì bān chē jǐ diǎn kāi', 'Chuyến xe sau mấy giờ chạy?'], { vi: 'chuyến (xe, máy bay)' }],
  ['回', 'mo-rong', ['我 来 过 这儿 三 回。', 'wǒ lái guo zhèr sān huí', 'Tôi đến đây ba lần rồi.'], { vi: 'lần (đếm số lần làm)' }],
  ['口', 'mo-rong', ['你 吃 一 口， 很 甜。', 'nǐ chī yì kǒu hěn tián', 'Bạn ăn một miếng đi, ngọt lắm.'], { vi: 'miếng, ngụm' }],
]);
TT.addReview('hsk3-37', [
  ['得', 'mo-rong', ['我 得 了 第二。', 'wǒ dé le dì’èr', 'Tôi được giải nhì.'], { py: 'dé', vi: 'được, đạt được (điểm, giải)' }],
]);
TT.addReview('hsk3-40', [
  ['得', 'mo-rong', ['你 得 小心 一点儿。', 'nǐ děi xiǎoxīn yìdiǎnr', 'Bạn phải cẩn thận một chút.'], { py: 'děi', vi: 'phải, cần phải' }],
  ['站', 'mo-rong', ['请 站 在 这儿 等。', 'qǐng zhàn zài zhèr děng', 'Xin đứng đây đợi.'], { vi: 'đứng' }],
]);
TT.addReview('hsk3-48', [
  ['会', 'mo-rong', ['下午 有 一 个 会。', 'xiàwǔ yǒu yí gè huì', 'Buổi chiều có một cuộc họp.'], { vi: 'cuộc họp' }],
]);
