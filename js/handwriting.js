/* HSK 3.0, bảng chữ viết tay trang in 374. STT theo đề cương, nhóm theo cột
 * “lịch thử sau đổi” của independent-review/viet100.tsv tại ebe2294.
 * Âm và nghĩa theo mẫu. Với chữ lặp, ô đích là lần xuất hiện đầu tiên. */
{
  const TT = globalThis.TT;
  // Chữ, âm, nghĩa, mẫu, âm từng tiếng, nhóm luyện.
  const rows = [
    ["爱", "ài", "yêu", "我爱你。", "wǒ ài nǐ", 1],
    ["八", "bā", "tám", "八个人", "bā gè rén", 1],
    ["爸", "bà", "bố", "我爸爸", "wǒ bà ba", 1],
    ["百", "bǎi", "trăm", "一百块钱", "yì bǎi kuài qián", 1],
    ["半", "bàn", "nửa", "八点半", "bā diǎn bàn", 2],
    ["比", "bǐ", "so với", "他比我高。", "tā bǐ wǒ gāo", 17],
    ["边", "biān", "bên", "左边", "zuǒ bian", 14],
    ["不", "bù", "không", "我不喝茶。", "wǒ bù hē chá", 2],
    ["茶", "chá", "trà", "一杯茶", "yì bēi chá", 5],
    ["打", "dǎ", "chơi bóng", "打篮球", "dǎ lán qiú", 22],
    ["大", "dà", "lớn", "一个大苹果", "yí gè dà píng guǒ", 3],
    ["地", "de", "trợ từ nối trạng ngữ", "慢慢地走", "màn màn de zǒu", 22],
    ["的", "de", "của", "我的书", "wǒ de shū", 4],
    ["点", "diǎn", "giờ", "八点", "bā diǎn", 4],
    ["对", "duì", "đúng", "你说得对。", "nǐ shuō de duì", 17],
    ["多", "duō", "nhiều", "很多书", "hěn duō shū", 4],
    ["儿", "ér", "con trai", "儿子", "ér zi", 3],
    ["二", "èr", "hai", "二十", "èr shí", 5],
    ["分", "fēn", "phút", "八点十分", "bā diǎn shí fēn", 5],
    ["哥", "gē", "anh trai", "我哥哥", "wǒ gē ge", 5],
    ["个", "gè", "cái", "两个苹果", "liǎng gè píng guǒ", 6],
    ["工", "gōng", "công việc trong 工作", "工作", "gōng zuò", 6],
    ["口", "kǒu", "người trong gia đình", "三口人", "sān kǒu rén", 6],
    ["国", "guó", "nước", "中国", "Zhōng guó", 6],
    ["过", "guo", "từng", "去过中国", "qù guo Zhōng guó", 10],
    ["还", "hái", "vẫn", "他还在家。", "tā hái zài jiā", 7],
    ["汉", "hàn", "Hán", "汉字", "hàn zì", 7],
    ["好", "hǎo", "tốt", "很好", "hěn hǎo", 7],
    ["和", "hé", "và", "我和你", "wǒ hé nǐ", 7],
    ["很", "hěn", "rất", "很高", "hěn gāo", 16],
    ["后", "hòu", "sau", "后面", "hòu miàn", 8],
    ["会", "huì", "biết làm", "我会写字。", "wǒ huì xiě zì", 8],
    ["几", "jǐ", "mấy", "几个孩子", "jǐ gè hái zi", 8],
    ["家", "jiā", "nhà", "我家", "wǒ jiā", 9],
    ["间", "jiān", "lượng từ cho phòng", "一间教室", "yì jiān jiào shì", 13],
    ["叫", "jiào", "tên là", "我叫李华。", "wǒ jiào Lǐ Huá", 9],
    ["姐", "jiě", "chị gái", "我姐姐", "wǒ jiě jie", 9],
    ["今", "jīn", "nay", "今天", "jīn tiān", 6],
    ["男", "nán", "nam", "男同学", "nán tóng xué", 10],
    ["九", "jiǔ", "chín", "九点", "jiǔ diǎn", 10],
    ["可", "kě", "có thể trong 可以", "可以", "kě yǐ", 10],
    ["来", "lái", "đến", "来我家", "lái wǒ jiā", 11],
    ["了", "le", "đánh dấu việc đã xảy ra", "买了一本书", "mǎi le yì běn shū", 11],
    ["两", "liǎng", "hai", "两个朋友", "liǎng gè péng you", 11],
    ["六", "liù", "sáu", "六点", "liù diǎn", 11],
    ["妈", "mā", "mẹ", "我妈妈", "wǒ mā ma", 12],
    ["吗", "ma", "trợ từ nghi vấn", "你好吗？", "nǐ hǎo ma", 12],
    ["么", "me", "âm cuối trong 什么", "什么", "shén me", 12],
    ["没", "méi", "không", "没有", "méi yǒu", 12],
    ["们", "men", "hậu tố số nhiều", "我们", "wǒ men", 12],
    ["名", "míng", "tên", "名字", "míng zi", 9],
    ["那", "nà", "kia", "那本书", "nà běn shū", 13],
    ["你", "nǐ", "bạn", "你好！", "nǐ hǎo", 13],
    ["年", "nián", "năm", "今年", "jīn nián", 13],
    ["七", "qī", "bảy", "七天", "qī tiān", 2],
    ["去", "qù", "đi", "去学校", "qù xué xiào", 14],
    ["人", "rén", "người", "一个人", "yí gè rén", 14],
    ["日", "rì", "ngày", "星期日", "xīng qī rì", 14],
    ["三", "sān", "ba", "三本书", "sān běn shū", 15],
    ["少", "shǎo", "ít", "人很少。", "rén hěn shǎo", 15],
    ["上", "shàng", "lên", "上楼", "shàng lóu", 21],
    ["什", "shén", "gì trong 什么", "什么", "shén me", 15],
    ["生", "shēng", "người học trong 学生", "学生", "xué shēng", 16],
    ["十", "shí", "mười", "十分钟", "shí fēn zhōng", 8],
    ["时", "shí", "thời gian", "时间", "shí jiān", 16],
    ["是", "shì", "là", "他是老师。", "tā shì lǎo shī", 16],
    ["书", "shū", "sách", "一本书", "yì běn shū", 2],
    ["说", "shuō", "nói", "说汉语", "shuō hàn yǔ", 4],
    ["四", "sì", "bốn", "四月", "sì yuè", 17],
    ["岁", "suì", "tuổi", "八岁", "bā suì", 17],
    ["他", "tā", "anh ấy", "他是我哥哥。", "tā shì wǒ gē ge", 18],
    ["她", "tā", "cô ấy", "她是我姐姐。", "tā shì wǒ jiě jie", 18],
    ["天", "tiān", "ngày", "三天", "sān tiān", 18],
    ["同", "tóng", "cùng lớp trong 同学", "同学", "tóng xué", 18],
    ["为", "wèi", "vì ai đó", "为你工作", "wèi nǐ gōng zuò", 18],
    ["文", "wén", "ngôn ngữ", "中文", "zhōng wén", 19],
    ["我", "wǒ", "tôi", "我很好。", "wǒ hěn hǎo", 19],
    ["五", "wǔ", "năm", "五个人", "wǔ gè rén", 19],
    ["午", "wǔ", "buổi trưa", "中午", "zhōng wǔ", 19],
    ["习", "xí", "học tập", "学习", "xué xí", 20],
    ["下", "xià", "xuống", "下楼", "xià lóu", 21],
    ["小", "xiǎo", "nhỏ", "小猫", "xiǎo māo", 20],
    ["现", "xiàn", "hiện tại trong 现在", "现在", "xiàn zài", 20],
    ["写", "xiě", "viết", "写汉字", "xiě hàn zì", 15],
    ["学", "xué", "học", "学中文", "xué zhōng wén", 20],
    ["要", "yào", "muốn", "我要喝水。", "wǒ yào hē shuǐ", 21],
    ["也", "yě", "cũng", "我也去。", "wǒ yě qù", 21],
    ["一", "yī", "một hoặc số một", "十一", "shí yī", 3],
    ["以", "yǐ", "âm sau trong 可以", "可以", "kě yǐ", 3],
    ["有", "yǒu", "có", "我有书。", "wǒ yǒu shū", 22],
    ["语", "yǔ", "ngôn ngữ", "汉语", "hàn yǔ", 22],
    ["月", "yuè", "tháng", "三月", "sān yuè", 23],
    ["在", "zài", "ở", "我在家。", "wǒ zài jiā", 23],
    ["长", "cháng", "dài", "这条路很长。", "zhè tiáo lù hěn cháng", 23],
    ["这", "zhè", "này", "这个人", "zhè ge rén", 23],
    ["中", "zhōng", "giữa ngày", "中午", "zhōng wǔ", 24],
    ["子", "zi", "con trai trong 儿子", "儿子", "ér zi", 24],
    ["女", "nǚ", "nữ", "女医生", "nǚ yī shēng", 24],
    ["字", "zì", "chữ", "写字", "xiě zì", 24],
    ["作", "zuò", "làm trong 工作", "工作", "gōng zuò", 24],
  ];
  TT.HANZI = Object.fromEntries(rows.map(([zh, py, vi, cue, sound, group], i) =>
    [zh, { zh, py, cuePy: zh === '边' ? 'bian' : py, vi, cue, sound, group, no: i + 1, pos: cue.indexOf(zh) }]));
  TT.writeOrder = Object.values(TT.HANZI).sort((a, b) => a.group - b.group);

  // Chỉ tính ngày đã viết tay. Gõ và tự đánh giá có số đếm riêng.
  TT.writeStats = state => {
    const stats = Object.fromEntries(rows.map(([zh]) => [zh, { trace: 0, free: 0, ime: 0, self: 0, days: 0 }]));
    const events = Object.entries(state.writing || {}).sort(([i, a], [j, b]) =>
      a.day.localeCompare(b.day) || a.at - b.at || i.localeCompare(j));
    for (const [, x] of events) {
      const s = stats[x.zh];
      s[x.mode]++;
      if (x.mode === 'ime') { if (x.ok) s.typed = (s.typed || 0) + 1; continue; }
      if (x.self !== undefined) { s.self++; s.lastSelf = x.self; }
      if (s.last !== x.day) {
        s.days++;
        s.previous = s.series || 0;
      }
      // Chỉ lượt cuối của mỗi ngày quyết định lịch. Chưa tự đánh giá thì hẹn ngày mai.
      s.series = (x.ok || x.self) ? s.previous + 1 : 0;
      s.last = x.day;
      s.due = TT.addDays(x.day, [1, 1, 3, 7][Math.min(s.series, 3)]);
    }
    return stats;
  };
}
