from update import index, outline
a = lambda i, t: f'<a href="https://blog.udn.com/ymch130/{i}" >晨興聖言-{t}</a>'
page = a(20, '新系列(W2-綱目)') + a(21, '新系列(W2-3)') + a(11, '新系列(W1-outline)') + a(5, '舊-系列(W9-6)')
d = index(page, {'series': '新系列', 'weeks': [{'n': 3, 'title': 't', 'reading': '', 'posts': [None] * 7}]})
assert d['series'] == '新系列' and [w['n'] for w in d['weeks']] == [1, 2, 3]
assert d['weeks'][1]['posts'] == [20, None, None, 21, None, None, None]
assert outline('<p>第二週 • 綱目</p><p>甲—&nbsp;乙</p><p>code</p><p>讀經：歌二8</p>') == ('甲—乙', '歌二8', '')
assert outline('<p>第一週&nbsp; 甲—乙</p><p>code</p><p>讀經：歌一1</p>') == ('甲—乙', '歌一1', '')
assert outline('<p>第一週 甲</p><p>code</p><p>讀經：歌一1</p><p>週 一</p><p>Week One</p><p>x</p>')[2] == '第一週 甲\ncode\n讀經：歌一1\n週 一'
print('ok')
