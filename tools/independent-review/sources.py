"""Đọc bản PDF và dữ liệu Unicode đã tải riêng. Không cần mạng."""
import argparse
import csv
import hashlib
from pathlib import Path
import re
import runpy
import zipfile
import fitz

ROOT = Path(__file__).resolve().parents[2]
DOCS = ROOT / 'docs/hsk-3-0/independent-review'
DIGEST = 'd8b6646599bc9a0c9616a4cb06d4b37461f8792f70a3171016d00fcd8eda09ad'


def rows(name):
    with (DOCS / (name + '.tsv')).open(encoding='utf8') as f:
        return list(csv.reader(f, delimiter='\t'))[1:]


def check(ok, msg):
    if not ok:
        raise ValueError(msg)


def glyphs(pdf, index, name, size):
    found = re.findall(r'(\d+)\.\s*([一-鿿])', pdf[index].get_text())
    check(len(found) == size, name)
    check(found == [tuple(r[:2]) for r in rows(name)], f'Sai chữ hoặc sai số thứ tự {name}')


def dictionary(pdf):
    # Cùng hệ tọa độ với verify_pdf.py. Đọc thêm cột từ loại cuối cùng.
    data = rows('tu500')
    counter = 0
    for page in range(79, 92):
        cells = pdf[page].get_text('words')
        for x, y, _, _, index, *_ in cells:
            if x >= 102 or not index.isdigit() or not 1 <= int(index) <= 500:
                continue
            def field(left, right):
                return ''.join(c[4] for c in cells if left <= c[0] < right and abs(c[1]-y) < 5.6).replace('汉考国际', '')
            row = data[counter]
            check([index, field(218, 304), field(430, 580) or '–'] == [row[0], row[1], row[3]], index)
            counter += 1
    check(counter == len(data) == 500, 'Thiếu mục')


def radicals(archive, table):
    chars = {r[1]: r for r in rows('viet100')}
    values = {}
    for line in table.read_text(encoding='utf8').splitlines():
        if line and line[0].isdigit():
            code, _, unified = line.split(';')
            values[code] = chr(int(unified, 16))
    found = set()
    with zipfile.ZipFile(archive) as z, z.open('Unihan_IRGSources.txt') as f:
        for raw in f:
            if b'\tkRSUnicode\t' not in raw:
                continue
            cp, _, rs = raw.decode().split('\t')
            zh = chr(int(cp[2:], 16))
            if zh in chars:
                code = rs.split()[0].split('.')[0]
                check(chars[zh][6:8] == [code, values[code]], zh)
                found.add(zh)
    check(len(found) == 100, 'Thiếu bộ tra cứu')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('pdf', type=Path)
    parser.add_argument('--unicode', type=Path, nargs=2, metavar=('ZIP', 'RADICALS'))
    args = parser.parse_args()
    check(hashlib.sha256(args.pdf.read_bytes()).hexdigest() == DIGEST, 'Khác bản PDF, cần rà lại vị trí')
    reader = runpy.run_path(str(ROOT / 'tools/hsk3-stage3/verify_pdf.py'))
    with fitz.open(args.pdf) as pdf:
        reader['words'](pdf)
        reader['grammar'](pdf)
        dictionary(pdf)
        glyphs(pdf, 376, 'viet100', 100)
        glyphs(pdf, 377, 'viet150', 150)
    print('Khớp 500 mục và nhãn, 2 từ bù, 78 mục ngữ pháp, 100 + 150 chữ.')
    if args.unicode:
        radicals(*args.unicode)
        print('Khớp bộ tra cứu của 100 chữ.')
    else:
        print('Chưa kiểm bộ tra cứu trong lần chạy này.')
