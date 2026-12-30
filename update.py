"""每天抓部落格：只存週數、篇題、讀經章節與文章編號（不存內文），寫進 site/weeks.json。"""
import html, json, os, pathlib, re, urllib.parse, urllib.request

BLOG = 'https://blog.udn.com'
OUT = pathlib.Path(__file__).parent / 'site' / 'weeks.json'
LINK = re.compile(r'<a href="https://blog\.udn\.com/ymch130/(\d+)"[^>]*>\s*晨興聖言-([^<]+?)\s*[(（]W(\d+)-(綱目|outline|[1-6])[)）]\s*</a>')

def get(path):
    req = urllib.request.Request(BLOG + path, headers={'User-Agent': 'Mozilla/5.0'})
    return urllib.request.urlopen(req, timeout=30).read().decode('utf-8')

def to_supabase(data, key):
    rows = [{'series': data['series'], **{k: w[k] for k in ('n', 'title', 'reading', 'posts')}} for w in data['weeks']]
    urllib.request.urlopen(urllib.request.Request(
        'https://gserdnkovlwfdgcaguqe.supabase.co/rest/v1/shenyan_weeks', json.dumps(rows).encode(),
        {'apikey': key, 'Authorization': f'Bearer {key}', 'Content-Type': 'application/json',
         'Prefer': 'resolution=merge-duplicates'}), timeout=30)

def index(page, old):
    """列表頁 -> 最新系列的各週文章編號；同系列的舊週數保留。"""
    found = LINK.findall(page)
    if not found:
        raise SystemExit('列表頁找不到晨興聖言文章，部落格格式可能改了')
    series = html.unescape(max(found, key=lambda f: int(f[0]))[1])
    weeks = {w['n']: w for w in old.get('weeks', [])} if old.get('series') == series else {}
    for pid, name, n, day in found:
        if html.unescape(name) != series:
            continue
        w = weeks.setdefault(int(n), {'n': int(n), 'title': '', 'reading': '', 'posts': [None] * 7})
        w['posts'][int(day) if day.isdigit() else 0] = int(pid)
    return {'series': series, 'weeks': [weeks[n] for n in sorted(weeks)]}

def outline(page):
    """綱目文章 -> (篇題, 讀經, 中文綱目文字)。經台灣福音書房授權使用（使用者 2026-12-29 說明）。"""
    text = re.sub(r'<(script|style).*?</\1>', '', page, flags=re.S)
    text = html.unescape(re.sub(r'<[^>]+>', '', re.sub(r'<br\s*/?>|</p>|</div>', '\n', text)))
    lines = [l.strip() for l in text.split('\n') if l.strip()]
    # 兩種排版：「第二週 • 綱目／篇題／代碼／讀經」或「第一週 篇題／代碼／讀經」
    r = next((k for k, l in enumerate(lines) if l.startswith('讀經：') and k >= 2), None)
    if r is None:
        return '', '', ''
    title = re.sub(r'—\s+', '—', re.sub(r'^第.{1,3}週[\s•]*', '', lines[r - 2]))
    start = next(k for k in range(r - 1, -1, -1) if re.match(r'第.{1,3}週', lines[k]))
    # 中文到英文版「Week …」為止；找不到結尾就不收，避免把網頁頁尾抓進來
    end = next((k for k in range(r, len(lines)) if lines[k].startswith('Week ')), None)
    return title, lines[r][3:], '\n'.join(lines[start:end]) if end else ''

FHL = 'https://bible.fhl.net/json/qb.php?'  # 信望愛聖經網站公開介面，恢復本
ALIAS = {'約壹': '約一', '約貳': '約二', '約參': '約三', '約叁': '約三'}

def num(s):
    """章數：二一 -> 21，十四 -> 14。"""
    d = '〇一二三四五六七八九'
    if '十' not in s:
        return int(''.join(str(d.index(c)) for c in s))
    a, b = s.split('十')
    return (d.index(a) if a else 1) * 10 + (d.index(b) if b else 0)

def ranges(reading):
    """'歌一1～二7，約十四21、23' -> [(書, 起章, 起節, 迄章, 迄節)]；沒寫書名或章就沿用前一個。"""
    n, out, book, chap = '〇一二三四五六七八九十', [], '', 0
    point = rf'([{n}]*)(\d+)'
    for seg in re.split(r'[，,；;、]', reading):
        m = re.fullmatch(rf'\s*([^\d{n}～~\s]*){point}(?:[上下])?(?:[～~]{point}(?:[上下])?)?\s*', seg)
        if not m:
            continue
        b, c1, v1, c2, v2 = m.groups()
        book = b or book
        chap = num(c1) if c1 else chap
        end = num(c2) if c2 else chap
        out.append((book, chap, int(v1), end, int(v2 or v1)))
        chap = end
    return out

def verses(reading):
    n = lambda c: ('' if c < 20 else '〇一二三四五六七八九'[c // 10]) + ('十' if 10 <= c < 20 else '') + ('〇一二三四五六七八九'[c % 10] if c % 10 or c >= 20 else '')
    out, cache = [], {}
    for book, c1, v1, c2, v2 in ranges(reading):
        for c in range(c1, c2 + 1):
            if (book, c) not in cache:
                q = urllib.parse.urlencode({'chineses': ALIAS.get(book, book), 'chap': c, 'version': 'recover', 'gb': 0})
                req = urllib.request.Request(FHL + q, headers={'User-Agent': 'Mozilla/5.0'})
                cache[book, c] = json.load(urllib.request.urlopen(req, timeout=30))['record']
            out += [{'r': f"{book}{n(c)}{x['sec']}", 't': x['bible_text'].strip()} for x in cache[book, c]
                    if (c > c1 or x['sec'] >= v1) and (c < c2 or x['sec'] <= v2)]
    return out

if __name__ == '__main__':
    old = json.loads(OUT.read_text('utf-8')) if OUT.exists() else {}
    data = index(get('/ymch130/article?f_UA=pc'), old)
    for w in data['weeks']:
        if not w.get('text') and w['posts'][0]:
            w['title'], w['reading'], w['text'] = outline(get(f"/mobile/ymch130/{w['posts'][0]}"))
    for w in data['weeks']:
        if w.get('reading') and not w.get('verses'):
            try:
                w['verses'] = verses(w['reading'])
            except Exception as e:  # 經文抓不到不擋部署，明天再試
                print('經文抓取失敗：', e)
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', 'utf-8')
    print(data['series'], [w['n'] for w in data['weeks']])
    if os.environ.get('SUPABASE_SERVICE_KEY'):   # 沒設定密鑰時只更新 weeks.json
        to_supabase(data, os.environ['SUPABASE_SERVICE_KEY'])
