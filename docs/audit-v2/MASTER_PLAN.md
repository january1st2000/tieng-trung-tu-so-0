# Kế hoạch giai đoạn 2

Nhánh `claude/giai-doan-2`, tách từ `main` sau khi giai đoạn 1 đã lên mạng. Không đưa lên `main` khi chủ dự án chưa đồng ý.

## Nguyên tắc

- Giữ trang tĩnh trên GitHub Pages: không đăng nhập, không máy chủ, không API trả phí, không gửi dữ liệu học ra ngoài.
- Dữ liệu cũ đọc được nguyên vẹn; bản cũ của trang vẫn mở được sau khi đã dùng bản mới.
- Mọi con số trên màn hình lấy từ một chỗ (`TT.progress`, `TT.stats`). Ít dữ liệu thì ghi “Chưa đủ dữ liệu”, không suy đoán.
- Phần nói không có điểm phát âm vì trang không chấm được.

## Các mốc

| Mốc | Việc | Commit bắt đầu bằng |
| --- | --- | --- |
| M1 | Sửa mâu thuẫn 一点儿, tiến độ theo cấp, trạng thái bài, lịch ôn | “M2, M3” (phần 一点儿) và “M1, M4, M5” |
| M2 | Kiểm định chéo 63 bài | “M2, M3” |
| M3 | Độ phủ HSK 1 đến 3 | “M2, M3” |
| M4 | Lớp dữ liệu mới, sao lưu, khôi phục | “M1, M4, M5” |
| M5 | Lịch ôn theo lịch sử từng từ | “M1, M4, M5” |
| M6 | Thống kê | “M6” |
| M7 | Từ điển cá nhân | “M7” |
| M8 | Sổ lỗi sai | “M8” |
| M9 | Nghe chép | “M9” |
| M10 | Hôm nay học gì | “M10” |
| M11, M12 | Kiểm thử hồi quy, tối ưu, nghiệm thu | “M11, M12” |

Hai chỗ gộp mốc: M2 với M3 vì bảng phân biệt dùng các từ mới thêm; M1, M4, M5 vì cùng dựa trên lớp dữ liệu mới. M9 đứng trước M8 vì luyện lại câu gõ dùng chung phần chấm.

## Quay lại

Gỡ từng mốc bằng `git revert` theo thứ tự mới trước, cũ sau. Mỗi commit từ “M2, M3” tới “M10” đã được mở thử 12 màn trên trình duyệt, không lỗi.
