/* Thứ tự cấp và tệp dùng chung cho trang tĩnh, công cụ đóng gói và kiểm thử.
 * Chỉ bật published sau khi đã có trọn bộ dữ liệu. target là mốc từ chuẩn cộng dồn,
 * khác số thẻ thực tế (gồm cả từ giao tiếp ngoài danh sách). */
{
  const TT = (globalThis.TT = globalThis.TT || {});
  TT.COURSE = [
    { id: 'lam-quen', name: 'Làm quen', count: 4, published: true, note: 'Bốn bài để biết chữ Hán là gì và đọc được pinyin. Chưa biết gì thì bắt đầu ở đây.' },
    { id: 'hsk1', name: 'HSK 1', count: 12, target: 150, published: true,
      files: ['content', 'content-hsk1b'], skills: 'skills-hsk1', note: 'Chào hỏi, giới thiệu, ăn uống, mua sắm, hỏi đường. Đủ dùng cho những câu chuyện đầu tiên.' },
    { id: 'hsk2', name: 'HSK 2', count: 17, target: 300, published: true,
      files: ['content-hsk2', 'content-hsk2b'], skills: 'skills-hsk2', note: 'Đời sống của người đi làm: giờ giấc, danh thiếp, gọi món, đi lại, sở thích, rồi lớp học, hỏi đường, tả người.' },
    { id: 'hsk3', name: 'HSK 3', count: 30, target: 600, published: true,
      files: ['content-hsk3', 'content-hsk3b'], skills: 'skills-hsk3', note: 'Nói chuyện trong công việc: so sánh, xin nghỉ, góp ý, mời khách. Sau đó là khám bệnh, nhà cửa, học hành, du lịch, cảm xúc.' },
    { id: 'hsk4', name: 'HSK 4', count: 40, target: 1200, published: false,
      files: ['content-hsk4'], skills: 'skills-hsk4', note: 'Giao tiếp theo chủ đề, đọc hiểu và diễn đạt ý kiến.' },
    { id: 'hsk5', name: 'HSK 5', count: 65, target: 2500, published: false,
      files: ['content-hsk5'], skills: 'skills-hsk5', note: 'Đọc văn bản dài, phân biệt sắc thái từ và viết đoạn văn.' },
    { id: 'hsk6', name: 'HSK 6', count: 100, target: 5000, published: false,
      files: ['content-hsk6'], skills: 'skills-hsk6', note: 'Nghe hiểu nội dung phức tạp, tổng hợp thông tin và viết tóm tắt.' },
  ];
  TT.courseFiles = course => {
    const active = course.filter(v => v.published && v.id !== 'lam-quen');
    return ['content-map', ...active.flatMap(v => v.files), 'content-grammar', 'content-compare',
      'content-review', ...active.map(v => v.skills), 'content-catalog'];
  };
}
