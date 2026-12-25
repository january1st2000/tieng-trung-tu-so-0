"""Đối chiếu ngoại tuyến. Dùng Python 3 và PyMuPDF, không tải hoặc chép PDF."""
from hashlib import sha256
from pathlib import Path
import re
import sys
import unicodedata
import fitz

ROOT = Path(__file__).resolve().parents[2]
TABLES = ROOT / 'tools/hsk3'
DOCS = ROOT / 'docs/hsk-3-0/stage-3-planning'
DIGEST = 'd8b6646599bc9a0c9616a4cb06d4b37461f8792f70a3171016d00fcd8eda09ad'


def check(condition, message):
    if not condition:
        raise ValueError(message)


def norm(text):
    return re.sub(r"[’\s'\-]", "", unicodedata.normalize("NFC", text)).lower()


def rows(path):
    return [line.split('\t') for line in path.read_text(encoding='utf8').splitlines()[1:]]


def words(pdf):
    expected = rows(TABLES / 'words.tsv')
    wanted = set(range(1, 501)) | {537, 771}
    found = []
    for i in range(79, 99):
        tokens = pdf[i].get_text('words')
        for x, y, _, _, n, *_ in tokens:
            if x > 102 or not n.isdigit() or int(n) not in wanted:
                continue

            def at(low, high):
                return ''.join(t[4] for t in tokens if low <= t[0] < high and abs(t[1] - y) < 5.6)

            # Cấp trong ngoặc biểu thị nghĩa mở rộng. Giữ chỉ số nghĩa trên từ.
            actual = (at(124, 215)[:1], at(218, 304), norm(at(307, 430)).replace("汉考国际", ""))
            level, word, py = expected[int(n)-1]
            check(int(n) == sorted(wanted)[len(found)] and i == 79 + (int(n)-1)//40, f'STT/trang {n}')
            check(actual == (level, word, norm(py)), f'{n} {actual} ≠ {expected[int(n)-1]}')
            found.append(actual)
    check(len(found) == len(wanted), f'Chỉ thấy {len(found)} mục')


def grammar(pdf):
    # Các ô gộp không lặp lại tiêu đề ở dòng sau. Kiểm nội dung mỗi
    # dòng theo thứ tự, kèm vị trí tiêu đề trong đoạn đã đọc trên cùng trang.
    records = [r for r in rows(TABLES / 'grammar.tsv') if r[0] == '2']
    check(len(records) == 78, 'Số mục ngữ pháp')
    for page, first, last in [(386, 1, 34), (387, 35, 65), (388, 66, 78)]:
        body = re.sub(r'\s|（[1-4]）|：', '', pdf[page+2].get_text().split('汉考国际')[0])
        pos = 0
        for num in range(first, last+1):
            _, index, topic = records[num-1][:3]
            check(index == str(num), topic)
            *labels, value = topic.split('：')
            start = body.find(value, pos)
            check(start != -1 and all(label in body[:start] for label in labels),
                  f'Ngữ pháp {page} #{num} {topic}')
            pos = start + len(value)


def writing(pdf):
    body = pdf[376].get_text()
    check('HSK（一级）~（二级）书写字' in body and '\n374\n' in body, 'Trang chữ viết')
    letters = re.findall(r'(\d+)\.\s*([一-龥])', body)
    target = [(r[0], r[1]) for r in rows(DOCS / 'chu-viet.tsv')]
    check(letters == target and len(letters) == len(set(x for _, x in letters)) == 100,
          'Sai thứ tự hoặc chữ viết tay')


if __name__ == '__main__':
    file = Path(sys.argv[1])
    check(sha256(file.read_bytes()).hexdigest() == DIGEST, 'Sai phiên bản PDF')
    with fitz.open(file) as pdf:
        check(len(pdf) == 406, 'Số trang')
        words(pdf)
        grammar(pdf)
        writing(pdf)
    print('Đối chiếu PDF gốc • 500 mục từ và 2 từ bù, 78 mục ngữ pháp, 100 chữ viết')
