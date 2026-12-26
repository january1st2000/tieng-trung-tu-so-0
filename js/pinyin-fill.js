/* HSK 2, luyện câu 56–60. Mỗi chữ đích là một mã ổn định. Dấu □ giữ vị trí
 * và vẫn có âm tương ứng. Không dùng âm mặc định của từ điển để chấm. */
{
  const TT = globalThis.TT;
  // Đáp án, câu có một chỗ trống, pinyin từng tiếng, bản dịch, giải thích.
  const rows = [
    ['爱','我□喝茶。','wǒ ài hē chá','Tôi thích uống trà.','爱 đứng trước 喝茶 để diễn tả sở thích.'],
    ['八','现在是□点。','xiàn zài shì bā diǎn','Bây giờ là tám giờ.','八 là số tám, đứng trước 点 để chỉ giờ.'],
    ['爸','我□是老师。','wǒ bà shì lǎo shī','Bố tôi là giáo viên.','我爸 là cách gọi thân mật, nghĩa là bố tôi.'],
    ['百','这本书一□元。','zhè běn shū yì bǎi yuán','Quyển sách này giá một trăm tệ.','一百 là một trăm. Âm bǎi trong số tiền viết là 百.'],
    ['半','我七点□起床。','wǒ qī diǎn bàn qǐ chuáng','Tôi dậy lúc bảy giờ rưỡi.','半 sau 点 thêm nửa giờ vào giờ đã nêu.'],

    ['比','哥哥□我高。','gē ge bǐ wǒ gāo','Anh trai cao hơn tôi.','Dùng 比 để so sánh chiều cao của hai người.'],
    ['边','学校在左□。','xué xiào zài zuǒ biān','Trường ở bên trái.','左边 là bên trái, đối ứng với 右边.'],
    ['不','我□喝咖啡。','wǒ bù hē kā fēi','Tôi không uống cà phê.','不 đứng trước động từ 喝 để phủ định.'],
    ['茶','请喝一杯□。','qǐng hē yì bēi chá','Mời bạn uống một tách trà.','一杯茶 là một tách trà. Chữ 茶 có 艹 ở phía trên.'],
    ['打','我想□篮球。','wǒ xiǎng dǎ lán qiú','Tôi muốn chơi bóng rổ.','Động từ đi với 篮球 là 打, có bộ tay 扌.'],

    ['大','我家有一只□狗。','wǒ jiā yǒu yì zhī dà gǒu','Nhà tôi có một con chó lớn.','大 bổ nghĩa cho 狗 và chỉ kích thước.'],
    ['地','他慢慢□走。','tā màn màn de zǒu','Anh ấy đi chậm rãi.','地 đọc nhẹ là de khi nối trạng ngữ 慢慢 với động từ 走.'],
    ['的','这是我□书。','zhè shì wǒ de shū','Đây là sách của tôi.','的 nối người sở hữu 我 với danh từ 书.'],
    ['点','你几□下班？','nǐ jǐ diǎn xià bān','Bạn tan làm lúc mấy giờ?','几点 là cách hỏi giờ. 点 đứng sau 几.'],
    ['对','你说得□。','nǐ shuō de duì','Bạn nói đúng.','对 sau 得 nhận xét điều vừa nói là đúng.'],

    ['多','这个苹果□少钱？','zhè ge píng guǒ duō shao qián','Quả táo này bao nhiêu tiền?','多少 đứng trước 钱 để hỏi giá.'],
    ['儿','他是我的□子。','tā shì wǒ de ér zi','Cậu ấy là con trai tôi.','儿 trong 儿子 là một âm tiết riêng, đọc ér.'],
    ['二','今天是星期□。','jīn tiān shì xīng qī èr','Hôm nay là thứ Ba.','Tên ngày 星期二 dùng 二, không dùng 两.'],
    ['分','现在八点十□。','xiàn zài bā diǎn shí fēn','Bây giờ là tám giờ mười phút.','分 đứng sau số phút, còn 点 đứng sau số giờ.'],
    ['哥','我□在北京工作。','wǒ gē zài Běi jīng gōng zuò','Anh trai tôi làm việc ở Bắc Kinh.','我哥 là cách gọi ngắn của 我哥哥.'],

    ['个','我买了三□苹果。','wǒ mǎi le sān ge píng guǒ','Tôi đã mua ba quả táo.','个 là lượng từ giữa 三 và 苹果, thường đọc nhẹ trong câu.'],
    ['工','爸爸去□作了。','bà ba qù gōng zuò le','Bố đã đi làm rồi.','工作 nghĩa là làm việc. Âm đầu gōng viết là 工.'],
    ['口','我家有四□人。','wǒ jiā yǒu sì kǒu rén','Nhà tôi có bốn người.','口 là lượng từ đếm người trong gia đình.'],
    ['国','她是中□人。','tā shì Zhōng guó rén','Cô ấy là người Trung Quốc.','中国 là tên nước. Chữ 国 có 玉 trong khung ngoài.'],
    ['过','我去□北京。','wǒ qù guo Běi jīng','Tôi từng đến Bắc Kinh.','过 sau 去 diễn tả trải nghiệm, ở đây đọc nhẹ là guo.'],

    ['还','他□在学校。','tā hái zài xué xiào','Anh ấy vẫn ở trường.','还 đọc hái khi diễn tả tình trạng vẫn tiếp diễn.'],
    ['汉','我会写□字。','wǒ huì xiě hàn zì','Tôi biết viết chữ Hán.','汉字 là chữ Hán. 汉 có ba chấm nước ở bên trái.'],
    ['好','今天天气很□。','jīn tiān tiān qì hěn hǎo','Thời tiết hôm nay rất đẹp.','好 nhận xét thời tiết và đứng sau 很.'],
    ['和','我□妹妹去学校。','wǒ hé mèi mei qù xué xiào','Tôi và em gái đi đến trường.','和 nối hai người cùng thực hiện hành động.'],
    ['很','这本书□有意思。','zhè běn shū hěn yǒu yì si','Quyển sách này rất thú vị.','很 bổ sung mức độ cho 有意思.'],

    ['后','学校在我家□面。','xué xiào zài wǒ jiā hòu mian','Trường ở phía sau nhà tôi.','后面 chỉ phía sau, đối lập với 前面.'],
    ['会','我□说汉语。','wǒ huì shuō hàn yǔ','Tôi biết nói tiếng Trung.','会 đứng trước 说 để chỉ kỹ năng đã học.'],
    ['几','你家有□口人？','nǐ jiā yǒu jǐ kǒu rén','Nhà bạn có mấy người?','几 đứng trước lượng từ 口 để hỏi số người.'],
    ['家','下午我回□。','xià wǔ wǒ huí jiā','Buổi chiều tôi về nhà.','回家 nghĩa là về nhà. Chú ý phần mái 宀 của 家.'],
    ['间','这是我的房□。','zhè shì wǒ de fáng jiān','Đây là phòng của tôi.','房间 là căn phòng. 间 ở đây đọc jiān.'],

    ['叫','你□什么名字？','nǐ jiào shén me míng zi','Bạn tên là gì?','叫 trong câu hỏi tên có nghĩa là được gọi là.'],
    ['姐','我□是医生。','wǒ jiě shì yī shēng','Chị gái tôi là bác sĩ.','我姐 là cách nói ngắn của 我姐姐.'],
    ['今','□天我不上班。','jīn tiān wǒ bú shàng bān','Hôm nay tôi không đi làm.','今天 nghĩa là hôm nay. 今 có bốn nét.'],
    ['男','他是我的□朋友。','tā shì wǒ de nán péng you','Anh ấy là bạn trai tôi.','男 đứng trước 朋友 trong từ 男朋友.'],
    ['九','弟弟今年□岁。','dì di jīn nián jiǔ suì','Em trai năm nay chín tuổi.','九 là số chín đứng trước 岁 để chỉ tuổi.'],

    ['可','我□以进来吗？','wǒ kě yǐ jìn lái ma','Tôi có thể vào không?','可以 dùng để xin phép. Âm kě viết là 可.'],
    ['来','请□我家吃饭。','qǐng lái wǒ jiā chī fàn','Mời bạn đến nhà tôi ăn cơm.','来 diễn tả hướng đến chỗ người nói.'],
    ['了','我买□一本书。','wǒ mǎi le yì běn shū','Tôi đã mua một quyển sách.','了 sau 买 đánh dấu hành động đã thực hiện, đọc nhẹ là le.'],
    ['两','我有□本书。','wǒ yǒu liǎng běn shū','Tôi có hai quyển sách.','Dùng 两 trước lượng từ 本 khi đếm hai quyển sách.'],
    ['六','现在是□点半。','xiàn zài shì liù diǎn bàn','Bây giờ là sáu giờ rưỡi.','六 viết số sáu trong 六点半.'],

    ['妈','我□在家。','wǒ mā zài jiā','Mẹ tôi ở nhà.','妈 chỉ mẹ. Phần bên trái là 女, khác 口 trong 吗.'],
    ['吗','你喜欢喝茶□？','nǐ xǐ huan hē chá ma','Bạn có thích uống trà không?','吗 ở cuối câu tạo câu hỏi có hoặc không, đọc nhẹ là ma.'],
    ['么','你想吃什□？','nǐ xiǎng chī shén me','Bạn muốn ăn gì?','么 là âm nhẹ thứ hai trong từ hỏi 什么.'],
    ['没','我□有哥哥。','wǒ méi yǒu gē ge','Tôi không có anh trai.','Để phủ định 有, dùng 没有.'],
    ['们','我□一起去吧。','wǒ men yì qǐ qù ba','Chúng ta cùng đi nhé.','们 thêm vào 我 để tạo đại từ số nhiều 我们.'],

    ['名','你的□字很好听。','nǐ de míng zi hěn hǎo tīng','Tên của bạn nghe rất hay.','名字 là tên. Âm míng ở đây dùng 名, khác 明 trong 明天.'],
    ['那','这是我的书，□是你的书。','zhè shì wǒ de shū nà shì nǐ de shū','Đây là sách của tôi, kia là sách của bạn.','那 chỉ vật ở xa hơn trong cặp 这 và 那.'],
    ['你','□叫什么名字？','nǐ jiào shén me míng zi','Bạn tên là gì?','你 là đại từ chỉ người nghe, bên trái có 亻.'],
    ['年','今□我十八岁。','jīn nián wǒ shí bā suì','Năm nay tôi mười tám tuổi.','今年 chỉ năm hiện tại. Âm nián viết là 年.'],
    ['七','一个星期有□天。','yí ge xīng qī yǒu qī tiān','Một tuần có bảy ngày.','Âm qī sau 有 là số 七. Âm qī trước đó thuộc 星期.'],

    ['去','明天我□学校。','míng tiān wǒ qù xué xiào','Ngày mai tôi đi đến trường.','去 đứng trước địa điểm mà người nói sẽ đến.'],
    ['人','我是越南□。','wǒ shì Yuè nán rén','Tôi là người Việt Nam.','人 đứng sau tên nước để chỉ người nước đó.'],
    ['日','今天是星期□。','jīn tiān shì xīng qī rì','Hôm nay là Chủ nhật.','星期日 là Chủ nhật. Âm rì cho biết dùng 日.'],
    ['三','我有□个朋友。','wǒ yǒu sān ge péng you','Tôi có ba người bạn.','三 gồm ba nét ngang, đứng trước lượng từ 个.'],
    ['少','这杯茶多□钱？','zhè bēi chá duō shao qián','Tách trà này bao nhiêu tiền?','少 đọc nhẹ trong 多少 khi hỏi giá.'],

    ['上','我八点□班。','wǒ bā diǎn shàng bān','Tôi bắt đầu làm việc lúc tám giờ.','上班 chỉ việc đi làm hoặc bắt đầu ca làm.'],
    ['什','你在看□么？','nǐ zài kàn shén me','Bạn đang xem gì?','什 trong 什么 đọc shén, kết hợp 亻 và 十.'],
    ['生','他是医□。','tā shì yī shēng','Anh ấy là bác sĩ.','医生 là bác sĩ. Tiếng shēng ở cuối viết là 生.'],
    ['十','今天是□月一日。','jīn tiān shì shí yuè yī rì','Hôm nay là ngày 1 tháng 10.','十 đứng trước 月 chỉ tháng mười. Đừng nhầm shí với 时.'],
    ['时','你什么□候回家？','nǐ shén me shí hou huí jiā','Khi nào bạn về nhà?','时候 chỉ thời điểm. Âm shí trong từ này viết là 时.'],

    ['是','她□我的老师。','tā shì wǒ de lǎo shī','Cô ấy là giáo viên của tôi.','是 nối chủ ngữ với danh từ chỉ nghề nghiệp hoặc vai trò.'],
    ['书','我喜欢看□。','wǒ xǐ huan kàn shū','Tôi thích đọc sách.','看书 nghĩa là đọc sách. 书 có bốn nét.'],
    ['说','请你再□一次。','qǐng nǐ zài shuō yí cì','Bạn vui lòng nói lại một lần.','说 là nói. Phần 讠 gợi nhớ đến lời nói.'],
    ['四','教室里有□个人。','jiào shì lǐ yǒu sì ge rén','Trong lớp học có bốn người.','四 là số bốn trong cụm 四个人.'],
    ['岁','你今年几□？','nǐ jīn nián jǐ suì','Năm nay bạn mấy tuổi?','岁 theo sau số tuổi hoặc từ hỏi 几.'],

    ['他','□是我哥哥。','tā shì wǒ gē ge','Anh ấy là anh trai tôi.','哥哥 là anh trai nên dùng 他 có 亻, cùng âm tā với 她.'],
    ['她','□是我姐姐。','tā shì wǒ jiě jie','Chị ấy là chị gái tôi.','姐姐 là chị gái nên dùng 她 có 女, cùng âm tā với 他.'],
    ['天','明□我去北京。','míng tiān wǒ qù Běi jīng','Ngày mai tôi đi Bắc Kinh.','明天 nghĩa là ngày mai. 天 có hai nét ngang trên cùng.'],
    ['同','他是我的□学。','tā shì wǒ de tóng xué','Cậu ấy là bạn học của tôi.','同学 chỉ người học cùng. 同 đọc tóng.'],
    ['为','你□什么不去？','nǐ wèi shén me bú qù','Vì sao bạn không đi?','为 trong 为什么 đọc wèi và dùng để hỏi lý do.'],

    ['文','他在学中□。','tā zài xué Zhōng wén','Anh ấy đang học tiếng Trung.','中文 chỉ tiếng Trung. 文 là âm wén trong từ này.'],
    ['我','□是你的朋友。','wǒ shì nǐ de péng you','Tôi là bạn của bạn.','我 là đại từ ngôi thứ nhất số ít.'],
    ['五','今天是星期□。','jīn tiān shì xīng qī wǔ','Hôm nay là thứ Sáu.','星期五 là thứ Sáu. Âm wǔ chỉ số 五, khác 午 trong 中午.'],
    ['午','我中□回家吃饭。','wǒ zhōng wǔ huí jiā chī fàn','Buổi trưa tôi về nhà ăn cơm.','中午 là buổi trưa. Ở đây wǔ viết là 午.'],
    ['习','我每天学□汉语。','wǒ měi tiān xué xí hàn yǔ','Tôi học tiếng Trung mỗi ngày.','学习 là học tập. Chữ 习 có ba nét.'],

    ['下','他五点□班。','tā wǔ diǎn xià bān','Anh ấy tan làm lúc năm giờ.','下班 nghĩa là tan làm, đối ứng với 上班.'],
    ['小','我家有一只□猫。','wǒ jiā yǒu yì zhī xiǎo māo','Nhà tôi có một con mèo nhỏ.','小 miêu tả kích thước của 猫.'],
    ['现','□在几点了？','xiàn zài jǐ diǎn le','Bây giờ là mấy giờ rồi?','现在 nghĩa là bây giờ. Âm đầu xiàn dùng 现.'],
    ['写','我今天□汉字。','wǒ jīn tiān xiě hàn zì','Hôm nay tôi viết chữ Hán.','写 là động từ viết, đứng trước đối tượng 汉字.'],
    ['学','我在□校吃饭。','wǒ zài xué xiào chī fàn','Tôi ăn cơm ở trường.','学校 nghĩa là trường học. Chữ cần viết là 学 ở đầu từ.'],

    ['要','我想□一杯水。','wǒ xiǎng yào yì bēi shuǐ','Tôi muốn một cốc nước.','想要 đứng trước thứ người nói muốn có.'],
    ['也','她□喜欢看书。','tā yě xǐ huan kàn shū','Cô ấy cũng thích đọc sách.','也 nghĩa là cũng và đứng trước 喜欢.'],
    ['一','今天星期□。','jīn tiān xīng qī yī','Hôm nay là thứ Hai.','Số một viết bằng một nét ngang là 一.'],
    ['以','你可□进来。','nǐ kě yǐ jìn lái','Bạn có thể vào.','以 là âm yǐ trong 可以, dùng khi cho phép.'],
    ['有','我□两个妹妹。','wǒ yǒu liǎng ge mèi mei','Tôi có hai em gái.','有 đứng sau chủ ngữ, giới thiệu người thân trong gia đình.'],

    ['语','我喜欢学汉□。','wǒ xǐ huan xué hàn yǔ','Tôi thích học tiếng Trung.','汉语 là tiếng Trung. 语 có bộ lời nói 讠.'],
    ['月','一年有十二个□。','yì nián yǒu shí èr ge yuè','Một năm có mười hai tháng.','月 là tháng, theo sau số và lượng từ 个.'],
    ['在','妈妈□家。','mā ma zài jiā','Mẹ ở nhà.','在 đứng trước nơi chốn. 再 cũng đọc zài nhưng nghĩa là lại.'],
    ['长','这条路很□。','zhè tiáo lù hěn cháng','Con đường này rất dài.','长 đọc cháng khi nói về chiều dài.'],
    ['这','□本书是我的。','zhè běn shū shì wǒ de','Quyển sách này là của tôi.','这 đứng trước lượng từ 本 và chỉ vật ở gần.'],

    ['中','我住在□国。','wǒ zhù zài Zhōng guó','Tôi sống ở Trung Quốc.','中 là âm đầu trong tên nước 中国.'],
    ['子','这是我的杯□。','zhè shì wǒ de bēi zi','Đây là cái cốc của tôi.','子 là hậu tố đọc nhẹ trong 杯子.'],
    ['女','她是我的□朋友。','tā shì wǒ de nǚ péng you','Cô ấy là bạn gái tôi.','女 đứng trước 朋友 để tạo thành từ bạn gái.'],
    ['字','请写你的名□。','qǐng xiě nǐ de míng zi','Hãy viết tên của bạn.','字 đọc nhẹ trong 名字. Phía trên 子 có mái 宀.'],
    ['作','我在北京工□。','wǒ zài Běi jīng gōng zuò','Tôi làm việc ở Bắc Kinh.','作 là âm thứ hai của 工作. Chú ý bộ 亻 bên trái.'],
  ];
  const items = Object.fromEntries(rows.map(([zh, text, py, vi, why]) =>
    [zh, { zh, text, syllables: py.split(' '), vi, why, full: text.replace('□', zh) }]));
  const sets = rows.map(row => row[0]).join('').match(/.{5}/g);
  const char = text => {
    if (typeof text !== 'string') return '';
    const s = text.trim().normalize('NFC');
    return /^\p{Unified_Ideograph}$/u.test(s) ? s : '';
  };
  // + và - là kết quả gõ. Y và N là tự đánh giá bản viết tay. ? là xem đáp án.
  const valid = r => !!r && Number.isInteger(r.group) && !!sets[r.group] &&
    typeof r.order === 'string' && r.order.length >= 1 && r.order.length <= 5 &&
    new Set(r.order).size === r.order.length && [...r.order].every(c => sets[r.group].includes(c)) &&
    typeof r.results === 'string' && /^[+YN?-]*$/.test(r.results) && r.results.length <= r.order.length &&
    ['ink', 'type'].includes(r.mode) && typeof r.shown === 'boolean' &&
    (!r.shown || (r.mode === 'ink' && r.results.length < r.order.length)) &&
    (r.draft === '' || (r.mode === 'type' && r.results.length < r.order.length && char(r.draft) === r.draft));
  const start = (group, order = sets[group], mode = 'ink') => {
    const r = { group, order: TT.shuffle([...order]).join(''), mode, draft: '', shown: false, results: '', day: TT.today(), at: Date.now() };
    if (!valid(r)) throw Error('Nhóm điền chữ không hợp lệ');
    return r;
  };
  const retry = r => [...r.results].map((v, i) => '-N?'.includes(v) ? r.order[i] : '').join('');
  const tally = codes => {
    const count = s => [...codes].filter(c => s.includes(c)).length;
    return { typed: count('+-'), right: count('+'), drawn: count('YN'), yes: count('Y'), revealed: count('?') };
  };
  const stats = st => {
    const data = sets.map(() => ({ pending: [], done: 0, codes: '', last: {} }));
    for (const [id, r] of Object.entries(st.fills || {}).sort(([a, x], [b, y]) => x.at - y.at || a.localeCompare(b))) {
      const g = data[r.group];
      if (r.results.length < r.order.length) g.pending.push(id);
      else { g.latest = id; g.done++; }
      g.codes += r.results;
      [...r.results].forEach((code, i) => { g.last[r.order[i]] = code; });
    }
    return data;
  };
  // Kết quả chỉ phụ thuộc chữ đích của câu hiện tại. Không nhận điểm từ giao diện.
  const act = (r, i, action, value) => {
    if (!r || i !== r.results.length || i >= r.order.length) return false;
    const c = char(value);
    if (r.shown) {
      if (action !== 'self' || typeof value !== 'boolean') return false;
      r.results += value ? 'Y' : 'N'; r.shown = false;
    } else if (action === 'mode' && ['type', 'ink'].includes(value)) {
      r.mode = value; r.draft = '';
    } else if (action === 'draft' && r.mode === 'type') r.draft = c;
    else if (action === 'type' && r.mode === 'type' && c) r.results += c === r.order[i] ? '+' : '-';
    else if (action === 'show') r.results += '?';
    else if (action === 'compare' && r.mode === 'ink') r.shown = true;
    else return false;
    if (r.results.length > i) r.draft = '';
    r.day = TT.today(); r.at = Date.now();
    return true;
  };
  TT.pinyinFill = { items, sets, char, valid, start, retry, tally, stats, act };
}
