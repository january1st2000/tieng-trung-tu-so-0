/* Toàn bộ nội dung bài học. Muốn sửa hoặc thêm bài, chỉ cần sửa file này.
 *
 * Quy ước: trong câu, các từ cách nhau bằng dấu cách, và số từ phải bằng số cụm pinyin:
 *   '你 叫 什么 名字？'  ↔  'nǐ jiào shénme míngzi'
 * 不 và 一 được ghi theo cách đọc thật (bú shì, yí gè). Hai thanh 3 đi liền vẫn ghi thanh 3 (nǐ hǎo).
 */
{
  const TT = (globalThis.TT = globalThis.TT || {});

  // chữ, pinyin, âm Hán Việt ('' nếu không thông dụng), nghĩa, câu ví dụ, pinyin câu, nghĩa câu
  const w = (zh, py, hv, vi, ...ex) => ({ zh, py, hv, vi, ex });

  TT.LESSONS = [
    {
      id: 'bai-1', title: 'Chào hỏi', sign: '你好',
      goal: 'Chào, hỏi thăm sức khỏe, cảm ơn và tạm biệt.',
      tip: 'Pinyin ghi nǐ hǎo, nhưng khi nói bạn sẽ nghe thành “ní hǎo”: hai thanh 3 đi liền thì chữ trước đọc thành thanh 2. 很好 cũng vậy, ghi hěn hǎo, đọc “hén hǎo”. Pinyin vẫn ghi dấu gốc. Câu 我也很好 có tới bốn thanh 3, bạn chia làm hai cụm mà đọc: “wó yě | hén hǎo”.',
      words: [
        w('你', 'nǐ', 'nhĩ', 'bạn, anh, chị, em', '你 好！', 'nǐ hǎo', 'Chào bạn!'),
        w('好', 'hǎo', 'hảo', 'tốt, khỏe', '我 很 好。', 'wǒ hěn hǎo', 'Tôi rất khỏe.'),
        w('您', 'nín', '', 'ông, bà, ngài (lịch sự)', '您 好！', 'nín hǎo', 'Chào ông, chào bà!'),
        w('我', 'wǒ', 'ngã', 'tôi', '我 也 很 好。', 'wǒ yě hěn hǎo', 'Tôi cũng rất khỏe.'),
        w('很', 'hěn', '', 'rất', '你 很 好。', 'nǐ hěn hǎo', 'Bạn rất tốt.'),
        w('吗', 'ma', '', '… không? (từ để hỏi)', '你 好 吗？', 'nǐ hǎo ma', 'Bạn có khỏe không?'),
        w('也', 'yě', 'dã', 'cũng', '我 也 谢谢 你。', 'wǒ yě xièxie nǐ', 'Tôi cũng cảm ơn bạn.'),
        w('谢谢', 'xièxie', 'tạ tạ', 'cảm ơn', '谢谢 您！', 'xièxie nín', 'Cảm ơn ông, cảm ơn bà!'),
        w('不客气', 'búkèqi', 'bất khách khí', 'không có gì, đừng khách sáo', '不客气！', 'búkèqi', 'Không có gì!'),
        w('对不起', 'duìbuqǐ', '', 'xin lỗi', '对不起！', 'duìbuqǐ', 'Xin lỗi!'),
        w('没关系', 'méiguānxi', '', 'không sao', '没关系！', 'méiguānxi', 'Không sao!'),
        w('再见', 'zàijiàn', 'tái kiến', 'tạm biệt', '再见！', 'zàijiàn', 'Tạm biệt!'),
        w('呢', 'ne', '', 'còn … thì sao? (hỏi ngược lại)', '我 很 好， 你 呢？', 'wǒ hěn hǎo nǐ ne', 'Tôi rất khỏe, còn bạn?'),
      ],
      dialog: {
        scene: 'Hai người quen gặp nhau trên phố.',
        lines: [
          ['A', '你 好！', 'nǐ hǎo', 'Chào bạn!'],
          ['B', '你 好！ 你 好 吗？', 'nǐ hǎo nǐ hǎo ma', 'Chào bạn! Bạn có khỏe không?'],
          ['A', '我 很 好， 谢谢。 你 呢？', 'wǒ hěn hǎo xièxie nǐ ne', 'Tôi rất khỏe, cảm ơn. Còn bạn?'],
          ['B', '我 也 很 好。', 'wǒ yě hěn hǎo', 'Tôi cũng rất khỏe.'],
          ['A', '再见！', 'zàijiàn', 'Tạm biệt!'],
          ['B', '再见！', 'zàijiàn', 'Tạm biệt!'],
        ],
      },
      grammar: [{
        title: 'Đặt câu hỏi với 吗',
        pattern: 'Câu kể + 吗？',
        body: 'Thêm 吗 vào cuối câu kể là thành câu hỏi “có … không?”. Các từ còn lại giữ nguyên vị trí. Khi hỏi, thường bỏ 很.',
        ex: [
          ['李华 很 好。', 'LǐHuá hěn hǎo', 'Lý Hoa rất khỏe.'],
          ['李华 好 吗？', 'LǐHuá hǎo ma', 'Lý Hoa có khỏe không?'],
        ],
        note: '你好 là lời chào, không có nghĩa “bạn khỏe”. Muốn hỏi sức khỏe thì thêm 吗: 你好吗？',
      }],
    },
    {
      id: 'bai-2', title: 'Tên và giới thiệu', sign: '名字',
      goal: 'Hỏi tên, nói tên mình và giới thiệu người khác.',
      words: [
        w('叫', 'jiào', 'khiếu', 'tên là, gọi là', '我 叫 李华。', 'wǒ jiào LǐHuá', 'Tôi tên là Lý Hoa.'),
        w('什么', 'shénme', '', 'gì, cái gì', '你 叫 什么？', 'nǐ jiào shénme', 'Bạn tên là gì?'),
        w('名字', 'míngzi', 'danh tự', 'tên', '你 叫 什么 名字？', 'nǐ jiào shénme míngzi', 'Bạn tên là gì?'),
        w('是', 'shì', 'thị', 'là', '我 是 学生。', 'wǒ shì xuésheng', 'Tôi là học sinh.'),
        w('他', 'tā', 'tha', 'anh ấy, ông ấy', '他 是 老师。', 'tā shì lǎoshī', 'Anh ấy là giáo viên.'),
        w('她', 'tā', '', 'cô ấy, bà ấy', '她 叫 什么 名字？', 'tā jiào shénme míngzi', 'Cô ấy tên là gì?'),
        w('老师', 'lǎoshī', 'lão sư', 'giáo viên, thầy cô', '老师， 您 好！', 'lǎoshī nín hǎo', 'Em chào thầy, em chào cô ạ!'),
        w('先生', 'xiānsheng', 'tiên sinh', 'ông, anh (gọi lịch sự)', '您 是 李 先生 吗？', 'nín shì Lǐ xiānsheng ma', 'Anh là anh Lý phải không ạ?'),
        w('小姐', 'xiǎojiě', 'tiểu thư', 'cô (đứng sau họ: 李小姐; tránh gọi trống 小姐 với người lạ)', '她 是 李 小姐。', 'tā shì Lǐ xiǎojiě', 'Cô ấy là cô Lý.'),
        w('学生', 'xuésheng', 'học sinh', 'học sinh, sinh viên', '她 也 是 学生。', 'tā yě shì xuésheng', 'Cô ấy cũng là học sinh.'),
        w('认识', 'rènshi', 'nhận thức', 'quen, biết (ai đó)', '我 认识 他。', 'wǒ rènshi tā', 'Tôi quen anh ấy.'),
        w('高兴', 'gāoxìng', 'cao hứng', 'vui', '我 很 高兴。', 'wǒ hěn gāoxìng', 'Tôi rất vui.'),
      ],
      dialog: {
        scene: 'Ngày đầu tiên ở trường. Minh làm quen với Lý Hoa.',
        lines: [
          ['A', '你 好！ 你 叫 什么 名字？', 'nǐ hǎo nǐ jiào shénme míngzi', 'Chào bạn! Bạn tên là gì?'],
          ['B', '我 叫 阮明。 你 呢？', 'wǒ jiào RuǎnMíng nǐ ne', 'Tôi tên là Nguyễn Minh. Còn bạn?'],
          ['A', '我 叫 李华。 认识 你 很 高兴。', 'wǒ jiào LǐHuá rènshi nǐ hěn gāoxìng', 'Tôi tên là Lý Hoa. Rất vui được quen bạn.'],
          ['B', '认识 你 我 也 很 高兴。', 'rènshi nǐ wǒ yě hěn gāoxìng', 'Tôi cũng rất vui được quen bạn.'],
          ['A', '她 是 老师 吗？', 'tā shì lǎoshī ma', 'Cô ấy là giáo viên à?'],
          ['B', '是， 她 是 老师。', 'shì tā shì lǎoshī', 'Vâng, cô ấy là giáo viên.'],
        ],
      },
      grammar: [{
        title: 'Nói tên với 叫, nói “là” với 是',
        pattern: 'A + 叫 + tên   /   A + 是 + B',
        body: 'Trật tự giống tiếng Việt: “tôi tên là…”, “tôi là…”. Riêng 什么 (gì) đứng trước danh từ, ngược với tiếng Việt: “tên gì” nói là 什么名字.',
        ex: [
          ['我 叫 阮明。', 'wǒ jiào RuǎnMíng', 'Tôi tên là Nguyễn Minh.'],
          ['我 是 学生。', 'wǒ shì xuésheng', 'Tôi là học sinh.'],
        ],
        note: '他 và 她 đọc giống hệt nhau, chỉ khác chữ viết: 他 là nam, 她 là nữ.',
      }],
    },
    {
      id: 'bai-3', title: 'Quốc tịch và nghề nghiệp', sign: '工作',
      goal: 'Nói mình là người nước nào, làm nghề gì, và nói “không”.',
      words: [
        w('越南', 'Yuènán', 'Việt Nam', 'Việt Nam', '我 是 越南 人。', 'wǒ shì Yuènán rén', 'Tôi là người Việt Nam.'),
        w('中国', 'Zhōngguó', 'Trung Quốc', 'Trung Quốc', '她 是 中国 人。', 'tā shì Zhōngguó rén', 'Cô ấy là người Trung Quốc.'),
        w('人', 'rén', 'nhân', 'người', '那个 人 是 老师。', 'nàge rén shì lǎoshī', 'Người kia là giáo viên.'),
        w('都', 'dōu', 'đô', 'đều', '他们 都 是 越南 人。', 'tāmen dōu shì Yuènán rén', 'Họ đều là người Việt Nam.'),
        w('哪', 'nǎ', '', 'nào', '你 是 哪 国 人？', 'nǐ shì nǎ guó rén', 'Bạn là người nước nào?'),
        w('不', 'bù', 'bất', 'không', '我 不 是 老师。', 'wǒ bú shì lǎoshī', 'Tôi không phải là giáo viên.'),
        w('医生', 'yīshēng', 'y sinh', 'bác sĩ', '他 是 医生。', 'tā shì yīshēng', 'Anh ấy là bác sĩ.'),
        w('做', 'zuò', '', 'làm', '你 做 什么？', 'nǐ zuò shénme', 'Bạn làm gì?'),
        w('工作', 'gōngzuò', 'công tác', 'công việc, làm việc', '你 做 什么 工作？', 'nǐ zuò shénme gōngzuò', 'Bạn làm nghề gì?'),
        w('说', 'shuō', 'thuyết', 'nói', '老师 说 汉语。', 'lǎoshī shuō Hànyǔ', 'Thầy cô nói tiếng Trung.'),
        w('汉语', 'Hànyǔ', 'Hán ngữ', 'tiếng Trung', '我 会 说 汉语。', 'wǒ huì shuō Hànyǔ', 'Tôi biết nói tiếng Trung.'),
        w('会', 'huì', 'hội', 'biết (làm gì đó nhờ học); sẽ', '他 会 说 汉语 吗？', 'tā huì shuō Hànyǔ ma', 'Anh ấy biết nói tiếng Trung không?'),
        w('一点儿', 'yìdiǎnr', '', 'một chút, một ít', '我 会 说 一点儿 汉语。', 'wǒ huì shuō yìdiǎnr Hànyǔ', 'Tôi biết nói một chút tiếng Trung.'),
      ],
      dialog: {
        scene: 'Hai người ngồi cạnh nhau trên chuyến bay.',
        lines: [
          ['A', '你 是 哪 国 人？', 'nǐ shì nǎ guó rén', 'Bạn là người nước nào?'],
          ['B', '我 是 越南 人。 你 呢？', 'wǒ shì Yuènán rén nǐ ne', 'Tôi là người Việt Nam. Còn bạn?'],
          ['A', '我 是 中国 人。 你 做 什么 工作？', 'wǒ shì Zhōngguó rén nǐ zuò shénme gōngzuò', 'Tôi là người Trung Quốc. Bạn làm nghề gì?'],
          ['B', '我 是 医生。 你 也 是 医生 吗？', 'wǒ shì yīshēng nǐ yě shì yīshēng ma', 'Tôi là bác sĩ. Bạn cũng là bác sĩ à?'],
          ['A', '我 不 是 医生， 我 是 老师。', 'wǒ bú shì yīshēng wǒ shì lǎoshī', 'Tôi không phải bác sĩ, tôi là giáo viên.'],
        ],
      },
      grammar: [{
        title: 'Nói “không” với 不',
        pattern: '不 + động từ hoặc tính từ',
        body: 'Đặt 不 ngay trước từ cần phủ định, giống chữ “không” trong tiếng Việt.',
        ex: [
          ['他 不 说 汉语。', 'tā bù shuō Hànyǔ', 'Anh ấy không nói tiếng Trung.'],
          ['我 不 是 学生。', 'wǒ bú shì xuésheng', 'Tôi không phải là học sinh.'],
        ],
        note: '不 vốn là bù. Đứng trước một chữ thanh 4 thì đọc thành bú: bú shì, búkèqi.',
      }],
    },
    {
      id: 'bai-4', title: 'Số đếm và tuổi', sign: '一二三',
      goal: 'Đếm từ 1 đến 99, hỏi tuổi và nói tuổi.',
      words: [
        w('一', 'yī', 'nhất', 'một', '一 个 人', 'yí gè rén', 'một người'),
        w('二', 'èr', 'nhị', 'hai', '二 月', 'èr yuè', 'tháng Hai'),
        w('三', 'sān', 'tam', 'ba', '三 个 学生', 'sān gè xuésheng', 'ba học sinh'),
        w('四', 'sì', 'tứ', 'bốn', '四 个 人', 'sì gè rén', 'bốn người'),
        w('五', 'wǔ', 'ngũ', 'năm', '五 个 老师', 'wǔ gè lǎoshī', 'năm giáo viên'),
        w('六', 'liù', 'lục', 'sáu', '六 岁', 'liù suì', 'sáu tuổi'),
        w('七', 'qī', 'thất', 'bảy', '七 个 人', 'qī gè rén', 'bảy người'),
        w('八', 'bā', 'bát', 'tám', '八 岁', 'bā suì', 'tám tuổi'),
        w('九', 'jiǔ', 'cửu', 'chín', '九 个 学生', 'jiǔ gè xuésheng', 'chín học sinh'),
        w('十', 'shí', 'thập', 'mười', '十 个 人', 'shí gè rén', 'mười người'),
        w('几', 'jǐ', 'kỷ', 'mấy', '她 几 岁？', 'tā jǐ suì', 'Cô bé mấy tuổi?'),
        w('岁', 'suì', 'tuế', 'tuổi', '我 二十 岁。', 'wǒ èrshí suì', 'Tôi hai mươi tuổi.'),
        w('多大', 'duōdà', 'đa đại', 'bao nhiêu tuổi', '你 多大？', 'nǐ duōdà', 'Bạn bao nhiêu tuổi?'),
      ],
      dialog: {
        scene: 'Hai người bạn xem ảnh gia đình.',
        lines: [
          ['A', '你 多大？', 'nǐ duōdà', 'Bạn bao nhiêu tuổi?'],
          ['B', '我 二十 岁。 你 呢？', 'wǒ èrshí suì nǐ ne', 'Tôi hai mươi tuổi. Còn bạn?'],
          ['A', '我 二十一 岁。 她 几 岁？', 'wǒ èrshíyī suì tā jǐ suì', 'Tôi hai mươi mốt tuổi. Cô bé này mấy tuổi?'],
          ['B', '她 八 岁。', 'tā bā suì', 'Cô bé tám tuổi.'],
          ['A', '她 是 学生 吗？', 'tā shì xuésheng ma', 'Cô bé là học sinh à?'],
          ['B', '是， 她 是 学生。', 'shì tā shì xuésheng', 'Ừ, cô bé là học sinh.'],
        ],
      },
      grammar: [
        {
          title: 'Ghép số từ 11 đến 99',
          pattern: '(số hàng chục) + 十 + (số lẻ)',
          body: 'Ghép y như tiếng Việt: 11 là “mười một”, 20 là “hai mươi”, 21 là “hai mươi mốt”.',
          ex: [
            ['十一', 'shíyī', '11'],
            ['二十', 'èrshí', '20'],
            ['九十九', 'jiǔshíjiǔ', '99'],
          ],
          note: '一 đứng một mình đọc yī. Trước thanh 4 đọc yí: 一个 (yí gè). Trước các thanh 1, 2, 3 đọc yì: 一口人 (yì kǒu rén). Nhưng 一 nằm trong một số lớn như 十一, 二十一 thì vẫn đọc yī: 二十一岁 (èrshíyī suì).',
        },
        {
          title: 'Hỏi tuổi: 几岁 hay 多大',
          pattern: 'A + 几岁？   /   A + 多大？',
          body: 'Hỏi trẻ em khoảng dưới 10 tuổi thì dùng 几岁. Hỏi thanh niên và người lớn thì dùng 多大. Câu trả lời không cần 是.',
          ex: [
            ['他 几 岁？', 'tā jǐ suì', 'Cậu bé mấy tuổi?'],
            ['您 多大？', 'nín duōdà', 'Anh, chị bao nhiêu tuổi?'],
          ],
          note: 'Hỏi người già thì nên nói lịch sự hơn: 您多大年纪？ (nín duōdà niánjì, 年纪 là tuổi tác).',
        },
      ],
    },
    {
      id: 'bai-5', title: 'Gia đình', sign: '家',
      goal: 'Kể nhà có mấy người và giới thiệu từng người.',
      words: [
        w('家', 'jiā', 'gia', 'nhà, gia đình', '我 家', 'wǒ jiā', 'nhà tôi'),
        w('爸爸', 'bàba', '', 'bố', '我 爸爸 是 医生。', 'wǒ bàba shì yīshēng', 'Bố tôi là bác sĩ.'),
        w('妈妈', 'māma', '', 'mẹ', '我 妈妈 是 老师。', 'wǒ māma shì lǎoshī', 'Mẹ tôi là giáo viên.'),
        w('哥哥', 'gēge', 'ca ca', 'anh trai', '他 是 我 哥哥。', 'tā shì wǒ gēge', 'Anh ấy là anh trai tôi.'),
        w('姐姐', 'jiějie', '', 'chị gái', '我 姐姐 很 高兴。', 'wǒ jiějie hěn gāoxìng', 'Chị gái tôi rất vui.'),
        w('弟弟', 'dìdi', 'đệ đệ', 'em trai', '我 弟弟 八 岁。', 'wǒ dìdi bā suì', 'Em trai tôi tám tuổi.'),
        w('妹妹', 'mèimei', 'muội muội', 'em gái', '你 妹妹 几 岁？', 'nǐ mèimei jǐ suì', 'Em gái bạn mấy tuổi?'),
        w('儿子', 'érzi', '', 'con trai', '他 有 两 个 儿子。', 'tā yǒu liǎng gè érzi', 'Ông ấy có hai con trai.'),
        w('女儿', 'nǚ’ér', 'nữ nhi', 'con gái', '老师 的 女儿 三 岁。', 'lǎoshī de nǚ’ér sān suì', 'Con gái của cô giáo ba tuổi.'),
        w('有', 'yǒu', 'hữu', 'có', '我 有 一 个 姐姐。', 'wǒ yǒu yí gè jiějie', 'Tôi có một chị gái.'),
        w('没有', 'méiyǒu', '', 'không có', '我 没有 弟弟。', 'wǒ méiyǒu dìdi', 'Tôi không có em trai.'),
        w('的', 'de', '', 'của', '他 是 我 的 老师。', 'tā shì wǒ de lǎoshī', 'Thầy ấy là giáo viên của tôi.'),
        w('个', 'gè', '', 'cái, người (từ dùng để đếm)', '两 个 妹妹', 'liǎng gè mèimei', 'hai em gái'),
        w('口', 'kǒu', 'khẩu', 'miệng; người (đếm người trong nhà)', '我 家 有 五 口 人。', 'wǒ jiā yǒu wǔ kǒu rén', 'Nhà tôi có năm người.'),
        w('两', 'liǎng', 'lưỡng', 'hai (khi đếm người, đồ vật)', '我 有 两 个 哥哥。', 'wǒ yǒu liǎng gè gēge', 'Tôi có hai anh trai.'),
      ],
      dialog: {
        scene: 'Hai người bạn kể về gia đình mình.',
        lines: [
          ['A', '你 家 有 几 口 人？', 'nǐ jiā yǒu jǐ kǒu rén', 'Nhà bạn có mấy người?'],
          ['B', '四 口 人。', 'sì kǒu rén', 'Bốn người.'],
          ['A', '你 有 哥哥 吗？', 'nǐ yǒu gēge ma', 'Bạn có anh trai không?'],
          ['B', '没有， 我 有 一 个 姐姐。 你 呢？', 'méiyǒu wǒ yǒu yí gè jiějie nǐ ne', 'Không có, tôi có một chị gái. Còn bạn?'],
          ['A', '我 有 一 个 弟弟。', 'wǒ yǒu yí gè dìdi', 'Tôi có một em trai.'],
          ['B', '你 弟弟 几 岁？', 'nǐ dìdi jǐ suì', 'Em trai bạn mấy tuổi?'],
          ['A', '他 九 岁。', 'tā jiǔ suì', 'Em ấy chín tuổi.'],
        ],
      },
      grammar: [
        {
          title: 'Có và không có: 有 / 没有',
          pattern: 'A + 有 + B   /   A + 没有 + B',
          body: 'Riêng 有 phủ định bằng 没, không dùng 不.',
          ex: [
            ['我 有 妹妹。', 'wǒ yǒu mèimei', 'Tôi có em gái.'],
            ['我 没有 妹妹。', 'wǒ méiyǒu mèimei', 'Tôi không có em gái.'],
          ],
          note: 'Trước từ dùng để đếm như 个, 口, “hai” là 两 (liǎng), không phải 二: 两个人. Còn trong số đếm và số lớn vẫn là 二: 十二, 二十. Khi nói nhanh, 个 thường đọc nhẹ thành “ge”.',
        },
        {
          title: 'Của ai: 的',
          pattern: 'Người có + 的 + thứ được có',
          body: 'Thứ tự ngược với tiếng Việt: “giáo viên của tôi” nói là “tôi 的 giáo viên”. Sau 我, 你, 他…, nếu là người thân thì thường bỏ 的: 我妈妈.',
          ex: [
            ['我 的 名字', 'wǒ de míngzi', 'tên của tôi'],
            ['我 妈妈', 'wǒ māma', 'mẹ tôi'],
          ],
          note: 'Bài đọc có chữ 和 (hé), nghĩa là “và”, nối hai danh từ: 妈妈和我 là mẹ và tôi.',
        },
      ],
    },
    {
      id: 'bai-6', title: 'Ngày và giờ', sign: '今天',
      goal: 'Hỏi và nói ngày, thứ, giờ.',
      words: [
        w('今天', 'jīntiān', 'kim thiên', 'hôm nay', '今天 几 号？', 'jīntiān jǐ hào', 'Hôm nay ngày mấy?'),
        w('明天', 'míngtiān', 'minh thiên', 'ngày mai', '明天 见！', 'míngtiān jiàn', 'Mai gặp nhé!'),
        w('昨天', 'zuótiān', 'tạc thiên', 'hôm qua', '昨天 是 六 号。', 'zuótiān shì liù hào', 'Hôm qua là mùng sáu.'),
        w('现在', 'xiànzài', 'hiện tại', 'bây giờ', '现在 几 点？', 'xiànzài jǐ diǎn', 'Bây giờ là mấy giờ?'),
        w('来', 'lái', 'lai', 'đến; cho (khi gọi món)', '李华 今天 来 吗？', 'LǐHuá jīntiān lái ma', 'Hôm nay Lý Hoa có đến không?'),
        w('点', 'diǎn', 'điểm', 'giờ (trên đồng hồ)', '现在 八 点。', 'xiànzài bā diǎn', 'Bây giờ là tám giờ.'),
        w('分', 'fēn', 'phân', 'phút', '八 点 十 分', 'bā diǎn shí fēn', 'tám giờ mười phút'),
        w('月', 'yuè', 'nguyệt', 'tháng', '五 月', 'wǔ yuè', 'tháng Năm'),
        w('年', 'nián', 'niên', 'năm (mười hai tháng)', '一 年 有 十二 个 月。', 'yì nián yǒu shí’èr gè yuè', 'Một năm có mười hai tháng.'),
        w('号', 'hào', 'hiệu', 'ngày (trong tháng)', '五 月 七 号', 'wǔ yuè qī hào', 'ngày 7 tháng 5'),
        w('星期', 'xīngqī', 'tinh kỳ', 'tuần, thứ', '今天 星期 几？', 'jīntiān xīngqī jǐ', 'Hôm nay thứ mấy?'),
        w('上午', 'shàngwǔ', 'thượng ngọ', 'buổi sáng', '上午 九 点', 'shàngwǔ jiǔ diǎn', 'chín giờ sáng'),
        w('中午', 'zhōngwǔ', 'trung ngọ', 'buổi trưa', '明天 中午 十二 点 见！', 'míngtiān zhōngwǔ shí’èr diǎn jiàn', 'Mười hai giờ trưa mai gặp nhé!'),
        w('下午', 'xiàwǔ', 'hạ ngọ', 'buổi chiều', '下午 三 点', 'xiàwǔ sān diǎn', 'ba giờ chiều'),
        w('时候', 'shíhou', '', 'lúc, khi', '老师 什么 时候 来？', 'lǎoshī shénme shíhou lái', 'Khi nào thầy cô đến?'),
      ],
      dialog: {
        scene: 'Hai đồng nghiệp xem lịch làm việc.',
        lines: [
          ['A', '今天 几 月 几 号？', 'jīntiān jǐ yuè jǐ hào', 'Hôm nay ngày mấy tháng mấy?'],
          ['B', '今天 五 月 七 号， 星期三。', 'jīntiān wǔ yuè qī hào xīngqīsān', 'Hôm nay là mùng bảy tháng Năm, thứ Tư.'],
          ['A', '现在 几 点？', 'xiànzài jǐ diǎn', 'Bây giờ là mấy giờ?'],
          ['B', '现在 下午 三 点 十 分。', 'xiànzài xiàwǔ sān diǎn shí fēn', 'Bây giờ là ba giờ mười phút chiều.'],
          ['A', '你 明天 工作 吗？', 'nǐ míngtiān gōngzuò ma', 'Ngày mai bạn có làm việc không?'],
          ['B', '我 明天 上午 工作。', 'wǒ míngtiān shàngwǔ gōngzuò', 'Sáng mai tôi làm việc.'],
        ],
      },
      grammar: [{
        title: 'Thời gian đứng trước động từ',
        pattern: 'A + thời gian + động từ   /   Thời gian + A + động từ',
        body: 'Tiếng Việt nói “tôi làm việc ngày mai” được, tiếng Trung thì không: từ chỉ lúc nào (hôm nay, lúc ba giờ…) đứng trước động từ, có thể ở trước hoặc sau chủ ngữ. Khoảng thời gian kéo dài bao lâu (ba tiếng, hai ngày) thì khác, nó đứng sau động từ và sẽ học sau. Nói từ lớn đến nhỏ: tháng, ngày, buổi, giờ, phút.',
        ex: [
          ['我 明天 工作。', 'wǒ míngtiān gōngzuò', 'Ngày mai tôi làm việc.'],
          ['五 月 七 号 下午 三 点', 'wǔ yuè qī hào xiàwǔ sān diǎn', '3 giờ chiều ngày 7 tháng 5'],
        ],
        note: 'Thứ trong tuần lệch một số so với tiếng Việt: thứ Hai là 星期一, thứ Ba là 星期二 … thứ Bảy là 星期六. Chủ nhật là 星期天. Hai giờ là 两点, không phải 二点. Nhưng tháng Hai vẫn là 二月, mùng hai vẫn là 二号.',
      }],
    },
    {
      id: 'bai-7', title: 'Ăn uống', sign: '饭店',
      goal: 'Gọi món, nói mình muốn ăn gì, uống gì.',
      words: [
        w('吃', 'chī', '', 'ăn', '你 吃 什么？', 'nǐ chī shénme', 'Bạn ăn gì?'),
        w('喝', 'hē', '', 'uống', '你 喝 什么？', 'nǐ hē shénme', 'Bạn uống gì?'),
        w('请', 'qǐng', 'thỉnh', 'mời, xin', '请 喝 茶！', 'qǐng hē chá', 'Mời uống trà!'),
        w('米饭', 'mǐfàn', 'mễ phạn', 'cơm', '我 吃 米饭。', 'wǒ chī mǐfàn', 'Tôi ăn cơm.'),
        w('菜', 'cài', 'thái', 'món ăn, rau', '中国 菜 很 好吃。', 'Zhōngguó cài hěn hǎochī', 'Món Trung Quốc rất ngon.'),
        w('水', 'shuǐ', 'thủy', 'nước', '我 要 喝 水。', 'wǒ yào hē shuǐ', 'Tôi muốn uống nước.'),
        w('茶', 'chá', 'trà', 'trà', '爸爸 喝 茶。', 'bàba hē chá', 'Bố uống trà.'),
        w('杯子', 'bēizi', '', 'cái cốc', '我 要 两 个 杯子。', 'wǒ yào liǎng gè bēizi', 'Cho tôi hai cái cốc.'),
        w('水果', 'shuǐguǒ', 'thủy quả', 'hoa quả, trái cây', '我 想 吃 水果。', 'wǒ xiǎng chī shuǐguǒ', 'Tôi muốn ăn hoa quả.'),
        w('苹果', 'píngguǒ', 'bình quả', 'quả táo', '我 有 三 个 苹果。', 'wǒ yǒu sān gè píngguǒ', 'Tôi có ba quả táo.'),
        w('想', 'xiǎng', 'tưởng', 'muốn (mong muốn); nghĩ', '你 想 吃 什么？', 'nǐ xiǎng chī shénme', 'Bạn muốn ăn gì?'),
        w('要', 'yào', 'yếu', 'muốn lấy, cần; sẽ', '我 要 一 个 苹果。', 'wǒ yào yí gè píngguǒ', 'Cho tôi một quả táo.'),
        w('饭店', 'fàndiàn', 'phạn điếm', 'nhà hàng; khách sạn', '他 家 有 一 个 饭店。', 'tā jiā yǒu yí gè fàndiàn', 'Nhà anh ấy có một nhà hàng.'),
        w('好吃', 'hǎochī', '', 'ngon', '很 好吃！', 'hěn hǎochī', 'Ngon lắm!'),
        w('和', 'hé', 'hòa', 'và; với', '我 要 水 和 苹果。', 'wǒ yào shuǐ hé píngguǒ', 'Tôi lấy nước và táo.'),
      ],
      dialog: {
        scene: 'Hai người bạn vào quán ăn.',
        lines: [
          ['A', '你 想 吃 什么？', 'nǐ xiǎng chī shénme', 'Bạn muốn ăn gì?'],
          ['B', '我 想 吃 米饭 和 中国 菜。', 'wǒ xiǎng chī mǐfàn hé Zhōngguó cài', 'Tôi muốn ăn cơm và món Trung Quốc.'],
          ['A', '你 要 喝 茶 吗？', 'nǐ yào hē chá ma', 'Bạn có uống trà không?'],
          ['B', '我 不 想 喝 茶， 我 要 喝 水。', 'wǒ bù xiǎng hē chá wǒ yào hē shuǐ', 'Tôi không muốn uống trà, tôi uống nước.'],
          ['A', '这个 菜 好吃 吗？', 'zhège cài hǎochī ma', 'Món này có ngon không?'],
          ['B', '很 好吃！', 'hěn hǎochī', 'Ngon lắm!'],
        ],
      },
      grammar: [{
        title: 'Muốn: 想 và 要',
        pattern: 'A + 想 / 要 + động từ',
        body: '想 nhẹ nhàng, là điều mình mong. 要 dứt khoát hơn, đã quyết rồi, nên dùng khi gọi món hay mua đồ.',
        ex: [
          ['我 想 吃 苹果。', 'wǒ xiǎng chī píngguǒ', 'Tôi muốn ăn táo.'],
          ['我 要 喝 茶。', 'wǒ yào hē chá', 'Tôi uống trà.'],
        ],
        note: 'Nói “không muốn” thì dùng 不想. Còn 不要 thường nghĩa là “đừng” hoặc “không lấy”.',
      }],
    },
    {
      id: 'bai-8', title: 'Mua sắm', sign: '商店',
      goal: 'Hỏi giá, chọn đồ và chê đắt.',
      words: [
        w('买', 'mǎi', 'mãi', 'mua', '你 买 什么？', 'nǐ mǎi shénme', 'Bạn mua gì?'),
        w('东西', 'dōngxi', '', 'đồ, thứ', '我 想 买 东西。', 'wǒ xiǎng mǎi dōngxi', 'Tôi muốn mua đồ.'),
        w('多少', 'duōshao', 'đa thiểu', 'bao nhiêu', '多少 钱？', 'duōshao qián', 'Bao nhiêu tiền?'),
        w('钱', 'qián', 'tiền', 'tiền', '我 没有 钱。', 'wǒ méiyǒu qián', 'Tôi không có tiền.'),
        w('块', 'kuài', '', 'đồng, tệ (cách nói thường ngày)', '十 块 钱', 'shí kuài qián', 'mười tệ'),
        w('这', 'zhè', '', 'này, đây', '这 是 什么？', 'zhè shì shénme', 'Đây là cái gì?'),
        w('那', 'nà', '', 'kia, đó; vậy thì', '那 是 我 的 书。', 'nà shì wǒ de shū', 'Kia là sách của tôi.'),
        w('本', 'běn', 'bản', 'quyển (đếm sách vở)', '一 本 书', 'yì běn shū', 'một quyển sách'),
        w('书', 'shū', 'thư', 'sách', '我 想 买 书。', 'wǒ xiǎng mǎi shū', 'Tôi muốn mua sách.'),
        w('衣服', 'yīfu', 'y phục', 'quần áo', '妈妈 买 衣服。', 'māma mǎi yīfu', 'Mẹ mua quần áo.'),
        w('太', 'tài', 'thái', 'quá, lắm', '太 好 了！', 'tài hǎo le', 'Tốt quá!'),
        w('贵', 'guì', 'quý', 'đắt', '衣服 很 贵。', 'yīfu hěn guì', 'Quần áo rất đắt.'),
        w('件', 'jiàn', 'kiện', 'cái, chiếc (đếm quần áo)', '我 买 一 件 衣服。', 'wǒ mǎi yí jiàn yīfu', 'Tôi mua một cái áo.'),
        w('大', 'dà', 'đại', 'to, lớn', '这个 苹果 很 大。', 'zhège píngguǒ hěn dà', 'Quả táo này rất to.'),
        w('小', 'xiǎo', 'tiểu', 'nhỏ', '那 件 衣服 太 小 了。', 'nà jiàn yīfu tài xiǎo le', 'Cái áo kia nhỏ quá.'),
        w('了', 'le', '', 'rồi (đặt cuối câu, hoặc ngay sau động từ khi có số lượng: 买了一件); 太…了 là “… quá!”', '我 买 书 了。', 'wǒ mǎi shū le', 'Tôi mua sách rồi.'),
      ],
      dialog: {
        scene: 'Trong cửa hàng.',
        lines: [
          ['A', '您 想 买 什么？', 'nín xiǎng mǎi shénme', 'Anh, chị muốn mua gì?'],
          ['B', '我 想 买 这 本 书。 多少 钱？', 'wǒ xiǎng mǎi zhè běn shū duōshao qián', 'Tôi muốn mua quyển sách này. Bao nhiêu tiền?'],
          ['A', '三十 块。', 'sānshí kuài', 'Ba mươi tệ.'],
          ['B', '那 件 衣服 多少 钱？', 'nà jiàn yīfu duōshao qián', 'Cái áo kia bao nhiêu tiền?'],
          ['A', '九百 块。', 'jiǔbǎi kuài', 'Chín trăm tệ.'],
          ['B', '太 贵 了！ 我 买 书。', 'tài guì le wǒ mǎi shū', 'Đắt quá! Tôi mua sách thôi.'],
        ],
      },
      grammar: [{
        title: 'Lượng từ: từ dùng để đếm',
        pattern: 'Số / 这 / 那 + lượng từ + danh từ',
        body: 'Giống “quyển sách”, “cái áo”, “con mèo” trong tiếng Việt. Khác một điểm: tiếng Trung nói “này quyển sách”, 这 và 那 đứng đầu.',
        ex: [
          ['三 本 书', 'sān běn shū', 'ba quyển sách'],
          ['这 件 衣服', 'zhè jiàn yīfu', 'cái áo này'],
          ['那 个 人', 'nà gè rén', 'người kia'],
        ],
        note: 'Chưa nhớ lượng từ nào thì dùng tạm 个, người nghe vẫn hiểu.',
      }],
    },
    {
      id: 'bai-9', title: 'Địa điểm và đi lại', sign: '火车站',
      goal: 'Hỏi đường, nói mình đi đâu và đi bằng gì.',
      words: [
        w('在', 'zài', 'tại', 'ở', '我 在 家。', 'wǒ zài jiā', 'Tôi ở nhà.'),
        w('住', 'zhù', 'trú', 'sống, ở (nơi nào đó)', '我 爸爸 妈妈 住 在 越南。', 'wǒ bàba māma zhù zài Yuènán', 'Bố mẹ tôi sống ở Việt Nam.'),
        w('去', 'qù', 'khứ', 'đi, đi đến', '我 去 学校。', 'wǒ qù xuéxiào', 'Tôi đi đến trường.'),
        w('哪儿', 'nǎr', '', 'đâu, ở đâu', '你 在 哪儿？', 'nǐ zài nǎr', 'Bạn đang ở đâu?'),
        w('学校', 'xuéxiào', 'học hiệu', 'trường học', '学校 在 哪儿？', 'xuéxiào zài nǎr', 'Trường học ở đâu?'),
        w('学习', 'xuéxí', 'học tập', 'học', '我 在 学校 学习 汉语。', 'wǒ zài xuéxiào xuéxí Hànyǔ', 'Tôi học tiếng Trung ở trường.'),
        w('医院', 'yīyuàn', 'y viện', 'bệnh viện', '医生 在 医院。', 'yīshēng zài yīyuàn', 'Bác sĩ ở bệnh viện.'),
        w('商店', 'shāngdiàn', 'thương điếm', 'cửa hàng', '妈妈 去 商店。', 'māma qù shāngdiàn', 'Mẹ đi cửa hàng.'),
        w('火车站', 'huǒchēzhàn', 'hỏa xa trạm', 'ga tàu hỏa', '火车站 在 前面。', 'huǒchēzhàn zài qiánmiàn', 'Ga tàu ở phía trước.'),
        w('坐', 'zuò', 'tọa', 'ngồi; đi (bằng xe, tàu)', '我 坐 火车。', 'wǒ zuò huǒchē', 'Tôi đi tàu hỏa.'),
        w('出租车', 'chūzūchē', '', 'taxi', '他 坐 出租车。', 'tā zuò chūzūchē', 'Anh ấy đi taxi.'),
        w('飞机', 'fēijī', 'phi cơ', 'máy bay', '老师 坐 飞机 去 中国。', 'lǎoshī zuò fēijī qù Zhōngguó', 'Thầy cô đi Trung Quốc bằng máy bay.'),
        w('怎么', 'zěnme', '', 'thế nào, bằng cách nào; sao', '你 怎么 去？', 'nǐ zěnme qù', 'Bạn đi bằng gì?'),
        w('分钟', 'fēnzhōng', '', 'phút (khoảng thời gian)', '坐 出租车 要 十 分钟。', 'zuò chūzūchē yào shí fēnzhōng', 'Đi taxi mất mười phút.'),
        w('前面', 'qiánmiàn', 'tiền diện', 'phía trước', '他 在 前面。', 'tā zài qiánmiàn', 'Anh ấy ở phía trước.'),
      ],
      dialog: {
        scene: 'Hai người bạn gặp nhau trên đường.',
        lines: [
          ['A', '你 去 哪儿？', 'nǐ qù nǎr', 'Bạn đi đâu đấy?'],
          ['B', '我 去 火车站。', 'wǒ qù huǒchēzhàn', 'Tôi ra ga tàu.'],
          ['A', '你 怎么 去？', 'nǐ zěnme qù', 'Bạn đi bằng gì?'],
          ['B', '我 坐 出租车 去。 你 呢？', 'wǒ zuò chūzūchē qù nǐ ne', 'Tôi đi taxi. Còn bạn?'],
          ['A', '我 去 商店。', 'wǒ qù shāngdiàn', 'Tôi đi cửa hàng.'],
          ['B', '商店 在 哪儿？', 'shāngdiàn zài nǎr', 'Cửa hàng ở đâu?'],
          ['A', '在 学校 前面。', 'zài xuéxiào qiánmiàn', 'Ở phía trước trường.'],
        ],
      },
      grammar: [{
        title: 'Ở đâu, đi đâu',
        pattern: 'A + 在 + nơi chốn   /   A + 去 + nơi chốn   /   A + 在 + nơi chốn + động từ',
        body: 'Muốn hỏi thì thay nơi chốn bằng 哪儿, không cần thêm 吗. Phương tiện đứng trước 去: “ngồi taxi đi”. Nói làm gì ở đâu thì 在 + nơi chốn đứng trước việc làm: 我在学校看书 là “tôi đọc sách ở trường”.',
        ex: [
          ['医院 在 哪儿？', 'yīyuàn zài nǎr', 'Bệnh viện ở đâu?'],
          ['我 坐 火车 去 中国。', 'wǒ zuò huǒchē qù Zhōngguó', 'Tôi đi Trung Quốc bằng tàu hỏa.'],
        ],
        note: 'Vị trí nói ngược tiếng Việt: “phía trước trường” là 学校前面, tức “trường phía trước”.',
      }],
    },
    {
      id: 'bai-10', title: 'Thời tiết và sở thích', sign: '电影',
      goal: 'Nói chuyện thời tiết, kể mình thích gì và rủ bạn đi chơi.',
      words: [
        w('天气', 'tiānqì', 'thiên khí', 'thời tiết', '今天 天气 很 好。', 'jīntiān tiānqì hěn hǎo', 'Hôm nay thời tiết rất đẹp.'),
        w('热', 'rè', 'nhiệt', 'nóng', '今天 很 热。', 'jīntiān hěn rè', 'Hôm nay rất nóng.'),
        w('冷', 'lěng', 'lãnh', 'lạnh', '昨天 太 冷 了。', 'zuótiān tài lěng le', 'Hôm qua lạnh quá.'),
        w('下雨', 'xià yǔ', 'hạ vũ', 'mưa', '明天 下雨 吗？', 'míngtiān xiàyǔ ma', 'Ngày mai có mưa không?'),
        w('怎么样', 'zěnmeyàng', '', 'thế nào, ra sao', '天气 怎么样？', 'tiānqì zěnmeyàng', 'Thời tiết thế nào?'),
        w('喜欢', 'xǐhuan', 'hỷ hoan', 'thích', '我 喜欢 你。', 'wǒ xǐhuan nǐ', 'Tôi thích bạn.'),
        w('能', 'néng', 'năng', 'có khả năng, làm được', '明天 你 能 去 看 电影 吗？', 'míngtiān nǐ néng qù kàn diànyǐng ma', 'Ngày mai bạn đi xem phim được không?'),
        w('看', 'kàn', 'khán', 'xem, nhìn, đọc', '我 喜欢 看 书。', 'wǒ xǐhuan kàn shū', 'Tôi thích đọc sách.'),
        w('电影', 'diànyǐng', 'điện ảnh', 'phim', '他 看 电影。', 'tā kàn diànyǐng', 'Anh ấy xem phim.'),
        w('听', 'tīng', 'thính', 'nghe', '你 听！', 'nǐ tīng', 'Bạn nghe này!'),
        w('音乐', 'yīnyuè', 'âm nhạc', 'âm nhạc', '姐姐 听 音乐。', 'jiějie tīng yīnyuè', 'Chị gái nghe nhạc.'),
        w('朋友', 'péngyou', 'bằng hữu', 'bạn bè', '她 是 我 的 朋友。', 'tā shì wǒ de péngyou', 'Cô ấy là bạn của tôi.'),
        w('漂亮', 'piàoliang', '', 'đẹp, xinh', '他 的 女儿 很 漂亮。', 'tā de nǚ’ér hěn piàoliang', 'Con gái anh ấy rất xinh.'),
        w('多', 'duō', 'đa', 'nhiều, đông; bao nhiêu (多大)', '他 的 朋友 很 多。', 'tā de péngyou hěn duō', 'Anh ấy có rất nhiều bạn.'),
        w('少', 'shǎo', 'thiểu', 'ít', '昨天 下雨， 看 电影 的 人 很 少。', 'zuótiān xiàyǔ kàn diànyǐng de rén hěn shǎo', 'Hôm qua mưa, rất ít người đi xem phim.'),
      ],
      dialog: {
        scene: 'Hai người bạn nhắn tin rủ nhau đi chơi.',
        lines: [
          ['A', '今天 天气 怎么样？', 'jīntiān tiānqì zěnmeyàng', 'Hôm nay thời tiết thế nào?'],
          ['B', '今天 很 热， 不 下雨。', 'jīntiān hěn rè bú xiàyǔ', 'Hôm nay rất nóng, không mưa.'],
          ['A', '你 喜欢 做 什么？', 'nǐ xǐhuan zuò shénme', 'Bạn thích làm gì?'],
          ['B', '我 喜欢 听 音乐， 也 喜欢 看 电影。', 'wǒ xǐhuan tīng yīnyuè yě xǐhuan kàn diànyǐng', 'Tôi thích nghe nhạc, cũng thích xem phim.'],
          ['A', '明天 我 和 朋友 去 看 电影， 你 去 吗？', 'míngtiān wǒ hé péngyou qù kàn diànyǐng nǐ qù ma', 'Ngày mai tôi và bạn đi xem phim, bạn đi không?'],
          ['B', '太 好 了！ 我 也 去！', 'tài hǎo le wǒ yě qù', 'Tuyệt quá! Tôi cũng đi!'],
        ],
      },
      grammar: [
        {
          title: 'Câu tả: 很 + tính từ',
          pattern: 'A + 很 + tính từ',
          body: 'Câu tả bằng 很 thì không kèm 是. Trước tính từ thường có 很, nhiều khi chỉ để câu nghe trọn vẹn chứ không hẳn là “rất”.',
          ex: [
            ['今天 很 冷。', 'jīntiān hěn lěng', 'Hôm nay (rất) lạnh.'],
            ['今天 不 冷。', 'jīntiān bù lěng', 'Hôm nay không lạnh.'],
          ],
        },
        {
          title: 'Thích làm gì: 喜欢',
          pattern: 'A + 喜欢 + (động từ) + danh từ',
          body: 'Dùng giống hệt chữ “thích” trong tiếng Việt.',
          ex: [
            ['我 喜欢 音乐。', 'wǒ xǐhuan yīnyuè', 'Tôi thích âm nhạc.'],
            ['我 不 喜欢 喝 茶。', 'wǒ bù xǐhuan hē chá', 'Tôi không thích uống trà.'],
          ],
        },
      ],
    },
  ];

  // Từ xuất hiện trong câu nhưng không nằm trong danh sách phải học. Bấm vào vẫn hiện nghĩa.
  TT.EXTRA = [
    ['李华', 'LǐHuá', 'Lý Hoa', 'tên người'],
    ['阮明', 'RuǎnMíng', 'Nguyễn Minh', 'tên người'],
    ['国', 'guó', 'quốc', 'nước, quốc gia'],
    ['十一', 'shíyī', 'thập nhất', '11'],
    ['二十', 'èrshí', 'nhị thập', '20'],
    ['二十一', 'èrshíyī', 'nhị thập nhất', '21'],
    ['三十', 'sānshí', 'tam thập', '30'],
    ['九十九', 'jiǔshíjiǔ', 'cửu thập cửu', '99'],
    ['九百', 'jiǔbǎi', 'cửu bách', '900'],
    ['见', 'jiàn', 'kiến', 'gặp'],
    ['星期三', 'xīngqīsān', 'tinh kỳ tam', 'thứ Tư'],
    ['这个', 'zhège', '', 'cái này, … này'],
    ['火车', 'huǒchē', 'hỏa xa', 'tàu hỏa'],
  ];

  const s = (syl, py, note, zh) => ({ syl, py, note, zh });

  TT.INTRO = [
    {
      id: 'lam-quen-1', title: 'Tiếng Trung hoạt động thế nào', sign: '字',
      goal: 'Hiểu chữ Hán, pinyin và âm Hán Việt là gì.',
      blocks: [
        { h: 'Chữ và từ', p: 'Tiếng Trung không ghép vần từ bảng chữ cái. Một chữ Hán thường tương ứng với một âm tiết. Nhiều từ gồm hai chữ trở lên, chẳng hạn 学生 (học sinh). Một số chữ ban đầu là hình vẽ. Bấm vào từng chữ để nghe.' },
        { sounds: [
          s('shan1', 'shān', 'núi, giống ba đỉnh núi', '山'), s('ren2', 'rén', 'người, giống hai chân đang bước', '人'),
          s('huo3', 'huǒ', 'lửa, giống ngọn lửa', '火'), s('kou3', 'kǒu', 'miệng, giống cái miệng mở', '口'),
          s('ri4', 'rì', 'mặt trời, ngày', '日'), s('yue4', 'yuè', 'mặt trăng, tháng', '月'),
        ] },
        { h: 'Pinyin cho biết cách đọc', p: 'Nhìn chữ Hán thường không đoán chắc được âm. Vì vậy người học dùng pinyin: cách đọc viết bằng chữ cái Latinh. Chữ 人 có pinyin là rén. Pinyin trông quen nhưng không đọc như tiếng Việt, ba bài sau sẽ chỉ từng âm.' },
        { p: 'Mỗi tiếng trong pinyin thường có ba phần: phụ âm đầu, vần và thanh. Ví dụ rén gồm <b>r</b> (phụ âm đầu), <b>en</b> (vần) và thanh 2 (dấu sắc trên e). Có tiếng không có phụ âm đầu, chỉ có vần và thanh, như èr (số 2).' },
        { p: 'Đôi khi cách nói khác một chút so với pinyin ghi trên giấy. Lời chào 你好 ghi là <b>nǐ hǎo</b>, nhưng khi nói nghe thành “ní hǎo”. Đó là quy tắc đổi thanh, bài sau sẽ giải thích.' },
        { h: 'Bạn đã biết sẵn nhiều từ', p: 'Rất nhiều từ tiếng Việt có gốc Hán. Âm Hán Việt là cách người Việt đọc chữ Hán, và nó giúp bạn nhớ nghĩa rất nhanh.' },
        { pairs: [['学生', 'xuésheng', 'học sinh', 'học sinh'], ['音乐', 'yīnyuè', 'âm nhạc', 'âm nhạc'], ['中国', 'Zhōngguó', 'Trung Quốc', 'Trung Quốc'], ['天气', 'tiānqì', 'thiên khí', 'thời tiết']] },
        { p: 'Đừng đoán hết theo âm Hán Việt nhé. 高兴 đọc là “cao hứng” nhưng chỉ đơn giản nghĩa là vui, còn 老师 “lão sư” là thầy cô giáo ở mọi độ tuổi.' },
        { h: 'Giản thể và phồn thể', p: 'Chữ Hán có hai kiểu viết. Trang này dạy chữ giản thể, ít nét hơn, dùng ở Trung Quốc đại lục và Singapore. Đài Loan, Hồng Kông và Ma Cao dùng chữ phồn thể.' },
      ],
      quiz: [
        { q: 'Pinyin dùng để làm gì?', options: ['Ghi cách đọc của chữ Hán', 'Ghi nghĩa của chữ Hán', 'Thay hẳn cho chữ Hán'], a: 'Ghi cách đọc của chữ Hán', why: 'Pinyin là cách đọc viết bằng chữ cái Latinh.' },
        { q: 'Từ 学生 (học sinh) gồm mấy chữ Hán?', options: ['Hai chữ', 'Một chữ', 'Ba chữ'], a: 'Hai chữ', why: '学 và 生 là hai chữ, đọc thành hai âm tiết, ghép lại thành một từ.' },
        { q: 'Chữ nào nghĩa là “núi”?', options: ['山', '火', '口'], a: '山', why: '山 giống ba đỉnh núi, đọc là shān.' },
        { q: 'Từ 学生 có âm Hán Việt là “học sinh”. Nó nghĩa là gì?', options: ['học sinh', 'trường học', 'bài học'], a: 'học sinh', why: 'Từ này trùng cả âm Hán Việt lẫn nghĩa. Tiếng Trung còn dùng 学生 cho cả sinh viên.' },
      ],
    },
    {
      id: 'lam-quen-2', title: 'Bốn thanh điệu', sign: '声',
      goal: 'Nghe và phân biệt bốn thanh cùng thanh nhẹ.',
      blocks: [
        { h: 'Đổi thanh là đổi nghĩa', p: 'Giống tiếng Việt, cùng một âm mà khác thanh là thành từ khác. Đường vẽ cho thấy giọng đi lên hay đi xuống. Bấm để nghe và đọc theo.' },
        { tones: [
          { ...s('ma1', 'mā', 'Cao và ngang. Gần giống “ma” không dấu, nhưng cao hơn và giữ đều.', '妈'), name: 'Thanh 1', vi: 'mẹ', line: [5, 5] },
          { ...s('ma2', 'má', 'Đi từ giữa lên cao. Gần giống dấu sắc, nhưng lên từ từ, không gắt.', '麻'), name: 'Thanh 2', vi: 'cây gai; tê', line: [3, 5] },
          { ...s('ma3', 'mǎ', 'Xuống thật thấp rồi nhấc lên. Gần giống dấu hỏi của người Hà Nội. Khi đứng trước tiếng khác thường chỉ xuống thấp, không nhấc lên.', '马'), name: 'Thanh 3', vi: 'ngựa', line: [2, 1, 4] },
          { ...s('ma4', 'mà', 'Rơi nhanh từ cao xuống thấp, dứt khoát. Không phải dấu huyền: dấu huyền thấp sẵn, còn thanh 4 bắt đầu rất cao. Cũng không phải dấu nặng: thanh 4 không nghẹn ở cổ.', '骂'), name: 'Thanh 4', vi: 'mắng', line: [5, 1] },
        ] },
        { h: 'Thanh nhẹ', p: 'Một số tiếng đọc ngắn và nhẹ, không mang dấu. Ví dụ 吗 (ma), hay tiếng thứ hai trong 妈妈 (māma) và 谢谢 (xièxie). Thanh nhẹ không có độ cao riêng, nó tùy tiếng đứng trước. Sau thanh 1, 2, 4 thì rơi xuống thấp: māma, míngzi, xièxie. Sau thanh 3 thì hơi cao lên: jiějie.' },
        { h: 'Khi nào thanh đổi', p: 'Khi nói liền, vài chữ đổi thanh cho dễ đọc:' },
        { list: [
          'Hai thanh 3 đi liền: chữ trước đọc thành thanh 2. Viết <b>nǐ hǎo</b>, đọc “ní hǎo”.',
          'Ba thanh 3 trở lên đi liền thì đổi theo từng cụm. 我很好 viết <b>wǒ hěn hǎo</b>, thường nghe thành “wǒ hén hǎo” hoặc “wó hén hǎo”. Cả hai đều đúng, bạn cứ nhại theo tiếng mẫu.',
          '不 (bù) đứng trước thanh 4 đọc thành <b>bú</b>: bú shì.',
          '一 (yī) đọc thành <b>yí</b> trước thanh 4, và <b>yì</b> trước thanh 1, 2, 3. Khi đứng một mình, đếm số, nói thứ tự hay nằm cuối một số lớn (十一, 二十一) thì vẫn là yī.',
        ] },
        { p: 'Chưa cần nhớ ngay. Trang này ghi sẵn cách đọc thật của 不 và 一. Riêng hai thanh 3 đi liền thì pinyin vẫn ghi dấu gốc, bạn tự đổi khi đọc.' },
        { p: 'Muốn xem giọng mình lên xuống ra sao so với mẫu, mở <a href="#phat-am">Luyện phát âm</a>.' },
      ],
      quiz: [
        { q: 'Bạn nghe thấy thanh nào?', syl: 'ma1', options: ['mā', 'má', 'mǎ', 'mà'], a: 'mā', why: 'Thanh 1: cao và ngang.' },
        { q: 'Bạn nghe thấy thanh nào?', syl: 'ma4', options: ['mā', 'má', 'mǎ', 'mà'], a: 'mà', why: 'Thanh 4: rơi nhanh từ cao xuống thấp.' },
        { q: 'Bạn nghe thấy thanh nào?', syl: 'hao3', options: ['hāo', 'háo', 'hǎo', 'hào'], a: 'hǎo', why: 'Thanh 3: xuống thấp rồi nhấc lên.' },
        { q: 'Bạn nghe thấy thanh nào?', syl: 'cha2', options: ['chā', 'chá', 'chǎ', 'chà'], a: 'chá', why: 'Thanh 2: đi từ giữa lên cao.' },
        { q: 'Viết nǐ hǎo thì đọc thế nào?', options: ['ní hǎo', 'nǐ háo', 'nì hǎo'], a: 'ní hǎo', why: 'Hai thanh 3 đi liền, chữ trước đọc thành thanh 2.' },
      ],
    },
    {
      id: 'lam-quen-3', title: 'Phụ âm đầu', sign: '音',
      goal: 'Đọc được các phụ âm đầu, nhất là những âm dễ nhầm.',
      blocks: [
        { h: 'Đọc gần như tiếng Việt', p: 'Mỗi ô có một tiếng mẫu để nghe. So sánh với tiếng Việt chỉ là gần giống, hãy tin vào tai mình.' },
        { sounds: [
          s('ma1', 'm', 'như “m”'), s('fa1', 'f', 'như “ph”'), s('na2', 'n', 'như “n”'), s('la1', 'l', 'như “l”'), s('he1', 'h', 'như “kh” nhẹ'),
        ] },
        { h: 'Bật hơi hay không bật hơi', p: 'Đây là những cặp âm người Việt rất hay nhầm. Để một tờ giấy mỏng trước miệng: đọc âm bên phải, tờ giấy phải rung.' },
        { duo: [
          [s('ba4', 'b', 'như “p” trong “pin”, không bật hơi'), s('pa4', 'p', '“p” bật hơi mạnh, không phải “ph”')],
          [s('da4', 'd', 'như “t”'), s('ta4', 't', 'như “th”')],
          [s('gai1', 'g', 'như “c”, “k”'), s('kai1', 'k', '“k” bật hơi mạnh, không phải “kh”')],
          [s('ji1', 'j', 'như “ch” trong “chi”'), s('qi1', 'q', '“ch” bật hơi mạnh')],
          [s('zu1', 'z', 'đọc “t” và “x” dính liền thành một, đầu lưỡi sát răng, không bật hơi'), s('cu1', 'c', 'cũng “t” và “x” dính liền, bật hơi mạnh')],
          [s('zhu1', 'zh', 'như “tr” uốn lưỡi'), s('chu1', 'ch', '“tr” uốn lưỡi, bật hơi mạnh')],
        ] },
        { p: 'Chữ b, d, g trong pinyin không giống “b”, “đ”, “g” tiếng Việt. Khi đọc bà, dà, gāi, cổ họng không rung lúc bắt đầu, nghe gần “p” trong “pin”, “t” trong “ta”, “c” trong “cai”.' },
        { h: 'Uốn lưỡi hay thẳng lưỡi', p: 'Với zh, ch, sh, r, đầu lưỡi cong lên phía vòm miệng. Với z, c, s, đầu lưỡi thẳng, sát sau răng.' },
        { duo: [[s('si4', 's', 'như “x”, lưỡi thẳng'), s('shi4', 'sh', 'như “s” uốn lưỡi')]] },
        { sounds: [s('ri4', 'r', '“r” uốn lưỡi, không rung đầu lưỡi, không đọc thành “d” hay “gi”')] },
        { h: 'Ba âm mặt lưỡi: j, q, x', p: 'Đầu lưỡi hạ xuống sau răng dưới, mặt lưỡi nâng sát vòm miệng. Ngay sau ba âm này chỉ có i hoặc ü, không bao giờ là a, o, e hay u thật. Nghe x cạnh sh để thấy khác nhau ở lưỡi.' },
        { duo: [[s('xi1', 'x', 'gần “x” trong “xi”, đầu lưỡi hạ, mặt lưỡi nâng'), s('shi1', 'sh', 'đầu lưỡi cong lên')]] },
        { h: 'Còn y và w?', p: 'Chữ y và w ở đầu tiếng không phải phụ âm mới. Chúng là cách viết của i, ü và u khi không có phụ âm đứng trước: yě là ie, wǒ là uo. Đừng đọc w như “v”. Bài sau sẽ nói kỹ.' },
      ],
      quiz: [
        { q: 'Bạn nghe thấy âm nào?', syl: 'pa4', options: ['bà', 'pà'], a: 'pà', why: 'Có luồng hơi mạnh, nên là p.' },
        { q: 'Bạn nghe thấy âm nào?', syl: 'da4', options: ['dà', 'tà'], a: 'dà', why: 'Không bật hơi, nên là d.' },
        { q: 'Bạn nghe thấy âm nào?', syl: 'shi4', options: ['sì', 'shì'], a: 'shì', why: 'Lưỡi uốn lên, nên là sh. sì là số 4, shì nghĩa là “là”.' },
        { q: 'Bạn nghe thấy âm nào?', syl: 'qi1', options: ['jī', 'qī', 'xī'], a: 'qī', why: 'Giống “ch” nhưng bật hơi mạnh, nên là q.' },
        { q: 'Chữ d trong pinyin đọc gần giống chữ nào tiếng Việt?', options: ['t', 'đ', 'd'], a: 't', why: 'dà đọc gần như “ta”, không phải “đa” hay “da”.' },
      ],
    },
    {
      id: 'lam-quen-4', title: 'Vần và ghép âm', sign: '拼',
      goal: 'Đọc được các vần và tự ghép thành tiếng.',
      blocks: [
        { h: 'Sáu nguyên âm', p: 'Khó nhất là ü: nói “i” rồi giữ nguyên lưỡi, chu tròn môi lại.' },
        { sounds: [
          s('a1', 'a', 'như “a”'), s('bo1', 'o', 'như “ua” đọc lướt'), s('e4', 'e', 'giữa “ơ” và “ưa”'), s('yi1', 'i', 'như “i”'), s('wu3', 'u', 'như “u”'), s('yu3', 'ü', 'lưỡi như “i”, môi tròn như “u”, giữ một âm từ đầu đến cuối, không đọc thành “uy”'),
        ] },
        { h: 'Vần ghép', p: 'Nhìn thì khác, nghe lại khá quen.' },
        { sounds: [
          s('ai4', 'ai', 'như “ai”'), s('bei1', 'ei', 'như “ây”'), s('hao3', 'ao', 'như “ao”'), s('dou1', 'ou', 'như “âu”'), s('er4', 'er', 'như “ơ” rồi cuộn lưỡi'),
        ] },
        { h: 'Kết bằng n hay ng', p: 'Vần kết bằng n thì đầu lưỡi chạm lợi trên. Vần kết bằng ng thì cuống lưỡi nâng lên, miệng mở. Đổi một âm là đổi từ: xìn (tin) khác xìng (họ).' },
        { duo: [
          [s('san1', 'an', 'như “an”'), s('shang4', 'ang', 'như “ang”')],
          [s('hen3', 'en', 'như “ân”'), s('leng3', 'eng', 'như “âng”')],
          [s('xin4', 'in', 'như “in”'), s('xing4', 'ing', '“i” rồi khép bằng “ng”, không phải “inh”')],
        ] },
        { sounds: [s('zhong1', 'ong', 'gần “ung”, nhưng đừng ngậm môi lại')] },
        { h: 'Bắt đầu bằng i', p: 'Lướt nhanh qua “i” rồi sang âm sau.' },
        { sounds: [
          s('jia1', 'ia', '“i” lướt sang “a”'), s('jie3', 'ie', 'như “iê”'), s('jiao4', 'iao', '“i” lướt sang “ao”'), s('liu4', 'iu', 'như “iêu” đọc nhanh'),
          s('dian3', 'ian', 'như “iên”'), s('liang3', 'iang', '“i” lướt sang “ang”'), s('xiong2', 'iong', '“i” lướt sang “ung”'),
        ] },
        { h: 'Bắt đầu bằng u', p: 'Dễ nhầm nhất là ua và uo: huā (hoa) đọc như “hoa”, còn huǒ (lửa) mới gần “ua” tiếng Việt.' },
        { sounds: [
          s('hua1', 'ua', 'như “oa”, không phải “ua”'), s('duo1', 'uo', 'như “ua”'), s('kuai4', 'uai', 'như “oai”'), s('shui3', 'ui', 'như “uây”'),
          s('wan3', 'uan', 'như “oan”'), s('chun1', 'un', 'như “uân”'), s('wang2', 'uang', 'như “oang”'), s('weng1', 'ueng', 'như “uâng”, hiếm gặp, viết là weng'),
        ] },
        { h: 'Bắt đầu bằng ü', p: 'Môi tròn ngay từ đầu, lưỡi vẫn như “i”.' },
        { sounds: [s('xue2', 'üe', 'như “uyê” trong “tuyết”, bỏ “t” cuối'), s('yuan3', 'üan', 'gần như “uyên”'), s('yun2', 'ün', 'gần như “uyn”')] },
        { h: 'Quy tắc viết', p: '' },
        { list: [
          'Sau zh, ch, sh, r, z, c, s, chữ <b>i</b> đọc như “ư”: shì đọc gần như “sư”, sì gần như “xư”.',
          'Đứng ngay sau j, q, x, y, chữ <b>u</b> thật ra là <b>ü</b> bỏ hai chấm: qù đọc như “qü”, và xué, yuán, yún cũng vậy. Chỉ sau n và l mới giữ hai chấm, vì ở đó có cả hai âm: nǚ (nữ) khác nǔ, lǜ (xanh lá) khác lù (đường).',
          'Không có phụ âm đứng trước, i viết là <b>yi</b>, u viết là <b>wu</b>, ü viết là <b>yu</b>. Vần bắt đầu bằng i, u, ü cũng đổi: ia thành ya, ie thành ye, iu thành <b>you</b>, uo thành <b>wo</b>, ui thành <b>wei</b>, un thành <b>wen</b>, üe thành <b>yue</b>. Riêng in, ing viết là yin, ying.',
          'Có a hoặc e thì đặt dấu thanh trên chữ đó: hǎo, xiè. Không có a, e mà có o thì đặt trên o: dōu, duō, zhōng. Với iu và ui, đặt trên chữ đứng sau: liù, shuǐ. Chữ i mang dấu thanh thì bỏ dấu chấm: nǐ.',
          'Chữ 儿 ở cuối từ thường không đọc thành tiếng riêng, chỉ là cuộn lưỡi ở tiếng trước: 哪儿 viết <b>nǎr</b>, đọc một tiếng. Dấu ’ trong shí’èr (12) chỉ để tách hai tiếng, không phải một âm.',
        ] },
        { sounds: [s('nv3', 'nǚ', 'nữ, giữ hai chấm', '女'), s('lv4', 'lǜ', 'xanh lá, giữ hai chấm', '绿'), s('lu4', 'lù', 'đường, chữ u thật', '路')] },
        { h: 'Tự ghép một tiếng', p: 'Chọn phụ âm, vần và thanh, rồi nghe thử. Có vài tiếng ghép ra không có trong tiếng Trung, nhưng luyện miệng vẫn rất tốt.' },
        { mixer: true },
      ],
      quiz: [
        { q: 'Bạn nghe thấy tiếng nào?', syl: 'yu3', options: ['wǔ', 'yǔ'], a: 'yǔ', why: 'Môi tròn nhưng lưỡi giữ như “i”, nên là ü. yǔ nghĩa là mưa, wǔ là số 5.' },
        { q: 'Bạn nghe thấy tiếng nào?', syl: 'shui3', options: ['shuǐ', 'shǒu', 'shǎo'], a: 'shuǐ', why: 'Vần ui đọc như “uây”. shuǐ nghĩa là nước.' },
        { q: 'Trong shì, chữ i đọc thế nào?', options: ['như “ư”', 'như “i”', 'như “ê”'], a: 'như “ư”', why: 'Sau zh, ch, sh, r, z, c, s, chữ i đọc như “ư”.' },
        { q: 'Trong qù, chữ u thật ra là âm nào?', options: ['ü', 'u', 'ư'], a: 'ü', why: 'Đứng ngay sau j, q, x, y, chữ u là ü.' },
        { q: 'Bạn nghe thấy tiếng nào?', syl: 'xing4', options: ['xìn', 'xìng'], a: 'xìng', why: 'Kết bằng ng: cuống lưỡi nâng lên, miệng mở. xìng là “họ”, xìn là “tin”.' },
        { q: 'Bạn nghe thấy tiếng nào?', syl: 'hua1', options: ['huā', 'huō'], a: 'huā', why: 'Vần ua đọc như “oa”. huā nghĩa là bông hoa.' },
      ],
    },
  ];

  TT.MIXER = {
    initials: ['b', 'm', 'd', 't', 'n', 'h'],
    finals: { a: 'āáǎà', ai: 'āáǎà', ao: 'āáǎà', an: 'āáǎà' },
  };

  TT.bare = t => t.replace(/[。，、！？：…\s]/g, '');
  TT.GLOSS = {};
  const gloss = (lessons, extra) => { // từ đã dạy trong bài thì từ phụ trùng chữ không ghi đè
    for (const [zh, py, hv, vi] of extra) if (!TT.GLOSS[zh]?.ex) TT.GLOSS[zh] = { zh, py, hv, vi };
    for (const l of lessons) for (const x of l.words) TT.GLOSS[x.zh] = x;
  };
  TT.LESSONS.forEach((l, i) => { l.level = 'hsk1'; l.no = i + 1; });
  gloss(TT.LESSONS, TT.EXTRA);

  // Các cấp trên trang chủ. note là câu giới thiệu ngắn.
  TT.LEVELS = [
    { id: 'lam-quen', name: 'Làm quen', note: 'Bốn bài để biết chữ Hán là gì và đọc được pinyin. Chưa biết gì thì bắt đầu ở đây.' },
    { id: 'hsk1', name: 'HSK 1', note: 'Chào hỏi, giới thiệu, ăn uống, mua sắm, hỏi đường. Đủ dùng cho những câu chuyện đầu tiên. Bài 13 đến 22 là bài bổ sung theo chuẩn mới HSK 3.0. Bạn đã học xong 12 bài đầu hoặc đang ở cấp trên thì tiến độ vẫn giữ nguyên, muốn học thêm lúc nào cũng được.' },
    { id: 'hsk2', name: 'HSK 2', note: 'Đời sống của người đi làm: giờ giấc, danh thiếp, gọi món, đi lại, sở thích, rồi lớp học, hỏi đường, tả người. Bài 18 đến 24 là bài bổ sung theo chuẩn mới HSK 3.0. Bạn đã học xong 17 bài đầu hoặc đang ở HSK 3 thì tiến độ vẫn giữ nguyên, muốn học thêm lúc nào cũng được.' },
    { id: 'hsk3', name: 'HSK 3', note: 'Nói chuyện trong công việc: so sánh, xin nghỉ, góp ý, mời khách. Sau đó là khám bệnh, nhà cửa, học hành, du lịch, cảm xúc. Bài 31 đến 49 là bài bổ sung theo chuẩn mới HSK 3.0. Bạn đã học xong 30 bài đầu thì tiến độ vẫn giữ nguyên, cứ học tiếp từ bài 31.' },
  ];

  /* ---------- Thêm bài cho cấp trên ----------
   * Gọi TT.addLevel thì không cần gõ pinyin cho câu: trang tự ghép từ pinyin của từng từ, và tự đổi thanh cho 不, 一.
   *   words:   [chữ, pinyin, âm Hán Việt, nghĩa, câu ví dụ, nghĩa câu]
   *   lines:   [người nói, câu, nghĩa]        ex: [câu, nghĩa]
   *   extra:   [chữ, pinyin, âm Hán Việt, nghĩa] cho từ có trong câu mà không phải học
   */
  const toneOf = py => { for (const c of py.normalize('NFD')) { const t = '\u0304\u0301\u030c\u0300'.indexOf(c); if (t >= 0) return t + 1; } return 0; };
  TT.pinyinOf = zh => {
    const ts = zh.split(' ');
    return ts.map((t, i) => {
      const x = TT.bare(t), g = TT.GLOSS[x], next = t === x && ts[i + 1] && TT.GLOSS[TT.bare(ts[i + 1])];
      if (!g) throw new Error(`Thiếu chú thích cho “${x}” trong câu: ${zh}`);
      if (next && x === '不' && i && (TT.bare(ts[i + 1]) === ts[i - 1] || /^(听|看|分|离|完)$/.test(ts[i - 1]))) return 'bu'; // 去不去, 听不懂, 分不开
      if (next && x === '不') return toneOf(next.py) === 4 ? 'bú' : 'bù';
      if (next && x === '一' && i && TT.bare(ts[i + 1]) === ts[i - 1] && ts[i - 2] !== '一') return 'yi'; // 想一想; 一句一句 thì vẫn đọc rõ
      if (next && x === '过' && /^(生日|新年|马路)$/.test(TT.bare(ts[i + 1]))) return 'guò'; // 过生日, 过马路: động từ, không phải 过 đọc nhẹ sau động từ
      if (x === '得' && ((next && /^第[一二]$/.test(TT.bare(ts[i + 1]))) || ts[i + 1] === '了')) return 'dé'; // 得第一, 得了十分: được, đạt được
      if (next && x === '得' && /^(我|你|您|他|她|我们|你们|他们|咱们|大家|马路)$/.test(ts[i - 1])) return 'děi'; // 我得走了: phải
      if (x === '地' && (!i || ts[i - 1] !== TT.bare(ts[i - 1]) || /^(扫|把|在)$/.test(ts[i - 1]))) return 'dì'; // 地上, 扫地: mặt đất
      if (next && x === '一') return toneOf(next.py) === 4 ? 'yí' : 'yì';
      // 里, 上 đứng sau danh từ (家里, 桌子上) hoặc sau động từ (关上) thì đọc nhẹ; 上 đứng trước danh từ (上个月, 上大学) thì giữ thanh 4.
      if (i && ts[i - 1] === TT.bare(ts[i - 1]) && (x === '里' || (x === '上' && (!next || /^(沙发|草地|树|街|山|地)$/.test(ts[i - 1]) || /^(有|写|的)$/.test(TT.bare(ts[i + 1])) || (ts[i + 1] === '坐' && ts[i + 2] === '着'))))) return x === '里' ? 'li' : 'shang';
      if (i && x === '边' && /^[东西南北]$/.test(ts[i - 1])) return 'bian'; // 东边 đọc nhẹ, 这边 và 边 đứng riêng đọc rõ thanh 1
      return g.py.replace(/ /g, '');
    }).join(' ');
  };
  TT.addLevel = (level, extra, lessons) => {
    TT.EXTRA.push(...extra);
    const had = TT.LESSONS.filter(l => l.level === level).length; // gọi lần nữa cho cùng cấp thì đánh số tiếp
    lessons.forEach((l, i) => {
      l.level = level; l.no = had + i + 1; l.id = `${level === 'hsk1' ? 'bai' : level}-${l.no}`;
      l.words = l.words.map(([zh, py, hv, vi, ...ex]) => ({ zh, py, hv, vi, ex }));
    });
    gloss(lessons, extra);
    const full = ([zh, vi]) => [zh, TT.pinyinOf(zh), vi];
    for (const l of lessons) {
      for (const x of l.words) x.ex = full(x.ex);
      l.dialog = { scene: l.scene, lines: l.lines.map(([who, zh, vi]) => [who, ...full([zh, vi])]) };
      for (const g of l.grammar) g.ex = g.ex.map(full);
    }
    TT.LESSONS.push(...lessons);
  };
  // Phần thêm của ngữ pháp: nhớ thêm, câu sai và câu đúng, bài tập. Cách viết xem js/content-grammar.js.
  TT.addGrammar = all => {
    for (const [id, xs] of Object.entries(all)) {
      const l = TT.LESSONS.find(x => x.id === id);
      if (xs.length !== l.grammar.length) throw new Error('Phần thêm ngữ pháp lệch số mục ở ' + id);
      xs.forEach(([more, bad, zh, vi, why, [q, right, rvi, a, b, because]], i) => Object.assign(l.grammar[i], {
        more, fix: { bad, zh, py: TT.pinyinOf(zh), vi, why }, bt: { q, zh: right, py: TT.pinyinOf(right), vi: rvi, no: [a, b], why: because },
      }));
    }
  };
  // Bảng phân biệt các chữ dễ lẫn, hiện ở cuối phần Ngữ pháp. Cách viết xem js/content-compare.js.
  TT.addCompare = all => {
    for (const [id, xs] of Object.entries(all)) TT.LESSONS.find(x => x.id === id).compare = xs.map(([title, ...rows]) => ({ title, rows: rows.map(([pattern, zh, vi, when]) => ({ pattern, when, ex: [zh, TT.pinyinOf(zh), vi] })) }));
  };
  // Bài nghe, bài đọc của từng bài. Cách viết xem js/skills-hsk1.js.
  TT.addSkills = all => {
    for (const [id, s] of Object.entries(all)) {
      const l = TT.LESSONS.find(x => x.id === id);
      l.skills = { ...s, hear: s.hear.map(([who, zh, vi]) => [who, zh, TT.pinyinOf(zh), vi]), read: s.read.map(([zh, vi]) => [zh, TT.pinyinOf(zh), vi]) };
    }
  };
}
