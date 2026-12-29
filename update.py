"""每天抓部落格：只存週數、篇題、讀經章節與文章編號（不存內文），寫進 site/weeks.json。"""
import html, json, os, pathlib, re, urllib.request

BLOG = 'https://blog.udn.com'
OUT = pathlib.Path(__file__).parent / 'site' / 'weeks.json'
LINK = re.compile(r'<a href="https://blog\.udn\.com/ymch130/(\d+)"[^>]*>\s*晨興聖言-([^<]+?)\s*[(（]W(\d+)-(綱目|outline|[1-6])[)）]\s*</a>')

def get(path):
    req = urllib.request.Request(BLOG + path, headers={'User-Agent': 'Mozilla/5.0'})
    return urllib.request.urlopen(req, timeout=30).read().decode('utf-8')

def to_supabase(data, key):
    rows = [{'series': data['series'], **w} for w in data['weeks']]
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
    """綱目文章 -> (篇題, 讀經)。"""
    text = re.sub(r'<(script|style).*?</\1>', '', page, flags=re.S)
    text = html.unescape(re.sub(r'<[^>]+>', '', re.sub(r'<br\s*/?>|</p>|</div>', '\n', text)))
    lines = [l.strip() for l in text.split('\n') if l.strip()]
    # 兩種排版：「第二週 • 綱目／篇題／代碼／讀經」或「第一週 篇題／代碼／讀經」
    r = next((k for k, l in enumerate(lines) if l.startswith('讀經：') and k >= 2), None)
    if r is None:
        return '', ''
    title = re.sub(r'^第.{1,3}週[\s•]*', '', lines[r - 2])
    return re.sub(r'—\s+', '—', title), lines[r][3:]

if __name__ == '__main__':
    old = json.loads(OUT.read_text('utf-8')) if OUT.exists() else {}
    data = index(get('/ymch130/article?f_UA=pc'), old)
    for w in data['weeks']:
        if not w['title'] and w['posts'][0]:
            w['title'], w['reading'] = outline(get(f"/mobile/ymch130/{w['posts'][0]}"))
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', 'utf-8')
    print(data['series'], [w['n'] for w in data['weeks']])
    if os.environ.get('SUPABASE_SERVICE_KEY'):   # 沒設定密鑰時只更新 weeks.json
        to_supabase(data, os.environ['SUPABASE_SERVICE_KEY'])
