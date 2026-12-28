#!/usr/bin/env python3
"""src/*.txt -> data/*.js, with checks. Run: python3 tools/build.py"""
import json, re, sys, pathlib, hashlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'src', ROOT / 'data'
FIGS = {'stitch','ebb','fuel','bowel','feed','trauma','edge','sinus','incis','heal','sore','comp','scar','mela'}
TOOLS = {'need','gcs'}
bad, warn = [], []
err = lambda w, m: bad.append(f'{w}: {m}')
AR = '\u0621-\u064A'

def text_ok(w, s):
    if s.count('==') % 2: err(w, 'odd == in: ' + s[:90])
    z = re.sub(r'(^|[\s(،=:])[وفبكل](?=[A-Za-z])', r'\1', s)  # one-letter prefixes may touch; the page adds a thin gap
    if re.search(f'[{AR}][A-Za-z]|[A-Za-z][{AR}]', z): err(w, 'Arabic and English letters touch: ' + s[:90])
    if re.search(r'الـ(?=\S)', s) and not re.search(r'الـ(==|\()', s): err(w, 'الـ without a space: ' + s[:90])
    if '  ' in s: err(w, 'double space: ' + s[:90])

def slides(s):
    out = set()
    for x in re.split(r'[,+]\s*', s.strip()):
        a, _, b = x.partition('-')
        out |= set(range(int(a), int(b or a) + 1))
    return out

def stem(w, s):
    k = re.findall(r'\{(.+?)\}', s)
    q = re.sub(r'[{}]', '', s).strip()
    text_ok(w, q)
    if re.search(f'[{AR}]', q): err(w, 'Arabic in stem')
    return q, k

HEAD = re.compile(r'^(Q|i) ([CMDXLG])([123]) (\S+?|[\d, +-]+?) ~ (.+)$')
def parse(path):
    lec, part, cur, body = None, None, None, None
    for n, raw in enumerate(path.read_text('utf8').split('\n'), 1):
        w, s = f'{path.name}:{n}', raw.rstrip()
        if not s: continue
        t, _, r = s.partition(' ')
        if t == '@':
            a = [x.strip() for x in r.split('|')]
            lec = dict(id=a[0], title=a[1], ar=a[2], sec=a[3], intro='', parts=[], m=[])
            if a[0][0] == 'x': part = dict(id='x', title='', sl='', body=[], quiz=[], cards=[]); lec['parts'].append(part)
        elif t == '>': lec['intro'] = r; text_ok(w, r)
        elif t == '#':
            a = [x.strip() for x in r.split('|')]
            part = dict(id=a[0], title=a[1], sl=a[2].replace(' ', ''), body=[], quiz=[], cards=[]); lec['parts'].append(part)
            text_ok(w, a[1])
        elif t == '~':  # one English fact for the capsule at the top of the home page
            m = re.search(r' \{([\d, -]+)\}$', r)
            if not m or not slides(m[1]) <= slides(part['sl']): err(w, 'fact without a slide of its own part')
            if part.get('fact'): err(w, 'second fact')
            part['fact'] = re.sub(r' \{[^}]*\}$', '', r); text_ok(w, part['fact'])
            if re.search(f'[{AR}]', part['fact']) or len(part['fact'].replace('==', '')) > 56: err(w, 'a fact is English and at most 56 letters')
        elif t == 'Q':
            m = HEAD.match(s)
            if not m: err(w, 'bad question line'); continue
            q, k = stem(w, m[5]); cur = dict(q=q, k=k, o=[], a=None, w=[], e='', t=m[2], v=int(m[3]), s=m[4], at=w); part['quiz'].append(cur)
        elif t in '+-' and cur is not None and body is None:
            o, sep, y = r.partition(' // ')
            if t == '+':
                if cur['a'] is not None: err(w, 'second correct option')
                cur['a'] = len(cur['o'])
                if sep: err(w, 'reason on the correct option')
            elif not sep: err(w, 'wrong option without a reason')
            text_ok(w, y); cur['o'].append(o.strip()); cur['w'].append(y.strip())
        elif t == '=' and cur is not None: cur['e'] = r; text_ok(w, r); cur = None
        elif t == 'E':
            a = [x.strip() for x in r.split('|')]; body = None
            cur = None; em = dict(p=a[0], t=a[1], lead=a[2], o=[], w=[], q=[], at=w); lec['m'].append(em)
        elif t == 'o':
            o, sep, y = r.partition(' // ')
            if not sep: err(w, 'matching option without description')
            text_ok(w, y); em['o'].append(o.strip()); em['w'].append(y.strip())
        elif t == 'i':
            m = HEAD.match(s)
            if not m: err(w, 'bad matching line'); continue
            hit = [(i, m[5].rfind(f' = {o} ; '), o) for i, o in enumerate(em['o']) if f' = {o} ; ' in m[5]]
            if len(hit) != 1: err(w, f'matching answer found {len(hit)} times'); continue
            i, c, o = hit[0]; q, k = stem(w, m[5][:c]); e = m[5][c + len(o) + 6:].strip(); text_ok(w, e)
            em['q'].append(dict(q=q, k=k, a=i, e=e, t=m[2], v=int(m[3]), s=m[4]))
        elif t == 'N':
            a = [x.strip() for x in r.split(' ; ')]
            if len(a) != 3: err(w, 'N needs 3 fields'); continue
            text_ok(w, a[0]); part['cards'].append([a[0], a[1], a[2]])
            if not slides(a[2]) <= slides(part['sl']): err(w, f'card slide {a[2]} outside part {part["sl"]}')
        elif t == '|':
            cells = [c.strip() for c in s[1:].split('|')]
            for c in cells: text_ok(w, c)
            b = part['body']
            if b and isinstance(b[-1], list) and b[-1][0] == 'T' : b[-1][1].append(cells)
            else: b.append(['T', [cells]])
        elif t == '^':
            a = [x.strip() for x in r.split(' ; ')]
            if len(a) != 4 or a[2] not in ('ok','bad','warn','n'): err(w, 'bad comparison card'); continue
            for c in a: text_ok(w, c)
            b = part['body']
            if b and isinstance(b[-1], dict) and 'cmp' in b[-1]: b[-1]['cmp'].append(a)
            else: b.append(dict(cmp=[a]))
        elif t.startswith('%'):
            kind, name = t[1:], r.strip()
            if name not in (FIGS if kind == 'fig' else TOOLS): err(w, 'unknown ' + s)
            part['body'].append({kind: name})
        elif t in ('##','-','!','?','=>'):
            text_ok(w, r)
            if t == '##':
                m = re.search(r'\{([\d, -]+)\}$', r)
                if not m: err(w, 'heading without slide numbers')
                elif not slides(m[1]) <= slides(part['sl']): err(w, f'heading slides {m[1]} outside part {part["sl"]}')
            part['body'].append(s)
        elif re.match(f'[{AR}A-Z0-9=]', s): text_ok(w, s); part['body'].append(s)
        else: err(w, 'unknown line: ' + s[:60])
    return lec

lecs = [parse(p) for p in sorted(SRC.glob('s*.txt'))]
paper = parse(SRC / 'x1.txt')
for l in lecs:
    for p in l['parts']:
        if not p.get('fact'): err(l['id'] + ' ' + p['id'], 'no fact')
seen, longest, total, kinds, lv = {}, 0, 0, {}, {}
def part_of(sid, sl):
    l = next(x for x in lecs if x['id'] == sid); need = slides(sl)
    return max(l['parts'], key=lambda p: (len(need & slides(p['sl'])), -int(p['id'][1:])))['id']
for l in lecs + [paper]:
    for p in l['parts']:
        rows = [b[1] for b in p['body'] if isinstance(b, list)]
        for t in rows:
            if len({len(r) for r in t}) != 1: err(l['id'] + p['id'], 'table rows differ in length: ' + str(t[0]))
        for i, b in enumerate(p['body']):
            if isinstance(b, list): p['body'][i] = b[1]
        for q in p['quiz']:
            w = q.pop('at')
            if len(q['o']) != 5: err(w, f'{len(q["o"])} options')
            if q['a'] is None: err(w, 'no correct option'); continue
            if not q['e']: err(w, 'no explanation')
            if len({o.lower() for o in q['o']}) != len(q['o']): err(w, 'repeated option')
            if q['q'].lower() in seen: err(w, 'same stem as ' + seen[q['q'].lower()])
            seen[q['q'].lower()] = w
            if (q['t'] == 'X') != bool(re.search(r'EXCEPT|is FALSE|NOT TRUE|exception of', q['q'])): err(w, 'X type and wording differ')
            if q['q'][-1] not in '?:.': err(w, 'stem ends with ' + q['q'][-1])
            L = [len(o) for o in q['o']]; total += 1; long = L[q['a']] == max(L) and L.count(max(L)) == 1; longest += long
            if long and L[q['a']] > 1.45 * sorted(L)[-2] and L[q['a']] > 24: warn.append(f'{w}: correct option stands out by length: {q["o"][q["a"]]} / next {sorted(L)[-2]}')
            if q['t'] == 'C' and not q['k']: err(w, 'case without clue words')
            kinds[q['t']] = kinds.get(q['t'], 0) + 1; lv[q['v']] = lv.get(q['v'], 0) + 1
            if l is paper:
                refs = [x.split(':') for x in q['s'].split(',')]; q['l'], q['s'] = refs[0]; q['p'] = part_of(q['l'], q['s']); q['s'] = q['s'].replace('+', ', ')
            elif not slides(q['s']) <= slides(p['sl']): err(w, f'slide {q["s"]} outside part {p["sl"]}')
    for m in l['m']:
        w = m.pop('at')
        if len(m['q']) != 5: err(w, f'{len(m["q"])} matching items')
        if not 7 <= len(m['o']) <= 10: err(w, f'{len(m["o"])} matching options')
        if m['o'] != sorted(m['o'], key=lambda s: s.lower().replace("'", '')): err(w, 'matching options are not alphabetical')
        if len({q['a'] for q in m['q']}) != len(m['q']): warn.append(w + ': an option is used twice')
        ls = set() if l is paper else set().union(*[slides(p['sl']) for p in l['parts']])
        for q in m['q']:
            if q['q'].lower() in seen: err(w, 'same stem as ' + seen[q['q'].lower()])
            seen[q['q'].lower()] = w
            if l is paper: 
                refs = [x.split(':') for x in q['s'].split(',')]; q['l'], q['s'] = refs[0]; q['p'] = part_of(q['l'], q['s']); q['s'] = q['s'].replace('+', ', ')
            else:
                if not slides(q['s']) <= ls: err(w, f'slide {q["s"]} not in the lecture')
                q['p'] = part_of(l['id'], q['s'])
nq = sum(len(p['quiz']) for l in lecs for p in l['parts']); nm = sum(len(m['q']) for l in lecs for m in l['m'])
print(f'{len(lecs)} lectures, {sum(len(l["parts"]) for l in lecs)} parts, {nq} questions, {nm} matching items, {sum(len(p["cards"]) for l in lecs for p in l["parts"])} cards; paper {len(paper["parts"][0]["quiz"])} + {sum(len(m["q"]) for m in paper["m"])}')
print('types', kinds, 'levels', lv, f'correct is the single longest option: {longest}/{total} = {100*longest//total}%')
for x in warn: print('  note', x)
if bad:
    print(len(bad), 'errors'); [print('  ', x) for x in bad]; sys.exit(1)
OUT.mkdir(exist_ok=True)
js = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
for l in lecs: (OUT / (l['id'] + '.js')).write_text('LECS.push(' + js(l) + ');\n', 'utf8')
(OUT / 'paper1.js').write_text('window.PAPER=' + js(dict(q=paper['parts'][0]['quiz'], m=paper['m'])) + ';\n', 'utf8')
print('written', sum(f.stat().st_size for f in OUT.glob('*.js')) // 1024, 'KB')
# each css/js address carries a mark of its content, so a phone never keeps an old copy after an update
page = ROOT / 'index.html'
mark = lambda m: f'{m[1]}?v={hashlib.sha256((ROOT / m[1]).read_bytes()).hexdigest()[:8]}"'
page.write_text(re.sub(r'((?:css|js|data)/[\w.]+\.(?:css|js))(?:\?v=\w+)?"', mark, page.read_text('utf8')), 'utf8')
