# Bản nháp (chưa hiển thị trên web)

Thư mục này **không** được `npm run build` đưa lên web, và các bài dưới đây **chưa** nằm trong `built` (`assets/data/course.js`). Học viên không thấy gì thay đổi.

Toàn bộ bài đọc, câu hỏi, bài nói, bài viết và bài Extra trong đây là **soạn mới**, không trích từ sách. Audio là bản ghi thật của ELLLO (xem cuối trang).

| File | Đã có | Còn thiếu |
| --- | --- | --- |
| `u15.js` · Unit 15 (Work) | Warm-up · 2 bài nghe · 2 bài đọc (tô vàng bằng chứng) · speaking (phrase, nối, information gap, role play) · writing (bài mẫu + nhiệm vụ) | Nhóm từ và bài tập sách (tr. 60–63) · quick check + wrap |
| `hw15.js` · Homework Unit 15 | Listening (2 bài, 8 câu) · Reading B1 (True/False/Not given) · Writing · Speaking | Từ vựng và word formation (theo danh sách từ của sách) |
| `u105.js` · Review 5 | 3 bài Extra ngữ pháp, 30 câu (Unit 13–14) | Bài tập sách (tr. 64–65) · Extra từ vựng (Unit 15) · thứ tự Grammar/Vocabulary theo sách. Hai chặng `vocab` và `review` đang để trống |
| `hw105.js` · Homework Review 5 | 50 câu ngữ pháp (Unit 13–14) | 50 câu từ vựng |

Từ vựng được dạy trước trong `u15.js` là từ lấy từ bài nghe, bài đọc và bài nói, **chưa đối chiếu** với danh sách từ của sách. Khi có trang sách cần rà lại phần này.

## Cần gì để hoàn thành

**Trang sách** (số trang in trên sách; trang PDF thấp hơn 2):

| Phần | Trang in | Trang PDF |
| --- | --- | --- |
| Unit 15 | 60–63 | 58–61 |
| Review 5 | 64–65 | 62–63 |
| Unit 16 | 66–68 | 64–66 |
| Unit 17 | 69–71 | 67–69 |
| Unit 18 | 72–75 | 70–73 |
| Review 6 | 76–77 | 74–75 |

## Khi ghép vào web

1. Bổ sung phần còn thiếu, rồi chuyển `uNN.js` sang `assets/data/units/`, `hwNN.js` sang `assets/data/homework/`.
2. Thêm số bài vào `built` trong `course.js`, cập nhật `tests/content.test.mjs`, `README.md`, `SOURCES.md`, rồi chạy `npm test`.
3. Homework Unit 15 cần đủ 6 phần: dòng hướng dẫn đầu trang homework ghi sẵn "all six parts".

Ghép thử ngay bây giờ thì 6 test sẽ đỏ, đều do thiếu nội dung sách (chặng từ vựng, số câu luyện tập, số phần homework, bài tập và homework từ vựng của Review 5).

## Audio của Unit 15

| Unit | Use | Recording | MP3 |
| --- | --- | --- | --- |
| 15 | Listening 1 | ELLLO Sound Grammar A2-01 · Conversation 1 · *What do you do?* – <https://elllo.org/book/A2/A2-01-Present-Simple.html> | `https://elllo.org/Audio/SoundGrammar/A2-Audio4x/A2-01-1-Present-Simple-Job.mp3` (0:33) |
| 15 | Listening 2 | ELLLO Sound Grammar A2-11 · Conversation 2 · *A new job* – <https://elllo.org/book/A2/A2-11-Adverbs-of-Degree.html> | `https://elllo.org/Audio/SoundGrammar/A2-Audio4x/A2-11-2-Adverbs-of-Degree-Job.mp3` (0:39) |
| 15 | Homework 1 | ELLLO One Minute English A2-040 · *What is your job?* – <https://elllo.org/video/A2BEG/A2-040-HAZAL-WHAT-IS-YOUR-JOBmp4.htm> | `https://elllo.org/Audio/1ME-A2BEG/A2-040-HAZAL-WHAT-IS-YOUR-JOB.mp3` (0:59) |
| 15 | Homework 2 | ELLLO Sound Grammar A2-08 · Conversation 1 · *A long way to work* – <https://elllo.org/book/A2/A2-08-Adjectives.html> | `https://elllo.org/Audio/SoundGrammar/A2-Audio4x/A2-08-1-Adjectives.mp3` (0:38) |

Kiểm tra ngày 23/12/2026: tải và giải mã cả 4 file, đối chiếu từng đáp án với lời thoại in trên trang bài học, phát thử trong Chromium (không gửi referer). **Chưa ai nghe bằng tai** để xác nhận giọng đọc khớp lời thoại, nên nghe một lượt trước khi dạy. Cả 4 bản ghi chưa dùng ở Unit nào khác.
