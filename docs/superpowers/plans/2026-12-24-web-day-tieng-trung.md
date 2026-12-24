# Trang web dạy tiếng Trung: kế hoạch thực hiện

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Chủ dự án đã nói "duyệt và bắt đầu xây",
> nên kế hoạch được thực hiện ngay trong phiên này.

**Goal:** Trang tĩnh dạy tiếng Trung từ con số 0 cho người Việt: 4 bài làm quen, 10 bài giao tiếp, luyện tập và ôn từ.

**Architecture:** Một trang HTML đổi màn hình theo `location.hash`. Nội dung, logic và giao diện nằm ở ba lớp riêng.
Script thường (không phải module) nên bấm đúp `index.html` là chạy. Mỗi file gắn vào `globalThis.TT`.

**Tech Stack:** HTML/CSS/JS thuần, hanzi-writer 3.7.3, Node 22 (`node --test`), Playwright để kiểm tra trên trình duyệt.

**Spec:** `docs/superpowers/specs/2026-12-24-web-day-tieng-trung-design.md`

## Thay đổi so với bản thiết kế

Âm thanh đi kèm trang thay vì trông vào giọng đọc của máy: từ và âm tiết lấy từ Audio-CMN (người thật, CC BY-SA 4.0),
câu đọc bằng Kokoro (Apache 2.0). Giọng của máy chỉ còn là phương án dự phòng khi file âm thanh không tải được.

## Global Constraints

- Lịch ôn 5 mức: 1, 2, 4, 8, 16 ngày. Đúng lên một mức, sai về mức đầu.
- Mọi bài đều mở. Không tài khoản, không theo dõi, không gọi dịch vụ ngoài trừ phông chữ.
- Nút bấm ít nhất 44px, chữ thân bài từ 17px, dùng được bằng bàn phím, có chế độ tối.
- Không có âm Hán Việt thông dụng thì để trống.
- Hash chỉ gồm chữ, số, gạch ngang: `#trang-chu`, `#lam-quen-1..4`, `#bai-1..10`, `#on-tap`.

## Review Focus

- Bộ nhớ trình duyệt bị chặn hoặc dữ liệu hỏng: vẫn học được, có thông báo.
- Đổi ngày theo giờ địa phương (học lúc 23h và 1h sáng là hai ngày).
- Ôn trước hạn: đúng thì không nhảy mức.
- Đáp án trùng nhau trong một câu trắc nghiệm (他/她 cùng âm; hai từ cùng nghĩa).
- Hash lạ, ví dụ `#bai-99`: về trang chủ.

## Files (`web-tieng-trung/`)

| File | Việc |
|---|---|
| `js/content.js` | `TT.INTRO` (4 bài làm quen), `TT.LESSONS` (10 bài), `TT.EXTRA` (từ chú thích) |
| `js/core.js` | Lịch ôn, lưu tiến độ, tạo câu hỏi; không đụng tới giao diện |
| `js/audio.js` | `TT.audio.play({word\|syl\|sentence})` |
| `js/strokes.js` | Sinh tự động: nét của mọi chữ dùng trong trang |
| `js/app.js` | Các màn hình |
| `css/style.css`, `index.html` | Giao diện |
| `audio/{tu,am,cau}/*.mp3` | Từ, âm tiết, câu |
| `tools/` | Script sinh `strokes.js` và âm thanh |
| `tests/` | `core.test.js`, `content.test.js`, `e2e.js` |

## Task 1: Nội dung

Produces: từ `{id, zh, py, hv, vi, ex:[zhTokens, pyTokens, vi]}`; dòng thoại `[who, zhTokens, pyTokens, vi]`;
token cách nhau bằng dấu cách, số token chữ bằng số token pinyin.

- [ ] `content.test.js`: 10 bài, mỗi bài 10–13 từ, thoại 4–7 dòng; id không trùng; token khớp pinyin;
  mọi token có trong từ vựng hoặc `EXTRA`; pinyin khớp thư viện `pinyin-pro` (bỏ qua biến điệu).
- [ ] Viết `content.js` tới khi test đạt.

## Task 2: Logic

Produces: `today(date)→'YYYY-MM-DD'`, `addDays(day,n)`, `grade(card, ok, day)→card`, `dueIds(state, day)`,
`createStore(storage)→{state, save, reset, persistent}`, `makeQuiz(words, pool, {audio, rand})→[{kind, word, prompt, options, answer}]`.

- [ ] Test: đủ 5 mức và trần 16 ngày; sai về mức 1; ôn sớm mà đúng thì giữ nguyên; dữ liệu hỏng thì dùng trạng thái rỗng;
  `setItem` báo lỗi thì `persistent=false`; các lựa chọn không trùng nghĩa hoặc trùng âm.
- [ ] Viết `core.js` tới khi test đạt.

## Task 3: Âm thanh và nét chữ

- [ ] `tools/build-strokes.js` và `tools/build-audio.*` sinh dữ liệu từ `content.js`.
- [ ] Test: mọi chữ có nét, mọi từ, âm, câu có file và file dài trên 0,2 giây.

## Task 4: Giao diện

- [ ] Trang chủ, bài làm quen, bài học (từ mới, hội thoại, ngữ pháp, kiểm tra), ôn tập, bảng xem nét chữ.
- [ ] `e2e.js` ở 390px và 1280px: học bài 1 tới hết, tải lại vẫn còn tiến độ, từ đến hạn hiện đúng khi sang ngày,
  không cuộn ngang, không lỗi console.

## Task 5: Đăng bản xem thử

- [ ] README, ghi nguồn giấy phép, đăng bản riêng tư để chủ dự án mở thử.
