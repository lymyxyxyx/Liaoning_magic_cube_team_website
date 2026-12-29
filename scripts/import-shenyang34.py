"""Extract only bib numbers and display names from the Cubing China sign-in sheet."""
import json
import sys
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

with zipfile.ZipFile(sys.argv[1]) as book:
    strings = [''.join(s.itertext()) for s in ET.fromstring(book.read('xl/sharedStrings.xml'))]
    rows = ET.fromstring(book.read('xl/worksheets/sheet1.xml')).findall('.//{*}row')
    roster = {}
    for row in rows:
        cells = {}
        for cell in row.findall('{*}c'):
            col = cell.get('r')[0]
            if col not in ('A', 'B', 'C'):
                continue
            value = cell.findtext('{*}v', '')
            cells[col] = strings[int(value)] if value and cell.get('t') == 's' else value
        if row is rows[0]:
            assert cells == {'A': 'No.', 'B': 'Name', 'C': 'Local name'}
            continue
        number = cells['A']
        name = cells.get('C', '').strip() or cells['B'].strip()
        if not number.isdecimal() or number in roster or not name:
            raise ValueError('Invalid or duplicate bib, or missing name')
        roster[number] = name

target = Path('data/shenyang34-roster.json')
with target.open('x') as output:
    json.dump(roster, output, ensure_ascii=False)
print(len(roster), 'players,', len(set(roster.values())), 'distinct names')
