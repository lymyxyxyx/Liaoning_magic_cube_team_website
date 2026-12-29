"""Extract gender markers from valid mainland ID numbers, never save the numbers."""
import datetime
import json
import re
import sys
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET


def gender_from_id(number):
    number = number.strip().upper()
    if not re.fullmatch(r'\d{17}[\dX]', number):
        return None
    try:
        datetime.datetime.strptime(number[6:14], '%Y%m%d')
    except ValueError:
        return None
    weights = (7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2)
    if '10X98765432'[sum(int(n) * w for n, w in zip(number[:17], weights)) % 11] != number[-1]:
        return None
    return '男' if int(number[16]) % 2 else '女'


with zipfile.ZipFile(sys.argv[1]) as book:
    strings = [''.join(s.itertext()) for s in ET.fromstring(book.read('xl/sharedStrings.xml'))]
    rows = ET.fromstring(book.read('xl/worksheets/sheet1.xml')).findall('.//{*}row')
    genders = {}
    for row in rows[1:]:
        cells = {}
        for cell in row.findall('{*}c'):
            col = cell.get('r')[0]
            if col not in ('A', 'N'):
                continue
            value = cell.findtext('{*}v', '')
            cells[col] = strings[int(value)] if value and cell.get('t') == 's' else value
        gender = gender_from_id(cells.get('N', ''))
        if cells.get('A', '').isdecimal() and gender:
            genders[cells['A']] = gender

target = Path('data/shenyang34-genders.json')
target.write_text(json.dumps(genders, ensure_ascii=False), encoding='utf-8')
print(f'识别 {len(genders)} 人，未知 {len(rows)-1-len(genders)} 人')
