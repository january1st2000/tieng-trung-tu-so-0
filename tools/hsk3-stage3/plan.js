'use strict';
// Số sau chữ Hán là chỉ số nghĩa của đề cương. 过 là động từ guò.
const units = [
  [18, 'Trong lớp vẽ', '班 笔 书包 教 考 画 白色 黑色 红色 绿色 打开 自己'],
  [19, 'Tìm đồ trong nhà', '面1 里面 外面 上面 下面 床 进来 进去 出来 出去 拿 帮'],
  [20, 'Đi xa và tìm đường', '出国 飞 机票 车站 站1 酒店 门票 左 右 快要 回去 过来 过去1'],
  [21, 'Hẹn nhau ở tầng trên', '楼 洗手间 上来 上去 下来 下去 起来 不好意思 记得 忘 帮忙'],
  [22, 'Buổi tập thể thao', '打1 篮球 球 跑 游 动 个子 经常 地 这样 那样'],
  [23, 'Về quê ăn Tết', '爷爷 奶奶 小时候 过 过年 时 花1 花2 包 鸟 啊 这么 那么 点2'],
  [24, 'Nghỉ ngơi khi bị đau', '舒服 疼 药店 坏 上网 没意思 有意思 但 正 一会儿']
];
const fill = { 'hsk3-1':'名单', 'hsk3-5':'病人' };

// Mỗi mục có một nơi chịu trách nhiệm kiểm lại hoặc bổ sung câu luyện.
// Có thể ôn tiếp ở bài khác. Các mục trong cùng một dòng có thể dùng chung ngữ cảnh.
const topics = [
  [1, 12,46], [2, 21,75], [3, 11,76], [4, 6,27,70], [5, 35,41,67],
  [6, 23,36,53], [7, 4,73], [8, 38,58], [9, 15,56,68], [10, 31,65,74],
  [11, 10,25,54,61,77,78], [12, 26,28], [13, 3,34,39,48], [14, 2,22],
  [15, 29,69], [16, 18,32,57,72], [17, 13,52,64],
  [18, 7,37,47,66], [19, 1,45,49,60], [20, 19,43,50,71], [21, 20,42,44,51],
  [22, 5,17,30,62], [23, 8,14,24,33,59,63], [24, 9,16,40,55]
];
const letters = '爱八爸百半比边不茶打大地的点对多儿二分哥个工口国过还汉好和很后会几家间叫姐今男九可来了两六妈吗么没们名那你年七去人日三少上什生十时是书说四岁他她天同为文我五午习下小现写学要也一以有语月在长这中子女字作';
// Gợi ý nghĩa cho người biên soạn, không dùng làm đáp án tự động.
const focus = {
  班:'lớp học', 笔:'bút', 书包:'cặp sách', 教:'dạy', 考:'thi hoặc kiểm tra', 画:'vẽ và bức tranh',
  白色:'màu trắng', 黑色:'màu đen', 红色:'màu đỏ', 绿色:'màu xanh lá', 打开:'mở', 自己:'bản thân, tự mình',
  面1:'hậu tố chỉ phía', 里面:'bên trong', 外面:'bên ngoài', 上面:'phía trên', 下面:'phía dưới', 床:'giường',
  进来:'vào đây', 进去:'vào đó', 出来:'ra đây', 出去:'ra đó', 拿:'cầm, lấy', 帮:'giúp ai',
  出国:'ra nước ngoài', 飞:'bay', 机票:'vé máy bay', 车站:'bến xe, nhà ga', 站1:'trạm, ga', 酒店:'khách sạn',
  门票:'vé vào cửa', 左:'trái', 右:'phải', 快要:'sắp', 回去:'quay về đó', 过来:'qua đây', 过去1:'đi qua bên kia',
  楼:'tòa nhà, tầng', 洗手间:'nhà vệ sinh', 上来:'lên đây', 上去:'lên đó', 下来:'xuống đây', 下去:'xuống đó',
  起来:'từ thấp lên cao', 不好意思:'xin lỗi, ngại quá', 记得:'nhớ', 忘:'quên', 帮忙:'giúp đỡ',
  打1:'đánh, chơi bóng', 篮球:'bóng rổ', 球:'quả bóng', 跑:'chạy', 游:'bơi', 动:'cử động', 个子:'vóc dáng',
  经常:'thường xuyên', 地:'trợ từ nối trạng ngữ với động từ', 这样:'như thế này', 那样:'như thế kia',
  爷爷:'ông nội', 奶奶:'bà nội', 小时候:'lúc nhỏ', 过:'đón lễ, trải qua, đi qua', 过年:'ăn Tết', 时:'khi, lúc',
  花1:'tiêu tiền, tốn thời gian', 花2:'hoa', 包:'túi, gói đồ, một gói', 鸟:'chim', 啊:'trợ từ cuối câu',
  这么:'đến thế này', 那么:'đến thế kia, vậy thì', 点2:'gọi món, điểm danh',
  舒服:'dễ chịu', 疼:'đau', 药店:'hiệu thuốc', 坏:'hỏng, xấu', 上网:'lên mạng', 没意思:'chán, tẻ nhạt',
  有意思:'thú vị', 但:'nhưng', 正:'đang, đúng lúc', 一会儿:'một lát', 名单:'danh sách tên', 病人:'người bệnh'
};
module.exports = {units, fill, topics, letters, focus};
