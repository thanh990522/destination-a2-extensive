# Bản nháp (chưa hiển thị trên web)

Thư mục này **không** được `npm run build` đưa lên web, và các bài dưới đây **chưa** nằm trong `built` (`assets/data/course.js`). Học viên không thấy gì thay đổi.

Toàn bộ nội dung trong đây là **soạn mới**, không trích từ sách.

| File | Đã có | Còn thiếu |
| --- | --- | --- |
| `u15.js` · Unit 15 (Work) | Warm-up · 2 bài đọc (tô vàng bằng chứng) · speaking (phrase, nối, information gap, role play) · writing (bài mẫu + nhiệm vụ) | Nhóm từ và bài tập sách (tr. 60–63) · 2 bài nghe · quick check + wrap |
| `hw15.js` · Homework Unit 15 | Reading B1 (True/False/Not given) · Writing · Speaking | Từ vựng và word formation (theo danh sách từ của sách) · Listening |
| `u105.js` · Review 5 | 3 bài Extra ngữ pháp, 30 câu (Unit 13–14) | Bài tập sách (tr. 64–65) · Extra từ vựng (Unit 15) · thứ tự Grammar/Vocabulary theo sách |
| `hw105.js` · Homework Review 5 | 50 câu ngữ pháp (Unit 13–14) | 50 câu từ vựng |

Từ vựng được dạy trước trong `u15.js` là từ lấy từ bài đọc và bài nói, **chưa đối chiếu** với danh sách từ của sách. Khi có trang sách cần rà lại phần này.

## Cần gì để hoàn thành

1. **Trang sách** (số trang in trên sách; trang PDF thấp hơn 2):

   | Phần | Trang in | Trang PDF |
   | --- | --- | --- |
   | Unit 15 | 60–63 | 58–61 |
   | Review 5 | 64–65 | 62–63 |
   | Unit 16 | 66–68 | 64–66 |
   | Unit 17 | 69–71 | 67–69 |
   | Unit 18 | 72–75 | 70–73 |
   | Review 6 | 76–77 | 74–75 |

2. **Quyền truy cập `elllo.org`** trong môi trường cloud, để tải và kiểm tra audio.

## Khi ghép vào web

Chuyển `uNN.js` sang `assets/data/units/`, `hwNN.js` sang `assets/data/homework/`, bổ sung phần còn thiếu, thêm số bài vào `built` trong `course.js`, cập nhật test và tài liệu, rồi chạy `npm test`.
