/* Luyện chọn mảnh, HSK 2. Mỗi hàng là một chữ đích, từ gợi ý, âm, nghĩa,
 * mã mảnh, nét đầu (tính từ 1), số nét, vị trí, phần còn lại.
 * Các nét do người soạn chỉ định trên cùng một bộ dữ liệu với ô tô chữ.
 * Mã chữ và mảnh được lưu trong bản sao lưu, không phụ thuộc nhãn A–F. */
{
  const TT = globalThis.TT;
  const rows = [
    ['他','他们','tā men','họ (nhóm nam hoặc nhóm có cả nam và nữ)','亻',1,2,'bên trái','也'],
    ['打','打球','dǎ qiú','chơi bóng','扌',1,3,'bên trái','丁'],
    ['地','地图','dì tú','bản đồ','土',1,3,'bên trái','也'],
    ['汉','汉字','hàn zì','chữ Hán','氵',1,3,'bên trái','又'],
    ['吗','好吗','hǎo ma','được không','口',1,3,'bên trái','马'],

    ['什','什么','shén me','cái gì','十',3,2,'bên phải','亻'],
    ['妈','我妈','wǒ mā','mẹ tôi','马',4,3,'bên phải','女'],
    ['对','对面','duì miàn','phía đối diện','寸',3,3,'bên phải','又'],
    ['和','和平','hé píng','hòa bình','口',6,3,'bên phải','禾'],
    ['姐','大姐','dà jiě','chị cả','且',4,5,'bên phải','女'],

    ['字','汉字','hàn zì','chữ Hán','宀',1,3,'phía trên','子'],
    ['爸','我爸','wǒ bà','bố tôi','父',1,4,'phía trên','巴'],
    ['茶','喝茶','hē chá','uống trà','艹',1,3,'phía trên','phần có hình người và cây'],
    ['分','分钟','fēn zhōng','phút','八',1,2,'phía trên','刀'],
    ['岁','八岁','bā suì','tám tuổi','山',1,3,'phía trên','夕'],

    ['学','学生','xué shēng','học sinh','子',6,3,'phía dưới','ba nét ngắn và phần mái'],
    ['点','几点','jǐ diǎn','mấy giờ','灬',6,4,'phía dưới','占'],
    ['男','男生','nán shēng','nam sinh','力',6,2,'phía dưới','田'],
    ['要','需要','xū yào','cần','女',7,3,'phía dưới','覀'],
    ['名','名字','míng zi','tên','口',4,3,'phía dưới','夕'],

    ['语','汉语','hàn yǔ','tiếng Trung','讠',1,2,'bên trái','吾'],
    ['时','时间','shí jiān','thời gian','日',1,4,'bên trái','寸'],
    ['现','现在','xiàn zài','hiện tại','王',1,4,'bên trái','见'],
    ['很','很好','hěn hǎo','rất tốt','彳',1,3,'bên trái','艮'],
    ['她','她们','tā men','họ (nữ)','女',1,3,'bên trái','也'],

    ['们','我们','wǒ men','chúng tôi','门',3,3,'bên phải','亻'],
    ['你','你好','nǐ hǎo','xin chào','尔',3,5,'bên phải','亻'],
    ['好','好吃','hǎo chī','ngon','子',4,3,'bên phải','女'],
    ['作','工作','gōng zuò','công việc','乍',3,5,'bên phải','亻'],
    ['说','说话','shuō huà','nói chuyện','兑',3,7,'bên phải','讠'],

    ['国','中国','Zhōng guó','Trung Quốc','玉',3,5,'bên trong','khung 囗'],
    ['间','房间','fáng jiān','phòng','日',4,4,'bên trong','门'],
    ['可','可以','kě yǐ','có thể','口',2,3,'dưới nét ngang, bên trái nét móc','khung ngoài'],
    ['过','去过','qù guo','đã từng đi','寸',1,3,'phía trên bên phải','辶'],
    ['还','还有','hái yǒu','vẫn còn','不',1,4,'phía trên bên phải','辶'],

    ['这','这里','zhè lǐ','ở đây','文',1,4,'phía trên bên phải','辶'],
    ['会','开会','kāi huì','họp','云',3,4,'phía dưới','人'],
    ['在','在家','zài jiā','ở nhà','土',4,3,'phía dưới bên phải','ba nét đầu'],
    ['有','没有','méi yǒu','không có','月',3,4,'phía dưới','hai nét đầu'],
    ['边','左边','zuǒ bian','bên trái','辶',3,3,'bên trái và phía dưới','力'],
  ];
  // Chỉ hiện sau khi kiểm tra. Mẹo nhận mặt chữ, không dùng để suy ra nguồn gốc chữ.
  const tips = {
    他: '亻 có một nét phẩy và một nét sổ. Nếu thêm một nét phẩy ở trên, bạn sẽ được 彳.',
    打: '扌 là dạng viết bên trái của 手 (tay). Hãy liên tưởng đến tay đánh bóng trong 打球.',
    地: 'Để phân biệt 地 với 他, hãy nhìn bên trái của 也. Trong 地 có hai nét cắt qua nét sổ.',
    汉: 'Ba nét của 氵 tách rời nhau. Nét cuối đi chếch lên về phía 又.',
    吗: 'Giữ nguyên 马. Bên trái là khung 口 nhỏ của trợ từ dùng để hỏi.',
    什: 'Nét sổ xuyên qua nét ngang của 十. Phần 亻 đã có sẵn bên trái.',
    妈: '妈 và 吗 cùng có 马 bên phải. 女 bên trái giúp nhận ra chữ chỉ mẹ.',
    对: 'Chú ý chấm nhỏ bên trong 寸. Bên trái đã có hai nét của 又.',
    和: 'Khung 口 nằm bên phải 禾 và thấp hơn đỉnh của 禾.',
    姐: '且 có hai nét ngang bên trong và một nét ngang dài làm chân.',
    字: '宀 có chấm ở đỉnh. Nếu chỉ có hai nét như 冖 thì mái còn thiếu một nét.',
    爸: 'Nhìn hai nét bắt chéo của 父 bên dưới hai nét ngắn. Phần 巴 nằm ở dưới cùng.',
    茶: '艹 có hai nét dọc ngắn cắt qua một nét ngang. Hãy liên tưởng đến lá trà.',
    分: 'Hai nét của 八 mở sang hai bên, để khoảng trống ở giữa phía trên 刀.',
    岁: 'Đỉnh giữa của 山 nhô cao hơn hai bên. Phần 夕 ở dưới vẫn giữ nguyên.',
    学: '学 và 字 đều kết thúc bằng 子. Hãy so phần trên của hai chữ để phân biệt.',
    点: 'Đếm đủ bốn chấm của 灬 chạy ngang phía dưới 占.',
    男: 'Nét phẩy dài của 力 kéo xuống về bên trái dưới 田.',
    要: 'Nét ngang cuối của 女 trải rộng bên dưới phần trên của 要.',
    名: 'Phần dưới là một ô 口 trống ở giữa. Thêm nét ngang bên trong sẽ thành 日.',
    语: '讠 gợi nhớ lời nói. Bạn cũng gặp mảnh này trong 说.',
    时: '日 có một nét ngang bên trong. So với 口, mảnh này nhiều hơn một nét.',
    现: '王 đứng bên trái có nét cuối chếch lên. Hãy chú ý cả ba nét cắt qua nét sổ.',
    很: '彳 có hai nét phẩy trên một nét sổ. 亻 chỉ có một nét phẩy.',
    她: '她 và 他 cùng đọc tā. Từ chỉ nhóm nữ dùng 她, với 女 ở bên trái.',
    们: '门 bao quanh khoảng trống. Trong 间, khoảng trống này có thêm 日.',
    你: 'Nhìn phần dưới của 尔, nét móc ở giữa và hai nét ngắn ở hai bên.',
    好: 'Tìm nét ngang dài cắt qua nét móc của 子 bên phải 女.',
    作: '乍 có nét phẩy trên cùng và hai nét ngang ngắn cùng hướng sang phải.',
    说: 'Phần 兑 có hai nét nhỏ ở trên, một ô vuông ở giữa và hai chân ở dưới.',
    国: 'Bên trong là 玉, có thêm chấm so với 王. Nét đáy của khung ngoài được viết sau cùng.',
    间: 'Tìm ô 日 có một nét ngang ở giữa để đặt vào trong 门.',
    可: 'Ô 口 nhỏ nằm gọn dưới nét ngang dài và không chạm vào móc bên phải.',
    过: 'Nhìn chấm nhỏ của 寸. Trong 去过, 过 đọc nhẹ và diễn tả trải nghiệm đã từng đi.',
    还: 'Trong 还有, 还 đọc hái. Phía trên 辶 là 不 với bốn nét.',
    这: '文 có một chấm ở đỉnh, một nét ngang và hai nét giao nhau bên dưới.',
    会: '云 bắt đầu bằng hai nét ngang. So với 去, ở đây không có nét sổ xuyên qua hai nét ấy.',
    在: '土 có một nét sổ nối hai nét ngang. Nét ngang dưới dài hơn nét trên.',
    有: '月 có hai nét ngang ngắn bên trong. Phần trên của chữ 有 vẫn giữ nguyên.',
    边: 'Viết 力 trước rồi thêm 辶. Nét cuối kéo dài sang phải dưới cả chữ.',
  };
  const items = Object.fromEntries(rows.map(([zh, cue, py, vi, part, first, count, position, rest]) =>
    [zh, { zh, cue, py, vi, part, first, count, position, rest, tip: tips[zh] }]));
  // Năm chữ đích và một chữ cung cấp mảnh nhiễu. Không dùng hai mảnh cùng hình trong một nhóm.
  const groups = [
    ['Bên trái', '他打地汉吗', '很'], ['Bên phải', '什妈对和姐', '你'],
    ['Phía trên', '字爸茶分岁', '会'], ['Phía dưới', '学点男要名', '有'],
    ['Phân biệt bên trái', '语时现很她', '打'], ['Phân biệt bên phải', '们你好作说', '什'],
    ['Trong và ngoài', '国间可过还', '这'], ['Tổng hợp', '这会在有边', '男'],
  ].map(([name, chars, extra]) => {
    const parts = Object.fromEntries([...chars + extra].map(c => [items[c].part, items[c]]));
    return { name, chars, parts };
  });
  const mix = s => TT.shuffle([...s]).join('');
  const start = (group, order = groups[group].chars) => ({
    group, order: mix(order), options: mix(Object.keys(groups[group].parts)), picks: '', day: TT.today(), at: Date.now(),
  });
  const valid = x => {
    if (!x || !Number.isInteger(x.group) || !groups[x.group]) return false;
    const { chars, parts } = groups[x.group];
    const subset = (s, pool) => typeof s === 'string' && s.length <= pool.length && s.length > 0 &&
      new Set(s).size === s.length && [...s].every(k => pool.includes(k));
    if (x.times !== undefined && (!Array.isArray(x.times) || x.times.length !== x.picks?.length ||
        !x.times.every((t, i) => Number.isSafeInteger(t) && t >= 0 && t <= x.at && (!i || t >= x.times[i - 1])))) return false;
    if (x.draft !== undefined && !(typeof x.draft === 'string' && x.draft.length === 1 &&
        Object.hasOwn(parts, x.draft) && x.picks?.length < x.order?.length)) return false;
    return subset(x.order, chars) && subset(x.options, Object.keys(parts)) && x.options.length === 6 &&
      typeof x.picks === 'string' && x.picks.length <= x.order.length && [...x.picks].every(p => x.options.includes(p));
  };
  const correct = (r, i) => r.picks[i] === items[r.order[i]].part;
  const missed = r => [...r.picks].map((p, i) => correct(r, i) ? '' : r.order[i]).join('');
  const stats = state => {
    // Một lượt cũ có thể được mở lại sau khi ôn. Chỉ lần chấm mới đổi kết quả của từng chữ.
    const lastAt = {};
    const byGroup = groups.map(() => ({ right: 0, total: 0, done: 0, last: {}, counts: {}, pending: [] }));
    for (const [id, r] of Object.entries(state.pieces || {}).sort(([a, x], [b, y]) => x.at - y.at || a.localeCompare(b))) {
      const g = byGroup[r.group];
      if (r.picks.length < r.order.length) g.pending.push(id);
      else { g.done++; g.latest = id; }
      for (let i = 0; i < r.picks.length; i++) {
        const zh = r.order[i], count = g.counts[zh] ||= { total: 0, right: 0 };
        const when = r.times?.[i] ?? r.at, right = correct(r, i);
        if (when >= (lastAt[zh] ?? 0)) { lastAt[zh] = when; g.last[zh] = right; }
        g.total++; count.total++;
        if (right) { g.right++; count.right++; }
      }
    }
    return byGroup;
  };
  TT.pieces = { groups, items, start, valid, correct, missed, stats };
}
