/* HSK 1, phần thêm cho đủ từ: bài 11, 12. Cách viết xem chú thích của TT.addLevel trong content.js. */
TT.addLevel('hsk1', [
  ['你们', 'nǐmen', '', 'các bạn'],
  ['他们', 'tāmen', '', 'họ'],
  ['吧', 'ba', '', 'nhé, đi (rủ hoặc gợi ý)'],
], [
  {
    title: 'Gọi điện về nhà', sign: '电视', goal: 'Gọi điện hỏi ai đó có nhà không, nói đang làm gì và chưa làm gì.',
    words: [
      ['电视', 'diànshì', 'điện thị', 'tivi', '爸爸 在 看 电视。', 'Bố đang xem tivi.'],
      ['打电话', 'dǎ diànhuà', '', 'gọi điện thoại', '我 想 打电话。', 'Tôi muốn gọi điện thoại.'],
      ['喂', 'wéi', '', 'alô', '喂， 你 好！', 'Alô, chào bạn!'],
      ['谁', 'shéi', 'thùy', 'ai', '他 是 谁？', 'Anh ấy là ai?'],
      ['睡觉', 'shuìjiào', '', 'ngủ', '弟弟 在 睡觉。', 'Em trai đang ngủ.'],
      ['回', 'huí', 'hồi', 'về, quay lại', '我 想 回 家。', 'Tôi muốn về nhà.'],
      ['里', 'lǐ', 'lý', 'trong', '书 在 家 里。', 'Sách ở trong nhà.'],
      ['狗', 'gǒu', 'cẩu', 'chó', '我 喜欢 狗。', 'Tôi thích chó.'],
      ['猫', 'māo', 'miêu', 'mèo', '你 喜欢 猫 吗？', 'Bạn có thích mèo không?'],
      ['爱', 'ài', 'ái', 'yêu', '我 爱 妈妈。', 'Con yêu mẹ.'],
      ['没', 'méi', 'một', 'chưa, không (việc đã qua)', '我 昨天 没 去 学校。', 'Hôm qua tôi không đến trường.'],
      ['看见', 'kànjiàn', 'khán kiến', 'nhìn thấy', '我 看见 他 了。', 'Tôi nhìn thấy anh ấy rồi.'],
    ],
    scene: 'Một người gọi điện đến nhà bạn.',
    lines: [
      ['A', '喂， 你 好！ 李华 在 家 吗？', 'Alô, chào anh! Lý Hoa có nhà không ạ?'],
      ['B', '在， 她 在 睡觉。 你 是 她 的 同学 吗？', 'Có, em ấy đang ngủ. Em là bạn cùng lớp của em ấy à?'],
      ['A', '我 是 她 的 朋友。 她 昨天 没 去 学校。', 'Em là bạn của Hoa. Hôm qua Hoa không đến trường.'],
      ['B', '她 昨天 在 医院， 今天 在 家 里。', 'Hôm qua em ấy ở bệnh viện, hôm nay ở nhà.'],
      ['A', '我 明天 去 看 她。 再见！', 'Ngày mai em đến thăm Hoa. Chào anh!'],
      ['B', '谢谢 你！ 再见！', 'Cảm ơn em! Chào em!'],
    ],
    grammar: [
      {
        title: 'Hai chữ “không”: 没 và 不', pattern: '没 + việc đã không xảy ra   /   不 + việc không muốn làm, việc sẽ không làm',
        body: '没 nói việc đã không xảy ra hoặc chưa xảy ra. 不 nói thói quen, ý muốn hoặc việc sắp tới. Với 是, 喜欢 và từ chỉ tính chất như 冷, 贵 thì thường dùng 不, kể cả khi nói chuyện hôm qua: 昨天不冷.',
        ex: [['我 昨天 没 工作。', 'Hôm qua tôi không làm việc.'], ['我 明天 不 工作。', 'Ngày mai tôi không làm việc.']],
      },
      {
        title: 'Đang làm gì: 在', pattern: 'A + 在 + động từ',
        body: '在 ngoài nghĩa “ở” còn nghĩa là “đang” khi đứng trước việc đang làm. Nếu ngay sau 在 là nơi chốn thì 在 là “ở”: 猫在家里睡觉 là “mèo ngủ ở trong nhà”.',
        ex: [['姐姐 在 打电话。', 'Chị gái đang gọi điện thoại.'], ['你 在 做 什么？', 'Bạn đang làm gì?']],
      },
    ],
  },
  {
    title: 'Hẹn đi Bắc Kinh', sign: '北京', goal: 'Nói ngày tháng, tuần trước, tháng sau và rủ bạn học đi chơi.',
    words: [
      ['北京', 'Běijīng', 'Bắc Kinh', 'Bắc Kinh', '我 在 北京 工作。', 'Tôi làm việc ở Bắc Kinh.'],
      ['我们', 'wǒmen', '', 'chúng tôi, chúng ta', '我们 是 学生。', 'Chúng tôi là học sinh.'],
      ['同学', 'tóngxué', 'đồng học', 'bạn cùng lớp', '他 是 我 的 同学。', 'Anh ấy là bạn cùng lớp của tôi.'],
      ['说话', 'shuōhuà', 'thuyết thoại', 'nói chuyện', '老师 在 说话。', 'Thầy cô đang nói chuyện.'],
      ['读', 'dú', 'độc', 'đọc', '你 会 读 吗？', 'Bạn biết đọc không?'],
      ['开', 'kāi', 'khai', 'mở; lái (xe)', '商店 九 点 开。', 'Cửa hàng mở lúc chín giờ.'],
      ['后面', 'hòumiàn', '', 'phía sau', '商店 在 学校 后面。', 'Cửa hàng ở phía sau trường học.'],
      ['上', 'shàng', 'thượng', 'trên; lên; trước (上个月)', '上 个 星期 我 在 北京。', 'Tuần trước tôi ở Bắc Kinh.'],
      ['下', 'xià', 'hạ', 'dưới; rơi, xuống; sau (下个月)', '下 个 月 我 去 中国。', 'Tháng sau tôi đi Trung Quốc.'],
      ['日', 'rì', 'nhật', 'ngày (viết ngày tháng)', '今天 是 五 月 四 日。', 'Hôm nay là ngày 4 tháng 5.'],
      ['零', 'líng', 'linh', 'số 0', '零， 一， 二， 三', 'không, một, hai, ba'],
      ['饭馆', 'fànguǎn', '', 'quán ăn', '饭馆 在 火车站 前面。', 'Quán ăn ở phía trước ga tàu.'],
      ['些', 'xiē', '', 'một ít, vài', '我 想 买 些 水果。', 'Tôi muốn mua ít hoa quả.'],
    ],
    scene: 'Hai sinh viên nói chuyện trước cổng trường.',
    lines: [
      ['A', '他 是 谁？', 'Anh ấy là ai vậy?'],
      ['B', '他 是 我 的 同学。 我们 下 个 月 去 北京。', 'Bạn cùng lớp của tôi. Tháng sau chúng tôi đi Bắc Kinh.'],
      ['A', '几 月 几 号 去？', 'Ngày mấy tháng mấy đi?'],
      ['B', '五 月 十 号。 我 想 在 北京 买 些 书。', 'Ngày 10 tháng 5. Tôi muốn mua ít sách ở Bắc Kinh.'],
      ['A', '学校 后面 有 一 个 饭馆， 你 想 去 吗？', 'Sau trường có một quán ăn, bạn muốn đi không?'],
      ['B', '好， 我们 去 吧！', 'Được, mình đi đi!'],
    ],
    grammar: [
      {
        title: 'Tuần trước, tháng sau: 上, 下', pattern: '上 / 下 + 个 + 星期 / 月',
        body: 'Thời gian đã qua là “trên”, thời gian sắp tới là “dưới”, như đọc lịch từ trên xuống.',
        ex: [['上 个 月 很 冷。', 'Tháng trước rất lạnh.'], ['下 个 星期 我 不 工作。', 'Tuần sau tôi không làm việc.']],
      },
      {
        title: 'Nhiều người: 们', pattern: '我 / 你 / 他 + 们',
        body: 'Thêm 们 để nói về nhiều người. 我们 dùng được cho cả “chúng tôi” lẫn “chúng ta”.',
        ex: [['他们 是 医生。', 'Họ là bác sĩ.'], ['你们 是 哪 国 人？', 'Các bạn là người nước nào?']],
      },
    ],
  },
]);
