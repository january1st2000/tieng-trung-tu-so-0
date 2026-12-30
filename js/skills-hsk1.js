/* Bài nghe và bài đọc của HSK 1. Tự soạn, chỉ dùng từ đã học tới bài đó.
 *   hear: [người nói, câu, nghĩa]     read: [câu, nghĩa]
 *   hq, rq: [câu hỏi, số thứ tự câu chứa đáp án (từ 0), đáp án đúng, sai, sai]
 */
TT.addSkills({
  'bai-1': {
    hear: [['A', '您 好！', 'Chào ông!'], ['B', '你 好！ 你 好 吗？', 'Chào bạn! Bạn có khỏe không?'], ['A', '我 很 好， 谢谢 您！ 您 呢？', 'Tôi rất khỏe, cảm ơn ông! Còn ông?'], ['B', '我 也 很 好， 谢谢！ 再见！', 'Tôi cũng rất khỏe, cảm ơn! Tạm biệt!']],
    hq: [['Người phụ nữ có khỏe không?', 2, 'Rất khỏe', 'Không khỏe', 'Cô ấy không trả lời'], ['Cuối cùng người đàn ông nói gì?', 3, 'Tạm biệt', 'Không có gì', 'Xin lỗi']],
    read: [['你 好， 李华！', 'Chào Lý Hoa!'], ['你 好 吗？', 'Bạn có khỏe không?'], ['我 很 好， 阮明 也 很 好。', 'Tôi rất khỏe, Nguyễn Minh cũng rất khỏe.'], ['谢谢 你， 再见！', 'Cảm ơn bạn, tạm biệt!']],
    rq: [['Người viết chào ai?', 0, 'Lý Hoa', 'Nguyễn Minh', 'Mẹ của mình'], ['Nguyễn Minh thế nào?', 2, 'Rất khỏe', 'Không khỏe', 'Bài không nói']],
  },
  'bai-2': {
    hear: [['A', '你 好， 我 叫 李华。 你 叫 什么？', 'Chào bạn, tôi tên là Lý Hoa. Bạn tên gì?'], ['B', '我 叫 阮明。 认识 你 很 高兴！', 'Tôi tên là Nguyễn Minh. Rất vui được quen bạn!'], ['A', '我 也 很 高兴。 你 是 学生 吗？', 'Tôi cũng rất vui. Bạn là học sinh à?'], ['B', '是， 我 是 学生。 你 呢？', 'Vâng, tôi là học sinh. Còn bạn?'], ['A', '我 是 老师。', 'Tôi là giáo viên.']],
    hq: [['Người đàn ông là ai?', 3, 'Học sinh', 'Giáo viên', 'Bác sĩ'], ['Lý Hoa làm nghề gì?', 4, 'Giáo viên', 'Học sinh', 'Bài không nói']],
    read: [['你 好！ 我 叫 阮明。', 'Chào bạn! Tôi tên là Nguyễn Minh.'], ['我 是 学生。', 'Tôi là học sinh.'], ['她 叫 李华， 她 是 老师。', 'Cô ấy tên là Lý Hoa, cô ấy là giáo viên.'], ['认识 她， 我 很 高兴。', 'Quen cô ấy, tôi rất vui.']],
    rq: [['Ai là giáo viên?', 2, 'Lý Hoa', 'Nguyễn Minh', 'Cả hai người'], ['Nguyễn Minh thấy thế nào khi quen Lý Hoa?', 3, 'Rất vui', 'Không vui', 'Bài không nói']],
  },
  'bai-3': {
    hear: [['A', '他 是 哪 国 人？', 'Anh ấy là người nước nào?'], ['B', '他 是 中国 人。', 'Anh ấy là người Trung Quốc.'], ['A', '他 是 老师 吗？', 'Anh ấy là giáo viên à?'], ['B', '不 是， 他 是 医生。', 'Không phải, anh ấy là bác sĩ.'], ['A', '你 会 说 汉语 吗？', 'Bạn biết nói tiếng Trung không?'], ['B', '会， 我 会 说 汉语。', 'Có, tôi biết nói tiếng Trung.']],
    hq: [['Người được nhắc tới làm nghề gì?', 3, 'Bác sĩ', 'Giáo viên', 'Học sinh'], ['Anh ấy là người nước nào?', 1, 'Trung Quốc', 'Việt Nam', 'Bài không nói']],
    read: [['我 叫 李华， 我 是 中国 人。', 'Tôi tên là Lý Hoa, tôi là người Trung Quốc.'], ['我 是 老师， 不 是 医生。', 'Tôi là giáo viên, không phải bác sĩ.'], ['阮明 是 越南 人， 他 是 学生。', 'Nguyễn Minh là người Việt Nam, anh ấy là học sinh.'], ['他 会 说 汉语， 我 很 高兴。', 'Anh ấy biết nói tiếng Trung, tôi rất vui.']],
    rq: [['Lý Hoa làm nghề gì?', 1, 'Giáo viên', 'Bác sĩ', 'Học sinh'], ['Nguyễn Minh biết làm gì?', 3, 'Nói tiếng Trung', 'Dạy học', 'Chữa bệnh']],
  },
  'bai-4': {
    hear: [['A', '你 多大？', 'Bạn bao nhiêu tuổi?'], ['B', '我 三十 岁。 你 呢？', 'Tôi ba mươi tuổi. Còn bạn?'], ['A', '我 二十一 岁。', 'Tôi hai mươi mốt tuổi.'], ['B', '她 呢？ 她 几 岁？', 'Còn cô bé? Cô bé mấy tuổi?'], ['A', '她 六 岁， 她 不 是 学生。', 'Cô bé sáu tuổi, chưa phải học sinh.']],
    hq: [['Người đàn ông bao nhiêu tuổi?', 1, '30 tuổi', '21 tuổi', '13 tuổi'], ['Cô bé mấy tuổi?', 4, '6 tuổi', '9 tuổi', '8 tuổi']],
    read: [['我 叫 阮明， 我 二十 岁。', 'Tôi tên là Nguyễn Minh, tôi hai mươi tuổi.'], ['我 是 学生。', 'Tôi là học sinh.'], ['李华 三十 岁， 她 是 老师。', 'Lý Hoa ba mươi tuổi, cô ấy là giáo viên.'], ['我 认识 九 个 老师。', 'Tôi quen chín giáo viên.']],
    rq: [['Lý Hoa bao nhiêu tuổi?', 2, '30 tuổi', '20 tuổi', '9 tuổi'], ['Nguyễn Minh quen mấy giáo viên?', 3, 'Chín người', 'Hai người', 'Mười người']],
  },
  'bai-5': {
    hear: [['A', '你 家 有 几 口 人？', 'Nhà bạn có mấy người?'], ['B', '五 口 人。 我 有 两 个 姐姐。', 'Năm người. Tôi có hai chị gái.'], ['A', '你 有 弟弟 吗？', 'Bạn có em trai không?'], ['B', '没有， 我 没有 弟弟。', 'Không, tôi không có em trai.'], ['A', '你 爸爸 做 什么 工作？', 'Bố bạn làm nghề gì?'], ['B', '他 是 老师， 我 妈妈 是 医生。', 'Bố tôi là giáo viên, mẹ tôi là bác sĩ.']],
    hq: [['Người đàn ông có mấy chị gái?', 1, 'Hai', 'Một', 'Không có'], ['Mẹ anh ấy làm nghề gì?', 5, 'Bác sĩ', 'Giáo viên', 'Bài không nói']],
    read: [['我 家 有 六 口 人。', 'Nhà tôi có sáu người.'], ['爸爸 是 医生， 妈妈 是 老师。', 'Bố là bác sĩ, mẹ là giáo viên.'], ['我 有 一 个 哥哥 和 两 个 妹妹。', 'Tôi có một anh trai và hai em gái.'], ['哥哥 二十一 岁， 他 是 学生。', 'Anh trai hai mươi mốt tuổi, anh ấy là học sinh.']],
    rq: [['Người viết có mấy em gái?', 2, 'Hai', 'Một', 'Sáu'], ['Ai 21 tuổi?', 3, 'Anh trai', 'Em gái', 'Người viết']],
  },
  'bai-6': {
    hear: [['A', '你 今天 工作 吗？', 'Hôm nay bạn có làm việc không?'], ['B', '上午 不 工作， 下午 两 点 工作。', 'Buổi sáng không làm, hai giờ chiều mới làm.'], ['A', '现在 几 点？', 'Bây giờ mấy giờ?'], ['B', '现在 十一 点 二十 分。', 'Bây giờ là mười một giờ hai mươi.']],
    hq: [['Mấy giờ người đàn ông làm việc?', 1, 'Hai giờ chiều', 'Hai giờ sáng', 'Mười một giờ'], ['Bây giờ là mấy giờ?', 3, '11:20', '10:20', '12:10']],
    read: [['今天 是 五 月 十 号， 星期六。', 'Hôm nay là ngày 10 tháng 5, thứ Bảy.'], ['今天 上午 我 工作， 下午 不 工作。', 'Sáng nay tôi làm việc, buổi chiều không làm.'], ['现在 是 下午 三 点。', 'Bây giờ là ba giờ chiều.'], ['明天 我 不 工作， 我 很 高兴。', 'Ngày mai tôi không làm việc, tôi rất vui.']],
    rq: [['Hôm nay là ngày nào?', 0, 'Ngày 10 tháng 5', 'Ngày 5 tháng 10', 'Ngày 3 tháng 5'], ['Vì sao người viết vui?', 3, 'Ngày mai không làm việc', 'Hôm nay không làm việc', 'Chiều nay có bạn đến']],
  },
  'bai-7': {
    hear: [['A', '你 想 吃 什么？', 'Bạn muốn ăn gì?'], ['B', '我 想 吃 水果。 你 呢？', 'Tôi muốn ăn hoa quả. Còn bạn?'], ['A', '我 要 米饭 和 菜。', 'Tôi lấy cơm và món ăn.'], ['B', '你 喝 茶 吗？', 'Bạn uống trà không?'], ['A', '不 喝 茶， 我 喝 水。', 'Không uống trà, tôi uống nước.']],
    hq: [['Người đàn ông muốn ăn gì?', 1, 'Hoa quả', 'Cơm', 'Món Trung Quốc'], ['Người phụ nữ uống gì?', 4, 'Nước', 'Trà', 'Không uống gì']],
    read: [['我 家 有 一 个 饭店。', 'Nhà tôi có một nhà hàng.'], ['爸爸 做 菜， 妈妈 做 米饭。', 'Bố nấu món ăn, mẹ nấu cơm.'], ['越南 菜 很 好吃， 中国 菜 也 很 好吃。', 'Món Việt Nam rất ngon, món Trung Quốc cũng rất ngon.'], ['我 今天 想 吃 两 个 苹果。', 'Hôm nay tôi muốn ăn hai quả táo.']],
    rq: [['Ai nấu cơm?', 1, 'Mẹ', 'Bố', 'Người viết'], ['Hôm nay người viết muốn ăn gì?', 3, 'Hai quả táo', 'Món Trung Quốc', 'Cơm']],
  },
  'bai-8': {
    hear: [['A', '这 件 衣服 多少 钱？', 'Cái áo này bao nhiêu tiền?'], ['B', '九十九 块。', 'Chín mươi chín tệ.'], ['A', '太 贵 了！ 那 本 书 呢？', 'Đắt quá! Còn quyển sách kia?'], ['B', '那 本 书 二十 块。', 'Quyển sách kia hai mươi tệ.'], ['A', '好， 我 买 书。', 'Được, tôi mua sách.']],
    hq: [['Cái áo giá bao nhiêu?', 1, '99 tệ', '20 tệ', '900 tệ'], ['Cuối cùng người phụ nữ mua gì?', 4, 'Sách', 'Áo', 'Không mua gì']],
    read: [['今天 我 和 妈妈 买 衣服。', 'Hôm nay tôi và mẹ mua quần áo.'], ['妈妈 买 了 一 件， 三十 块。', 'Mẹ mua một cái, ba mươi tệ.'], ['那 件 九百 块， 太 贵 了！', 'Cái kia chín trăm tệ, đắt quá!'], ['我 买 了 两 本 书。', 'Tôi mua hai quyển sách.']],
    rq: [['Mẹ mua cái áo giá bao nhiêu?', 1, '30 tệ', '900 tệ', '2 tệ'], ['Người viết mua gì?', 3, 'Hai quyển sách', 'Một cái áo', 'Không mua gì']],
  },
  'bai-9': {
    hear: [['A', '你 今天 去 哪儿？', 'Hôm nay bạn đi đâu?'], ['B', '我 今天 去 火车站。', 'Hôm nay tôi ra ga tàu.'], ['A', '你 怎么 去？', 'Bạn đi bằng gì?'], ['B', '我 坐 出租车 去。 你 呢？', 'Tôi đi taxi. Còn bạn?'], ['A', '我 去 医院， 医院 在 学校 前面。', 'Tôi đến bệnh viện, bệnh viện ở trước trường học.']],
    hq: [['Người đàn ông ra ga bằng gì?', 3, 'Taxi', 'Tàu hỏa', 'Bài không nói'], ['Bệnh viện ở đâu?', 4, 'Trước trường học', 'Trước ga tàu', 'Trong trường học']],
    read: [['我 家 在 河内。', 'Nhà tôi ở Hà Nội.'], ['学校 在 我 家 前面， 商店 在 医院 前面。', 'Trường học ở trước nhà tôi, cửa hàng ở trước bệnh viện.'], ['今天 上午 我 去 学校， 下午 去 商店。', 'Sáng nay tôi đến trường, chiều đi cửa hàng.'], ['明天 我 坐 火车 去 上海。', 'Ngày mai tôi đi tàu hỏa đến Thượng Hải.']],
    rq: [['Cái gì ở trước nhà người viết?', 1, 'Trường học', 'Bệnh viện', 'Cửa hàng'], ['Chiều nay người viết đi đâu?', 2, 'Cửa hàng', 'Trường học', 'Thượng Hải']],
  },
  'bai-10': {
    hear: [['A', '明天 天气 好 吗？', 'Ngày mai trời có đẹp không?'], ['B', '不 好， 明天 下雨， 很 冷。', 'Không đẹp, mai mưa, lạnh lắm.'], ['A', '那 我们 看 电影 吧！', 'Vậy mình xem phim đi!'], ['B', '好！ 你 喜欢 看 什么 电影？', 'Được! Bạn thích xem phim gì?'], ['A', '我 喜欢 看 中国 电影。', 'Tôi thích xem phim Trung Quốc.']],
    hq: [['Ngày mai thời tiết thế nào?', 1, 'Mưa và lạnh', 'Nóng', 'Đẹp trời'], ['Ngày mai họ sẽ làm gì?', 2, 'Xem phim', 'Nghe nhạc', 'Đi mua sách']],
    read: [['今天 天气 很 好， 不 冷 也 不 热。', 'Hôm nay trời rất đẹp, không lạnh cũng không nóng.'], ['我 和 朋友 去 商店 买 书。', 'Tôi và bạn đi cửa hàng mua sách.'], ['朋友 喜欢 看 书， 我 喜欢 听 音乐。', 'Bạn tôi thích đọc sách, tôi thích nghe nhạc.'], ['下午 下雨 了， 我们 去 看 电影 了。', 'Buổi chiều trời mưa, chúng tôi đi xem phim.']],
    rq: [['Người viết thích gì?', 2, 'Nghe nhạc', 'Đọc sách', 'Mua sắm'], ['Buổi chiều thời tiết thế nào?', 3, 'Trời mưa', 'Trời nóng', 'Trời đẹp']],
  },
  'bai-11': {
    hear: [['A', '喂， 爸爸， 你 在 做 什么？', 'Alô, bố ơi, bố đang làm gì?'], ['B', '我 在 看 电视。 你 几 点 回 家？', 'Bố đang xem tivi. Mấy giờ con về?'], ['A', '我 六 点 回 家。 妈妈 在 做 什么？', 'Sáu giờ con về. Mẹ đang làm gì ạ?'], ['B', '妈妈 在 打电话。', 'Mẹ đang gọi điện thoại.']],
    hq: [['Người bố đang làm gì?', 1, 'Xem tivi', 'Gọi điện thoại', 'Ngủ'], ['Mấy giờ cô con gái về nhà?', 2, 'Sáu giờ', 'Tám giờ', 'Chín giờ']],
    read: [['我 家 有 狗， 也 有 猫。', 'Nhà tôi có chó, cũng có mèo.'], ['狗 喜欢 看 电视， 猫 喜欢 睡觉。', 'Chó thích xem tivi, mèo thích ngủ.'], ['昨天 我 回 家， 没 看见 猫。', 'Hôm qua tôi về nhà, không thấy mèo.'], ['猫 在 我 的 衣服 里 睡觉！', 'Mèo đang ngủ trong đống quần áo của tôi!']],
    rq: [['Con vật nào thích xem tivi?', 1, 'Chó', 'Mèo', 'Cả hai'], ['Con mèo ở đâu?', 3, 'Trong quần áo', 'Trước tivi', 'Ngoài cửa hàng']],
  },
  'bai-12': {
    hear: [['A', '你 下 个 月 去 哪儿？', 'Tháng sau bạn đi đâu?'], ['B', '我 和 同学 去 北京。', 'Tôi đi Bắc Kinh với bạn cùng lớp.'], ['A', '几 月 几 号 去？', 'Ngày mấy tháng mấy đi?'], ['B', '六 月 二十 号， 我们 坐 火车 去。', 'Ngày 20 tháng 6, chúng tôi đi tàu hỏa.']],
    hq: [['Người đàn ông đi với ai?', 1, 'Bạn cùng lớp', 'Thầy giáo', 'Mẹ'], ['Họ đi ngày nào?', 3, 'Ngày 20 tháng 6', 'Ngày 6 tháng 10', 'Ngày 12 tháng 6']],
    read: [['五 月 十 日， 我们 去 了 北京。', 'Ngày 10 tháng 5, chúng tôi đi Bắc Kinh.'], ['我 的 同学 会 说 汉语， 她 和 北京 人 说话。', 'Bạn cùng lớp tôi biết nói tiếng Trung, bạn ấy nói chuyện với người Bắc Kinh.'], ['学校 后面 有 一 个 饭馆， 菜 很 好吃。', 'Sau trường có một quán ăn, món ăn rất ngon.'], ['我 在 北京 买 了 些 书。', 'Tôi mua ít sách ở Bắc Kinh.']],
    rq: [['Quán ăn ở đâu?', 2, 'Phía sau trường học', 'Phía trước trường học', 'Trong ga tàu'], ['Người viết mua gì ở Bắc Kinh?', 3, 'Sách', 'Quần áo', 'Trà']],
  },
  'bai-13': {
    hear: [['A', '你 明天 几 点 起床？', 'Ngày mai mấy giờ bạn dậy?'], ['B', '五 点 半， 我 要 去 火车站。', 'Năm giờ rưỡi, tôi phải ra ga tàu.'], ['A', '太 早 了！ 你 吃 早饭 吗？', 'Sớm quá! Bạn có ăn sáng không?'], ['B', '我 在 火车站 吃。 你 呢？', 'Tôi ăn ở ga. Còn bạn?'], ['A', '我 明天 休息， 九 点 起床。', 'Mai tôi nghỉ, chín giờ dậy.']],
    hq: [['Ngày mai người đàn ông dậy lúc mấy giờ?', 1, '5 giờ rưỡi', '5 giờ', '9 giờ'], ['Ngày mai ai được nghỉ?', 4, 'Người phụ nữ', 'Người đàn ông', 'Cả hai']],
    read: [['我 早上 六 点 起床， 吃 两 个 苹果。', 'Buổi sáng tôi dậy lúc sáu giờ, ăn hai quả táo.'], ['白天 我 在 医院 工作， 中午 休息 四十 分钟。', 'Ban ngày tôi làm việc ở bệnh viện, buổi trưa nghỉ bốn mươi phút.'], ['晚上 七 点， 我 和 妈妈 吃 晚饭。', 'Bảy giờ tối, tôi và mẹ ăn tối.'], ['我 十一 点 半 睡觉， 太 晚 了！', 'Mười một rưỡi tôi ngủ, muộn quá!']],
    rq: [['Buổi trưa người viết nghỉ bao lâu?', 1, '40 phút', '14 phút', 'Bốn tiếng'], ['Người viết ăn tối với ai?', 2, 'Mẹ', 'Bạn', 'Ăn một mình']],
  },
  'bai-14': {
    hear: [['A', '你 现在 在 哪里？', 'Bây giờ bạn đang ở đâu?'], ['B', '我 在 商店 外边。 你 呢？', 'Tôi ở bên ngoài cửa hàng. Còn bạn?'], ['A', '我 在 里边， 你 来 吧！', 'Tôi ở bên trong, bạn vào đi!'], ['B', '里边 人 多 吗？', 'Bên trong có đông người không?'], ['A', '不 多， 这里 有 椅子。', 'Không đông, ở đây có ghế.']],
    hq: [['Người đàn ông đang ở đâu?', 1, 'Bên ngoài cửa hàng', 'Bên trong cửa hàng', 'Ở nhà'], ['Bên trong cửa hàng thế nào?', 4, 'Không đông, có ghế', 'Rất đông người', 'Không có ghế']],
    read: [['我 家 在 学校 后边。', 'Nhà tôi ở phía sau trường học.'], ['我 家 前面 有 两 个 商店， 一 个 大， 一 个 小。', 'Trước nhà tôi có hai cửa hàng, một cái to, một cái nhỏ.'], ['那个 小 商店 的 东西 很 好， 我 喜欢 去 那里。', 'Cửa hàng nhỏ đó có đồ rất tốt, tôi thích đến đó.'], ['三 天 前， 我 在 那儿 买 了 一 个 杯子。', 'Ba ngày trước, tôi mua một cái cốc ở đó.']],
    rq: [['Người viết thích đến cửa hàng nào?', 2, 'Cửa hàng nhỏ', 'Cửa hàng to', 'Cả hai'], ['Người viết mua cái cốc khi nào?', 3, 'Ba ngày trước', 'Hôm nay', 'Ba tháng trước']],
  },
  'bai-15': {
    hear: [['A', '你 在 书店 买 了 什么？', 'Bạn mua gì ở hiệu sách?'], ['B', '我 买 了 一些 书， 这些 都 很 便宜。', 'Tôi mua mấy quyển sách, những quyển này đều rất rẻ.'], ['A', '多少 钱？', 'Bao nhiêu tiền?'], ['B', '两 本 三十 元。', 'Hai quyển ba mươi tệ.'], ['A', '那 家 书店 在 哪儿？', 'Hiệu sách đó ở đâu?'], ['B', '在 超市 后边。', 'Ở phía sau siêu thị.']],
    hq: [['Hai quyển sách giá bao nhiêu?', 3, '30 tệ', '20 tệ', '13 tệ'], ['Hiệu sách ở đâu?', 5, 'Phía sau siêu thị', 'Phía trước siêu thị', 'Trong siêu thị']],
    read: [['我 家 前边 有 一 家 超市。', 'Phía trước nhà tôi có một siêu thị.'], ['超市 里 有的 东西 贵， 有的 东西 便宜。', 'Trong siêu thị có món đắt, có món rẻ.'], ['今天 那里 的 水果 很 便宜， 我 买 了 一些 苹果。', 'Hôm nay hoa quả ở đó rất rẻ, tôi mua một ít táo.'], ['妈妈 给 了 我 五十 元， 苹果 二十 元。', 'Mẹ đưa tôi năm mươi tệ, táo hết hai mươi tệ.']],
    rq: [['Hôm nay người viết mua gì?', 2, 'Táo', 'Quần áo', 'Sách'], ['Mẹ đưa cho người viết bao nhiêu tiền?', 3, '50 tệ', '20 tệ', '15 tệ']],
  },
  'bai-16': {
    hear: [['A', '你 会 做饭 吗？', 'Bạn có biết nấu ăn không?'], ['B', '会， 我 会 做 面条 和 饺子。', 'Biết, tôi biết làm mì và sủi cảo.'], ['A', '饺子 好吃 吗？', 'Sủi cảo có ngon không?'], ['B', '我 觉得 很 好吃， 你 来 我 家 吃 吧！', 'Tôi thấy rất ngon, bạn đến nhà tôi ăn đi!'], ['A', '我 和 妹妹 都 可以 去 吗？', 'Tôi và em gái đều đến được chứ?'], ['B', '可以！', 'Được chứ!']],
    hq: [['Người đàn ông biết làm món gì?', 1, 'Mì và sủi cảo', 'Bánh bao và trứng', 'Bánh mì'], ['Người phụ nữ muốn đi cùng ai?', 4, 'Em gái', 'Mẹ', 'Bạn cùng lớp']],
    read: [['早上 我 喝 了 一 杯 牛奶， 吃 了 两 个 鸡蛋。', 'Buổi sáng tôi uống một cốc sữa, ăn hai quả trứng.'], ['今天 我 穿 新 衣服， 衣服 有点儿 大。', 'Hôm nay tôi mặc quần áo mới, hơi rộng.'], ['中午 我 和 同学 去 饭馆 吃 面条。', 'Buổi trưa tôi và bạn cùng lớp đi quán ăn mì.'], ['晚上 爸爸 做饭， 我们 都 觉得 很 好吃。', 'Buổi tối bố nấu ăn, cả nhà đều thấy rất ngon.']],
    rq: [['Quần áo mới thế nào?', 1, 'Hơi rộng', 'Hơi chật', 'Hơi đắt'], ['Buổi tối ai nấu ăn?', 3, 'Bố', 'Mẹ', 'Người viết']],
  },
  'bai-17': {
    hear: [['A', '你 儿子 上 小学 吗？', 'Con trai bạn học tiểu học à?'], ['B', '不， 他 是 中学生。 我 女儿 上 小学。', 'Không, cháu là học sinh trung học. Con gái tôi học tiểu học.'], ['A', '他们 几 点 下课？', 'Mấy giờ các cháu tan học?'], ['B', '女儿 四 点 下课， 儿子 五 点 半 下课。', 'Con gái bốn giờ tan học, con trai năm giờ rưỡi.'], ['A', '他们 学 中文 吗？', 'Các cháu có học tiếng Trung không?'], ['B', '学， 他们 喜欢 写 汉字。', 'Có, các cháu thích viết chữ Hán.']],
    hq: [['Con trai của người đàn ông đang học cấp nào?', 1, 'Trung học', 'Tiểu học', 'Đại học'], ['Mấy giờ con gái tan học?', 3, '4 giờ', '5 giờ rưỡi', '4 giờ rưỡi']],
    read: [['我 是 大学生， 在 北京 学 中文。', 'Tôi là sinh viên, học tiếng Trung ở Bắc Kinh.'], ['我们 早上 八 点 上课， 中午 十二 点 下课。', 'Chúng tôi vào học lúc tám giờ sáng, mười hai giờ trưa tan học.'], ['今天 学 第 十 课， 汉字 很 多。', 'Hôm nay học bài 10, có rất nhiều chữ Hán.'], ['下午 没有 课， 我 去 书店 读书。', 'Buổi chiều không có tiết, tôi đi hiệu sách đọc sách.']],
    rq: [['Hôm nay người viết học bài mấy?', 2, 'Bài 10', 'Bài 8', 'Bài 12'], ['Buổi chiều người viết làm gì?', 3, 'Đến hiệu sách đọc sách', 'Lên lớp', 'Về nhà ngủ']],
  },
  'bai-18': {
    hear: [['A', '你 家 有 几 口 人？', 'Nhà bạn có mấy người?'], ['B', '四 口 人。 我 有 一 个 姐姐。', 'Bốn người. Tôi có một chị gái.'], ['A', '你 姐姐 有 孩子 吗？', 'Chị gái bạn có con chưa?'], ['B', '有 两 个， 他们 都 是 小学生。', 'Có hai cháu, đều là học sinh tiểu học.'], ['A', '你 对 他们 好 吗？', 'Bạn có tốt với các cháu không?'], ['B', '很 好， 他们 也 很 喜欢 我。', 'Tốt lắm, các cháu cũng rất thích tôi.']],
    hq: [['Nhà người đàn ông có mấy người?', 1, '4 người', '5 người', '2 người'], ['Con của chị gái đang học cấp nào?', 3, 'Tiểu học', 'Trung học', 'Đại học']],
    read: [['王 女士 是 我 的 中文 老师， 她 对 大家 很 好。', 'Cô Vương là cô giáo tiếng Trung của tôi, cô rất tốt với mọi người.'], ['我 有 很 多 同学， 男 的 女 的 都 有。', 'Tôi có rất nhiều bạn cùng lớp, có cả nam lẫn nữ.'], ['小 李 是 我 的 朋友， 他 的 女朋友 也 是 学生。', 'Tiểu Lý là bạn tôi, bạn gái của bạn ấy cũng là học sinh.'], ['小 李 家 有 一只 很 漂亮 的 狗， 我 喜欢 它。', 'Nhà Tiểu Lý có một con chó rất đẹp, tôi thích nó.']],
    rq: [['Cô Vương là ai?', 0, 'Cô giáo tiếng Trung', 'Bác sĩ', 'Bạn gái của Tiểu Lý'], ['Nhà Tiểu Lý có con vật nào?', 3, 'Chó', 'Mèo', 'Không có con nào']],
  },
  'bai-19': {
    hear: [['A', '你 今天 开车 上班 吗？', 'Hôm nay bạn lái xe đi làm à?'], ['B', '不， 我 坐 出租车。', 'Không, tôi đi taxi.'], ['A', '你 几 点 到 公司？', 'Mấy giờ bạn đến công ty?'], ['B', '八 点 半 到， 上午 有点儿 忙。', 'Tám rưỡi tôi đến, buổi sáng hơi bận.'], ['A', '下班 后 有 事 吗？', 'Tan làm bạn có việc gì không?'], ['B', '没事， 我们 去 吃 饭 吧！', 'Không có việc gì, mình đi ăn đi!']],
    hq: [['Hôm nay người đàn ông đi làm bằng gì?', 1, 'Taxi', 'Tự lái xe', 'Tàu hỏa'], ['Tan làm họ định làm gì?', 5, 'Đi ăn', 'Về nhà ngủ', 'Đi mua sắm']],
    read: [['我 在 一 家 大 公司 工作， 九 点 上班， 六 点 下班。', 'Tôi làm việc ở một công ty lớn, chín giờ vào làm, sáu giờ tan làm.'], ['昨天 我 很 忙， 打 了 八 个 电话。', 'Hôm qua tôi rất bận, gọi tám cuộc điện thoại.'], ['晚上 七 点 半 我 到 家 了， 看 了 一 个 小时 电视。', 'Bảy rưỡi tối tôi về đến nhà, xem tivi một tiếng.'], ['今天 不 上班， 我 在 房间 里 睡觉。', 'Hôm nay không đi làm, tôi ngủ trong phòng.']],
    rq: [['Người viết tan làm lúc mấy giờ?', 0, '6 giờ', '9 giờ', '7 giờ rưỡi'], ['Tối hôm qua người viết xem tivi bao lâu?', 2, 'Một tiếng', 'Nửa tiếng', 'Tám tiếng']],
  },
  'bai-20': {
    hear: [['A', '你 怎么 了？ 生病 了 吗？', 'Bạn sao thế? Ốm à?'], ['B', '对， 我 昨天 没 睡觉。', 'Ừ, hôm qua tôi không ngủ.'], ['A', '你 去 看病 了 吗？', 'Bạn đi khám chưa?'], ['B', '没有， 我 下午 去 医院。', 'Chưa, buổi chiều tôi đến bệnh viện.'], ['A', '你 不要 上班 了， 多 休息。', 'Bạn đừng đi làm nữa, nghỉ nhiều vào.'], ['B', '好， 谢谢 你！', 'Được, cảm ơn bạn!']],
    hq: [['Hôm qua người đàn ông thế nào?', 1, 'Không ngủ', 'Không ăn', 'Không đi làm'], ['Khi nào người đàn ông đến bệnh viện?', 3, 'Buổi chiều', 'Buổi sáng', 'Ngày mai']],
    read: [['我 儿子 生病 了， 今天 没 去 上学。', 'Con trai tôi bị ốm, hôm nay không đi học.'], ['上午 我们 去 看病， 医院 里 有 很 多 人。', 'Buổi sáng chúng tôi đi khám, trong bệnh viện có rất nhiều người.'], ['医生 问 了 他 几 个 问题， 他 都 听见 了。', 'Bác sĩ hỏi cháu mấy câu, câu nào cháu cũng nghe thấy.'], ['现在 他 睡觉 呢， 我 正在 做饭。', 'Bây giờ cháu đang ngủ, tôi đang nấu ăn.']],
    rq: [['Vì sao hôm nay con trai người viết không đi học?', 0, 'Bị ốm', 'Được nghỉ', 'Dậy muộn'], ['Bây giờ con trai người viết đang làm gì?', 3, 'Ngủ', 'Nấu ăn', 'Khám bệnh']],
  },
  'bai-21': {
    hear: [['A', '星期六 你 有 没有 时间？', 'Thứ Bảy bạn có thời gian không?'], ['B', '有， 我 没事。', 'Có, tôi rảnh.'], ['A', '我们 去 看 电影 吧！', 'Mình đi xem phim đi!'], ['B', '好！ 什么 电影？', 'Được! Phim gì?'], ['A', '中国 电影， 我 朋友 说 非常 好看。', 'Phim Trung Quốc, bạn tôi bảo hay lắm.'], ['B', '好， 两 点 电影院 见！', 'Được, hai giờ gặp ở rạp nhé!']],
    hq: [['Thứ Bảy họ định làm gì?', 2, 'Đi xem phim', 'Đi hát', 'Đi mua đồ'], ['Họ hẹn gặp ở đâu?', 5, 'Rạp chiếu phim', 'Trường học', 'Nhà người đàn ông']],
    read: [['昨天 下雨 了， 我们 没 去 外边 玩。', 'Hôm qua trời mưa, chúng tôi không ra ngoài chơi.'], ['我 在 家 听 歌， 还 看 了 电视。', 'Tôi ở nhà nghe bài hát, còn xem cả tivi.'], ['今天 雨 小 了， 我 去 找 小 王 玩。', 'Hôm nay mưa nhỏ lại, tôi đi tìm Tiểu Vương chơi.'], ['他 唱 歌 真 好听！ 我们 唱 了 两 个 小时。', 'Bạn ấy hát hay thật! Chúng tôi hát hai tiếng.']],
    rq: [['Hôm qua người viết làm gì?', 1, 'Ở nhà nghe bài hát, xem tivi', 'Ra ngoài chơi', 'Đi hát với bạn'], ['Hôm nay họ hát bao lâu?', 3, 'Hai tiếng', 'Một tiếng', 'Nửa ngày']],
  },
  'bai-22': {
    hear: [['A', '你们 大学 大 不 大？', 'Trường đại học của bạn có lớn không?'], ['B', '很 大， 有 八 千 个 学生。', 'Rất lớn, có tám nghìn sinh viên.'], ['A', '有 越南 学生 吗？', 'Có sinh viên Việt Nam không?'], ['B', '有 三 百 个。 今年 来 了 五十 个。', 'Có ba trăm người. Năm nay có thêm năm mươi người đến.'], ['A', '你 明年 做 什么？', 'Sang năm bạn làm gì?'], ['B', '明年 我 回 国 工作。', 'Sang năm tôi về nước làm việc.']],
    hq: [['Trường có bao nhiêu sinh viên Việt Nam?', 3, '300', '50', '8.000'], ['Sang năm người đàn ông làm gì?', 5, 'Về nước làm việc', 'Học đại học', 'Ở lại Trung Quốc']],
    read: [['我 去年 来 上海 工作， 今年 二十一 岁。', 'Năm ngoái tôi đến Thượng Hải làm việc, năm nay hai mươi mốt tuổi.'], ['我们 公司 有 两 百 个 人， 一半 是 中国 人。', 'Công ty tôi có hai trăm người, một nửa là người Trung Quốc.'], ['星期天 我 不 上班， 去 书店 买 书。', 'Chủ nhật tôi không đi làm, đi hiệu sách mua sách.'], ['那儿 的 书 有的 三十 元， 有的 一 百 元。', 'Sách ở đó có quyển ba mươi tệ, có quyển một trăm tệ.']],
    rq: [['Công ty có bao nhiêu người Trung Quốc?', 1, '100', '200', '50'], ['Chủ nhật người viết làm gì?', 2, 'Đi hiệu sách', 'Đi làm', 'Về nước']],
  },
});

/* Bài xếp câu: trật tự đúng khác mà quy tắc chung trong core.js không suy ra được. Đủ các chữ của câu mẫu, cùng nghĩa với lời dịch.
 * Gồm: đưa thứ đang nói tới (cái này, cái của ai, món gì mấy phần) lên đầu câu, hỏi 有…没有, 去 đứng sau việc định làm.
 * Không gồm câu khác nghĩa hoặc nhấn khác lời dịch, như 我去北京坐火车 (đi Bắc Kinh để đi tàu), 面条我想吃 (mì thì tôi muốn ăn, thứ khác thì không). */
TT.ORDERS = {
  '认识 你 我 也 很 高兴': ['我 也 很 高兴 认识 你', '我 认识 你 也 很 高兴'], '这个 字 怎么 读': ['怎么 读 这个 字'],
  // bài 13
  '你 想 去 哪儿 吃 午饭': ['午饭 你 想 去 哪儿 吃'], '今天 我 起床 很 早': ['今天 我 很 早 起床'], '你 今天 起床 很 早': ['你 今天 很 早 起床'],
  '我们 在 上午 十 点 休息': ['在 上午 十 点 我们 休息', '上午 我们 在 十 点 休息', '我们 上午 在 十 点 休息'],
  // bài 14
  '请 坐 这儿': ['这儿 请 坐'],
  // bài 15
  '我 买 了 一些 水果': ['水果 我 买 了 一些'], '你 想 买 哪些': ['哪些 你 想 买'], '你 喜欢 哪些 衣服': ['哪些 衣服 你 喜欢'],
  // bài 16
  '我 要 两 个 包子': ['包子 我 要 两 个'], '我 要 一 杯 茶': ['茶 我 要 一 杯'], '他 喝 了 两 杯 牛奶': ['牛奶 他 喝 了 两 杯'],
  '你 吃 饭 了 吗': ['你 饭 吃 了 吗', '饭 你 吃 了 吗'], '我 觉得 中国 菜 很 好吃': ['中国 菜 我 觉得 很 好吃'], '我 可以 坐 这儿 吗': ['这儿 我 可以 坐 吗'],
  '我 可以 吃 这个 苹果 吗': ['这个 苹果 我 可以 吃 吗'], '你 可以 穿 我 的 衣服': ['我 的 衣服 你 可以 穿'], '我 看 一下 你 的 书': ['你 的 书 我 看 一下'],
  // bài 17
  '我 会 说 一点儿 中文': ['中文 我 会 说 一点儿', '我 中文 会 说 一点儿'], '你 会 写 多少 汉字': ['汉字 你 会 写 多少'],
  '这个 汉字 怎么 写': ['怎么 写 这个 汉字'], '第 三 个 汉字 怎么 读': ['怎么 读 第 三 个 汉字'],
  // bài 18
  '你 有 几 个 孩子': ['孩子 你 有 几 个'], '大家 都 认识 王 老师': ['王 老师 大家 都 认识'], '大家 都 喜欢 她': ['她 大家 都 喜欢'], '我 和 妹妹 都 不 喝 茶': ['茶 我 和 妹妹 都 不 喝'], '她 有 一 个 很 漂亮 的 女儿': ['她 有 很 漂亮 的 一 个 女儿'], '那 是 一 家 很 贵 的 饭店': ['那 是 很 贵 的 一 家 饭店'],
  // bài 19
  '我 买 了 一 个 新 手机': ['新 手机 我 买 了 一 个'],
  // bài 20
  '我 妈妈 的 病 好 了': ['我 的 妈妈 病 好 了'], '你 知道 他 住 在 哪儿 吗': ['他 住 在 哪儿 你 知道 吗', '他 在 哪儿 住 你 知道 吗'],
  '我们 去 吃 饭 吧': ['我们 吃 饭 去 吧'], '不要 喝 太 多 茶': ['茶 不要 喝 太 多'], '你 去 看病 了 吗': ['你 看病 去 了 吗'],
  // bài 21
  '你 去 不 去 电影院': ['电影院 你 去 不 去'], '你 有 没有 时间': ['你 有 时间 没有'], '星期六 你 有 没有 时间': ['星期六 你 有 时间 没有'], '我们 去 看 电影 吧': ['我们 看 电影 去 吧'],
  // bài 22
  '我们 下 了 课 去 玩': ['下 了 课 我们 去 玩'],
  // HSK 2
  '这 件 事情 我 已经 知道 了': ['我 已经 知道 这 件 事情 了'], '第一 题 我 不 懂': ['我 不 懂 第一 题'],
  // hsk2-1
  '我 买 了 一包 茶': ['茶 我 买 了 一包'],
  '两包 牛奶 多少 钱': ['牛奶 两包 多少 钱', '牛奶 多少 钱 两包', '多少 钱 两包 牛奶'],
  // hsk2-3
  '我 有 几 本 书': ['书 我 有 几 本'],
  '她 认识 几 个 医生': ['医生 她 认识 几 个'],
  // hsk2-5
  '我 送 给 妈妈 一 本 书': ['我 送 一 本 书 给 妈妈'],
  '他 卖 给 我 一 个 手机': ['他 卖 一 个 手机 给 我'],
  // hsk2-6
  '你 为什么 每天 走路 上班': ['为什么 你 每天 走路 上班', '你 每天 为什么 走路 上班', '每天 你 为什么 走路 上班', '为什么 每天 你 走路 上班', '你 为什么 每天 上班 走路', '你 每天 上班 为什么 走路'],
  '为什么 他 没 来': ['他 为什么 没 来'],
  '我们 从 这边 去 学校': ['从 这边 我们 去 学校'],
  // hsk2-11
  '他 在 北京 住 了 三 年 多': ['在 北京 他 住 了 三 年 多', '他 住 在 北京 三 年 多 了'],
  '那 位 老师 买 了 一 条 裤子': ['裤子 那 位 老师 买 了 一 条'],
  '我们 要 两 间 房间': ['房间 我们 要 两 间', '两 间 房间 我们 要'],
  // hsk2-12
  '我 喜欢 茶 跟 牛奶': ['我 喜欢 牛奶 跟 茶', '茶 跟 牛奶 我 喜欢', '牛奶 跟 茶 我 喜欢'],
  '爸爸 跟 妈妈 都 很 忙': ['妈妈 跟 爸爸 都 很 忙'],
  // hsk2-13
  '你 看看 这个 题': ['这个 题 你 看看'],
  '老师 说 的 话 我 听 懂 了': ['我 听 懂 老师 说 的 话 了', '我 听 懂 了 老师 说 的 话'],
  '这个 字 我 写 错 了': ['我 写 错 这个 字 了', '我 写 错 了 这个 字', '我 这个 字 写 错 了'],
  '他 学 会 开车 了': ['他 学 会 了 开车', '开车 他 学 会 了', '他 开车 学 会 了'],
  '我 看 完 那 本 书 了': ['我 看 完 了 那 本 书', '那 本 书 我 看 完 了', '我 那 本 书 看 完 了'],
  // hsk2-17
  '妈妈 一 个 星期 去 两 次 超市': ['一 个 星期 妈妈 去 两 次 超市', '妈妈 一 个 星期 去 超市 两 次', '一 个 星期 妈妈 去 超市 两 次', '妈妈 去 超市 一 个 星期 两 次', '超市 妈妈 一 个 星期 去 两 次'],
  '我 比 他 走 得 快': ['我 走 得 比 他 快'],
  '我 走 得 比 他 快': ['我 比 他 走 得 快'],
  '姐姐 唱 得 比 我 好': ['姐姐 比 我 唱 得 好'],
  // hsk2-18
  '这 是 谁 的 笔': ['这 笔 是 谁 的'],
  '他 喜欢 白色 的 车': ['白色 的 车 他 喜欢'],
  '妈妈 买 了 一 条 红色 的 裙子': ['红色 的 裙子 妈妈 买 了 一 条'],
  '我 不 喜欢 绿色': ['绿色 我 不 喜欢'],
  '请 大家 打开 书': ['大家 请 打开 书'],
  '这 是 她 自己 的 笔': ['这 笔 是 她 自己 的'],
  '大家 都 带 笔 了 吗': ['大家 都 带 了 笔 吗', '大家 笔 都 带 了 吗', '笔 大家 都 带 了 吗'],
  // hsk2-19
  '他 拿 来 了 两 个 杯子': ['他 拿 了 两 个 杯子 来', '他 拿 两 个 杯子 来 了', '杯子 他 拿 来 了 两 个'],
  '饭 做 好 了': ['做 好 饭 了'],
  // hsk2-20
  '门票 五十 块 一 张': ['一 张 门票 五十 块', '五十 块 一 张 门票'],
  '我 一 到 家 就 给 你 打电话': ['一 到 家 我 就 给 你 打电话'],
  '他 一 下班 就 回 家': ['一 下班 他 就 回 家'],
  '我们 买 了 门票 就 进去': ['买 了 门票 我们 就 进去'],
  // hsk2-21
  '他 从 楼上 走 下来 了': ['从 楼上 他 走 下来 了'],
  // hsk2-22
  '我 经常 自己 做饭': ['我 自己 经常 做饭'],
  '孩子 们 在 外面 玩 球': ['外面 孩子 们 在 玩 球'],
  '我 忘 了 他 的 名字': ['他 的 名字 我 忘 了'], '他 高兴 地 回答 了 老师 的 问题': ['他 高兴 地 回答 老师 的 问题 了', '老师 的 问题 他 高兴 地 回答 了'],
  '她 慢慢 地 走 进 教室': ['慢慢 地 她 走 进 教室'],
  '这个 篮球 比 那个 贵 一点儿': ['这个 比 那个 篮球 贵 一点儿'],
  '你 早上 跑 还是 晚上 跑': ['你 晚上 跑 还是 早上 跑'],
  // hsk2-23
  '我 小时候 住 在 河内': ['小时候 我 住 在 河内'],
  '今年 你 在 哪儿 过年': ['你 今年 过年 在 哪儿', '今年 过年 你 在 哪儿'],
  '今天 怎么 这么 冷': ['怎么 今天 这么 冷'],
  '我 给 妈妈 买 了 花': ['我 买 了 花 给 妈妈', '花 我 给 妈妈 买 了', '我 给 妈妈 买 花 了', '我 买 花 给 妈妈 了'],
  '奶奶 给 我们 做 了 很 多 菜': ['奶奶 做 了 很 多 菜 给 我们'],
  '你 给 奶奶 买 什么 了': ['给 奶奶 你 买 什么 了', '你 给 奶奶 买 了 什么', '给 奶奶 你 买 了 什么', '你 买 了 什么 给 奶奶'], '你 花 了 多少 钱': ['你 花 多少 钱 了'],
  '你 小时候 在 哪儿 过年': ['小时候 你 在 哪儿 过年', '你 小时候 过年 在 哪儿', '小时候 过年 你 在 哪儿'],
  '过年 时 你们 做 什么': ['你们 过年 时 做 什么'],
  // hsk2-24
  '她 吃 了 一 个 红红 的 苹果': ['红红 的 苹果 她 吃 了 一 个'],
  '她 高高兴兴 地 回 家 了': ['高高兴兴 地 她 回 家 了'],
  // hsk3-1
  '请 看 一下 名单': ['名单 请 看 一下'],
  // hsk3-31
  '他 刚刚 给 我 打 了 电话': ['刚刚 他 给 我 打 了 电话'], '我 好久 没 看 电影 了': ['电影 我 好久 没 看 了'], '我 弟弟 后年 大学 毕业': ['后年 我 弟弟 大学 毕业', '我 弟弟 大学 后年 毕业'],
  '后天 是 妈妈 的 生日': ['妈妈 的 生日 是 后天'], '我 平时 七 点 起床': ['平时 我 七 点 起床'], '我 跟 老 王 是 同事': ['老 王 跟 我 是 同事'],
  // hsk3-32
  '孩子 们 都 爱 吃 冰激凌': ['冰激凌 孩子 们 都 爱 吃'], '你 尝 一下 这个 菜': ['这个 菜 你 尝 一下'], '桌子 上 有 好多 水果': ['水果 桌子 上 有 好多'], '冰箱 里 有 矿泉水': ['矿泉水 冰箱 里 有'], '请 给 我 一 个 勺子': ['勺子 请 给 我 一 个'],
  '我们 点 了 三 盘 菜': ['菜 我们 点 了 三 盘'], '他 吃 了 两 碗 面条': ['面条 他 吃 了 两 碗'], '冰箱 里 一 个 鸡蛋 也 没有': ['鸡蛋 冰箱 里 一 个 也 没有'], '他 一 杯 酒 都 不 喝': ['酒 他 一 杯 都 不 喝'], '我 一 次 也 没 去 过': ['一 次 我 也 没 去 过'], '你 喝 酒 还是 喝 矿泉水': ['你 喝 矿泉水 还是 喝 酒'],
  // hsk3-33
  '你 还 要 别的 吗': ['别的 你 还 要 吗'], '这 两 个 箱子 大小 一样': ['这 两 个 箱子 一样 大小'], '这 条 裤子 你 穿 很 合适': ['你 穿 这 条 裤子 很 合适'], '她 喜欢 黄色 的 花': ['黄色 的 花 她 喜欢'],
  '一 斤 苹果 五 块 八 毛': ['苹果 一 斤 五 块 八 毛', '苹果 五 块 八 毛 一 斤', '五 块 八 毛 一 斤 苹果'], '我 想 看看 别的 颜色': ['别的 颜色 我 想 看看'], '今天 没有 别的 事': ['别的 事 今天 没有'], '这 条 裤子 不 长 不 短': ['这 条 裤子 不 短 不 长'], '那 这 件 蓝 的 呢': ['那 蓝 的 这 件 呢'],
  // hsk3-34
  '昨天 就 我 一 个 人 在 家': ['就 我 一 个 人 昨天 在 家', '昨天 在 家 就 我 一 个 人'],
  // hsk3-35
  '我们 班级 有 三十 个 学生': ['学生 我们 班级 有 三十 个'], '今天 有 四 节 课': ['课 今天 有 四 节'], '他 只 说 了 一 句 话': ['话 他 只 说 了 一 句'], '请 大家 读 课文': ['大家 请 读 课文'], '她 每天 练 汉字': ['汉字 她 每天 练'], '你 到 家 告诉 我 一 声': ['到 家 你 告诉 我 一 声'],
  '我 忘 了 带 课本': ['课本 我 忘 了 带', '我 课本 忘 了 带', '我 忘 带 课本 了', '课本 我 忘 带 了', '我 课本 忘 带 了'], '教室 里 有 二十 把 椅子': ['椅子 教室 里 有 二十 把'], '爷爷 家 有 三 头 牛': ['牛 爷爷 家 有 三 头'],
  '这 课 课文 我 读 了 三 遍': ['我 读 了 三 遍 这 课 课文', '我 读 了 这 课 课文 三 遍', '我 这 课 课文 读 了 三 遍', '这 课 我 读 了 三 遍 课文'], '北京 我 去 过 两 回': ['我 去 过 两 回 北京', '我 去 过 北京 两 回', '我 北京 去 过 两 回'],
  '他 喝 了 一 口 水': ['水 他 喝 了 一 口'], '他 天天 坐 地铁 上班': ['天天 他 坐 地铁 上班', '他 天天 上班 坐 地铁'], '请 大家 一 个 一 个 地 进来': ['大家 请 一 个 一 个 地 进来'], '这些 词 我 都 记 住 了': ['我 这些 词 都 记 住 了', '我 都 记 住 了 这些 词', '我 都 记 住 这些 词 了'],
  '我 找 到 笔记 了': ['笔记 我 找 到 了', '我 找 到 了 笔记', '我 笔记 找 到 了'], '昨天 的 笔记 你 写 了 吗': ['你 写 了 昨天 的 笔记 吗', '你 昨天 的 笔记 写 了 吗', '你 写 昨天 的 笔记 了 吗'],
  // hsk3-36
  '这个 难题 我 不 会 做': ['我 不 会 做 这个 难题', '我 这个 难题 不 会 做'], '那个 女生 是 谁': ['谁 是 那个 女生'], '你 会 说 几 种 外语': ['外语 你 会 说 几 种'], '这个 学期 我 很 忙': ['我 这个 学期 很 忙'], '他们 是 去年 结 的 婚': ['他们 是 去年 结 婚 的'],
  '我们 留学生 都 住 在 校园 里': ['我们 留学生 都 在 校园 里 住'], '学 语言 要 多 听 多 说': ['学 语言 要 多 说 多 听'], '你们 班 有 多少 留学生': ['留学生 你们 班 有 多少'],
  // hsk3-37
  '这 次 比赛 他 得分 最 多': ['他 这 次 比赛 得分 最 多'], '他 每天 坚持 跑步': ['他 坚持 每天 跑步'], '她 周末 常常 打 网球': ['她 常常 周末 打 网球'], '你 会 打 羽毛球 吗': ['羽毛球 你 会 打 吗'], '昨天 你 去 体育馆 了 吗': ['昨天 你 去 了 体育馆 吗', '体育馆 你 昨天 去 了 吗'],
  // hsk3-38
  '我 不 怕 狗': ['狗 我 不 怕'], '大家 都 喜爱 熊猫': ['熊猫 大家 都 喜爱'], '他 养 了 一只 狗': ['狗 他 养 了 一只'], '盘子 里 少 了 一 个 包子': ['包子 盘子 里 少 了 一 个'], '你 女儿 最 喜欢 什么 动物': ['什么 动物 你 女儿 最 喜欢'], '她 不 怕 大 动物 吗': ['大 动物 她 不 怕 吗'],
  // hsk3-39
  '河内 四季 都 有 花': ['四季 河内 都 有 花', '花 河内 四季 都 有'], '这个 相机 是 谁 的': ['这个 是 谁 的 相机'], '请 帮 我们 照 一 张 照片': ['照片 请 帮 我们 照 一 张'], '你 看起来 很 累': ['看起来 你 很 累'], '爷爷 看上去 很 年轻': ['看上去 爷爷 很 年轻'], '到 了 春天 就 开花': ['春天 到 了 就 开花'],
  '我 看 了 照片 就 想 去': ['看 了 照片 我 就 想 去', '照片 我 看 了 就 想 去'], '吃 了 药 舒服 多 了': ['药 吃 了 舒服 多 了'], '四季 的 颜色 是 不 一样 的': ['四季 的 颜色 不 是 一样 的'],
  // hsk3-40
  '晚上 一 个 人 走路 不 安全': ['一 个 人 晚上 走路 不 安全'], '你 走 错 方向 了': ['你 走 错 了 方向', '方向 你 走 错 了', '你 方向 走 错 了'], '到 了 路口 往 左 走': ['路口 到 了 往 左 走'], '我 得 先 回 家': ['我 先 得 回 家'], '经理 向 客户 介绍 了 新 产品': ['新 产品 经理 向 客户 介绍 了'], '该 你 说 了': ['你 该 说 了'],
};
