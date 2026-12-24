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
});
