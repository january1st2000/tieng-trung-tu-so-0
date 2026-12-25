# Chặng 5.1 · Bộ máy thi độc lập

Chỉ có mô-đun và kiểm thử. Chưa nối vào trang học. Xem [ma trận và dữ liệu đề](FORMAT.md). Cần Node 22 trở lên cho kiểm thử, hoặc trình duyệt hiện đại hỗ trợ ES modules, structuredClone và Array.with.

\`\`\`sh
node --test labs/hsk3/*.test.mjs
# Tùy chọn khi đã có Playwright và Chromium
node labs/hsk3/browser.cjs
\`\`\`

## Thử trong ứng dụng

Ví dụ dưới đây chạy trong mô-đun của trang. Bên giao diện cung cấp danh sách đề đã duyệt, hàm vẽ trang và hàm báo lỗi. Chỉ bắt đầu sau khi người học bấm nút, đã kiểm tra loa và tải sẵn các tài nguyên cần thiết. Không sử dụng fixture.mjs làm đề luyện.

\`\`\`js
import {selectPaper} from './bank.mjs';
import {startExam, resumeExam, history} from './engine.mjs';
import {follow} from './player.mjs';

function openExam(bank, level, paperId, version, render, reportError, previousId) {
  const id = previousId ?? crypto.randomUUID();
  const config = {id, storage: localStorage};
  const exam = previousId
    ? resumeExam(id, config)
    : startExam(selectPaper(bank, level, paperId, version), config);
  let phase;
  const player = follow(exam, {
    onError: reportError,
    onChange(state) {
      if (phase !== state.phase) {
        phase = state.phase;
        render(exam.view());
      }
    }
  });
  return {exam, id, leave: player.stop};
}
const list = history(localStorage);
\`\`\`

- Dùng \`exam.view()\` để lấy câu được phép sửa. Gọi \`exam.answer(index, value)\` với chỉ số toàn đề từ 0, hoặc truyền null để bỏ chọn. Dùng \`exam.flag(index, true)\` để đánh dấu. Gọi lại view sau khi sửa. Cập nhật đồng hồ bằng remainingMs trong onChange.
- \`exam.submit()\` nộp toàn bộ và khóa bài. \`exam.mark(index, true/false)\` ghi kết quả người chấm cho từng câu đặt câu. Xem score.details để lọc wrong, blank, pending theo kỹ năng, phần, dạng và bài học. Điểm là ước tính luyện tập. Không có chức năng chống gian lận.
- Khi rời trang gọi leave. Nếu không phát được, báo cho người học và cho nối lại bằng thao tác mới. Giờ vẫn chạy. Khi tab ngủ hoặc đóng trang, đồng hồ tính tiếp theo giờ tuyệt đối ở lần truy cập sau. Đoạn đã trôi qua sẽ bị bỏ qua. Lưu đường dẫn theo phiên bản, giữ nguyên tài nguyên của đề cũ.
- Mỗi lượt lưu nguyên đề, cờ, đáp án, kết quả chấm tay và giờ trong một khóa riêng bắt đầu bằng \`tt:hsk3:exam:v1:\`. Khi đổi quy tắc chấm hoặc thời gian cần giữ bộ đọc v1 và tạo v2. Không tự dọn lịch sử. Chưa có đồng bộ, sao lưu hay giao diện quản lý dung lượng. Chặn ghi nếu phát hiện bản lưu đã thay đổi. localStorage không có giao dịch nhiều tab, khi tích hợp cần giới hạn một tab ghi mỗi lượt bằng Web Locks hoặc tương đương.
- Bắt lỗi từ lệnh tạo, lưu, nộp và khôi phục ở giao diện. Báo khi hết chỗ, không hiển thị đã lưu nếu ghi lỗi. Với lượt hỏng trong history.invalid, giữ nguyên bản lưu để có thể xử lý riêng. Giao diện cần dùng textContent khi hiển thị dữ liệu và giới hạn tài nguyên trong dự án.
