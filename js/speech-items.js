/* Nội dung màn Luyện phát âm. Mọi âm thanh đều đã có sẵn trong audio/, không thêm file mới. */
{
  const TT = (globalThis.TT = globalThis.TT || {});
  // Chỉ lấy âm tiết mà cả bốn bản thu đều đo được rõ thanh, để người đọc giống mẫu không bị báo “chưa chắc” (ma, na, tan, bai… không đạt). Kiểm lại trong tests/e2e-speech.js.
  // Bốn chữ chỉ dùng khi máy phải đọc thay file bị lỗi.
  TT.TONE_BASES = [['ba', '八拔把爸'], ['da', '搭答打大'], ['hao', '蒿毫好号'], ['bao', '包薄宝抱'], ['tao', '掏桃讨套'], ['tai', '胎抬呔太'], ['nan', '囡男赧难']];
  // Biến điệu: src 'cau' là câu, 'tu' là từ. Chữ, pinyin và nghĩa lấy đúng như trong bài học hoặc kho cụm từ.
  TT.SANDHI = [
    { id: 'ba-ba', title: 'Hai thanh 3 liền nhau', rule: 'Tiếng trước nói thành thanh 2, đi lên. Pinyin vẫn ghi dấu gốc nên bạn phải tự đổi.', items: [['cau', '你 好！', 'nǐ hǎo', 'Chào bạn!'], ['cau', '很 好吃！', 'hěn hǎochī', 'Ngon lắm!'], ['cau', '我 很 好。', 'wǒ hěn hǎo', 'Tôi rất khỏe.'], ['tu', '水果', 'shuǐguǒ', 'hoa quả, trái cây']] },
    { id: 'bu', title: '不 đổi thanh', rule: '不 đứng trước thanh 4 thì đọc bú, đi lên. Trước thanh 1, 2, 3 thì vẫn là bù, đi xuống.', items: [['cau', '不客气！', 'búkèqi', 'Không có gì!'], ['cau', '好久 不 见！', 'hǎojiǔ bú jiàn', 'Lâu rồi không gặp!'], ['tu', '不但', 'búdàn', 'không những'], ['cau', '她 不 吃 肉。', 'tā bù chī ròu', 'Cô ấy không ăn thịt.']] },
    { id: 'yi', title: '一 đổi thanh', rule: '一 đọc yí trước thanh 4, đọc yì trước thanh 1, 2, 3. Đếm số hay nói thứ tự thì giữ yī.', items: [['cau', '一 个 人', 'yí gè rén', 'một người'], ['tu', '一共', 'yígòng', 'tổng cộng'], ['cau', '一 本 书', 'yì běn shū', 'một quyển sách'], ['tu', '一起', 'yìqǐ', 'cùng nhau']] },
    { id: 'nhe', title: 'Thanh nhẹ', rule: 'Tiếng không có dấu thì đọc ngắn và khẽ. Trang không so cao độ của thanh nhẹ, chỉ xem các tiếng còn lại.', items: [['tu', '妈妈', 'māma', 'mẹ'], ['tu', '谢谢', 'xièxie', 'cảm ơn'], ['tu', '什么', 'shénme', 'gì, cái gì'], ['cau', '你 叫 什么？', 'nǐ jiào shénme', 'Bạn tên là gì?']] },
  ];
}
