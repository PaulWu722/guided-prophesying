{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DN = '一二三四五六';
const SITE = 'https://blog.udn.com/mobile/ymch130';
// weeks.json is rebuilt daily from the blog by update.py
let SERIES = '', WEEKS = [];
const weekKey = w => hash('blog|' + SERIES + '|' + w.n);
const postLinks = w => `<p class="links">${w.posts.map((id, i) => id ? `<a href="${SITE}/${id}" target="_blank" rel="noopener">${i ? '週' + '一二三四五六'[i - 1] : '綱目'}</a>` : '').join('')}</p>`;
const PFX = 'shenyan.v1.m.';
const PARTNUM = '一二三四五六七八九十';

const PARTS = [
  { id: 'open', name: '開頭的話', note: '鳥瞰', steps: [
    { id: 'o1', t: '篇題（解題）', ref: 'title', fields: [
      ['o1k', '關鍵字', '篇題裡的關鍵字。', 'hide'],
      ['o1p', '白話篇題', '用三到四句話把篇題用白話的方式講過一遍。', 'hide'],
      ['o1a', '項目', '這篇篇題講的是什麼？用一句話說出主題的項目。'],
      ['o1b', '屬性', '這個項目有什麼特點、對比或層次？'],
      ['o1c', '負擔', '這篇信息盼望我們看見什麼、經歷什麼？'],
      ['o1d', '根據', '篇題根據哪些經文、哪段職事的話？']],
      tips: ['先把篇題唸幾遍，圈出關鍵辭。', '解題不是解釋每個字，而是幫聖徒一聽就抓住這篇的重點。', '四個欄位不必都很長，抓住要點就好。'] },
    { id: 'o2', t: '經文', ref: 'verses', fields: [
      ['o2a', '經文如何產生篇題', '哪幾節經文直接帶出篇題？它們怎麼說？'],
      ['o2b', '經文的啟示與真理', '從經文、註解與串珠，你看見什麼啟示和真理？']],
      tips: ['把讀經的經文從頭讀一遍，找出直接產生篇題的那幾節。', '對照恢復本的註解與串珠，留意關鍵辭的意義。', '說出經文裡的啟示與真理，不只是重述內容。'] },
    { id: 'o3', t: '綱要思路', ref: 'outline', dyn: true, fields: [
      ['o3s', '分段與鑰字', '把大點分組，寫下每一組的鑰字。', 'hide'],
      ['o3w', '大點與中點關鍵詞', '各大點和底下中點圈出的關鍵詞。', 'hide'],
      ['o3a', '大點相串', '把所有大點連起來，說出這篇信息的脈絡。']],
      tips: ['先只讀大點，看信息怎樣一步步推進。', '可以用「先…接著…最後…」把大點串成一段話。', '再看每個大點底下的中點，抓住每段的發展。'] }
  ] },
  { id: 'proph', name: '週間申言稿', soon: true, steps: [
    { id: 'p1', t: '主題', ref: 'days', pickDay: true, fields: [
      ['p1a', '我的申言主題', '在左邊先選一天，再點那天綱目裡的一個點，就會帶進這裡；也可以自己改寫。']],
      tips: ['先從週一到週六選一天。', '左邊會列出那天綱目的大點、中點、小點。', '點一個你最有感覺的點，作為申言主題。'] },
    { id: 'p2', t: '經文', ref: 'dayVerses', fields: [
      ['p2a', '主要經文', '選一到三處最能支持主題的經文，並寫下它和主題的關係。']],
      tips: ['左邊列出你主題那一點後面附的經文。', '點經文就能加進「主要經文」，選一到三處就好。', '再寫一兩句，說明這處經文和主題的關係。'] },
    { id: 'p3', t: '啟示與亮光', ref: 'dayBody', fields: [
      ['p3a', '啟示與亮光', '根據主題、經文和當天的職事信息，你看見了什麼？']],
      tips: ['讀當天的綱要與晨興內容，找出點亮主題的話。', '說出「看見了什麼」，而不是「應該作什麼」。', '在左邊選取文字，再按「加入所選文字」就能引用。'] },
    { id: 'p4', t: '應用與經歷', ref: 'dayMinistry', fields: [
      ['p4a', '應用', '引用合適的職事信息，把真理帶到生活的經歷與享受裡。'],
      ['p5a', '經歷（可略過）', '這週主在哪件事上光照你？你怎樣經歷這個真理？']],
      tips: ['從信息選讀中找一段合適的職事信息來應用。', '帶到日常：學校、工作、家庭、召會生活。', '若這週有生活中的光照與經歷，簡短、真實地說，見證基督而不是見證自己。'] }
  ] },
  { id: 'close', name: '總結', soon: true, steps: [
    { id: 'c1', t: '尋求負擔的話', ref: 'review', fields: [
      ['c1a', '本篇重點', '這篇信息最重要的是什麼？'],
      ['c1b', '聖徒的需要', '你觀察到聖徒現在需要什麼？'],
      ['c1c', '召會的水流', '這篇信息和召會目前的水流有什麼關聯？'],
      ['c1d', '負擔的話', '把上面三點合起來，寫下你要說的負擔。']],
      tips: ['回顧這篇的重點，想想聖徒現在的需要。', '結合召會目前的水流與交通。', '最後把負擔濃縮成幾句話。'] },
    { id: 'c2', t: '調整與補充', ref: 'review', fields: [
      ['c2a', '調整不準確的發表', '申言中哪句話說得不夠準確？該怎麼說才準？'],
      ['c2b', '補充不足的部分', '開頭或申言中漏了什麼重要的點？']],
      tips: ['回頭讀左邊自己寫的稿，找出說得不夠準確的地方。', '開頭和申言中有沒有漏掉的重點？', '結語可以修正與補足，讓整篇更完整。'] },
    { id: 'c3', t: '總結', ref: 'review', fields: [
      ['c3a', '總結', '加強開頭的話，綜合申言的見證，作一個總結。']],
      tips: ['呼應開頭的話，把篇題再說得更清楚。', '綜合申言的見證，指出共同的亮光。', '用一兩句話收尾，帶聖徒一同轉向主。'] }
  ] }
];
const STEPS = [];
PARTS.forEach((p, pi) => p.steps.forEach((s, si) => STEPS.push({ ...s, pi, si, part: p })));

/* ---------- 儲存 ---------- */
let msgs = {};
const lsGet = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
const lsDel = k => { try { localStorage.removeItem(k); } catch (e) {} };
function loadLocal() {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PFX)) { const m = lsGet(k); if (m && m.key) msgs[m.key] = m; }
    }
  } catch (e) {}
}
let db = null, uid = null, pend = new Set(), busy = false, pushT = 0;
function setSync(t) { $('sync').textContent = t; }
function saveMsg(m, remote = true) {
  m.upd = Date.now();
  lsSet(PFX + m.key, m);
  if (remote && db) { pend.add(m.key); clearTimeout(pushT); pushT = setTimeout(pushNext, 1500); }
}
function pushNext() {
  if (busy || !db) return;
  const k = pend.values().next().value; if (!k) return;
  pend.delete(k); busy = true;
  const m = msgs[k];
  const p = m ? db.doc('data/users/' + uid + '/' + k).set(JSON.parse(JSON.stringify(m)))
              : db.doc('data/users/' + uid + '/' + k).delete();
  p.then(() => setSync('已存到你的帳號')).catch(() => setSync('已存在這台裝置'))
   .finally(() => { busy = false; pushNext(); });
}
async function connectDb() {
  if (!window.claude || !window.claude.use) return;
  try {
    const [d, u] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    if (!d || !u) return;
    const id = await u.id(); if (!id) return;
    const snap = await Promise.race([d.collection('data/users/' + id).get(), new Promise((_, r) => setTimeout(() => r(new Error('timeout')), 10000))]);
    db = d; uid = id;
    const seen = new Set();
    snap.docs.forEach(ds => {
      const r = JSON.parse(JSON.stringify(ds.data() || {}));
      if (!r.key) return; seen.add(r.key);
      const l = msgs[r.key];
      if (!l || (r.upd || 0) > (l.upd || 0)) { msgs[r.key] = r; lsSet(PFX + r.key, r); }
      else if ((l.upd || 0) > (r.upd || 0)) pend.add(r.key);
    });
    Object.keys(msgs).forEach(k => { if (!seen.has(k)) pend.add(k); });
    setSync('已連到你的帳號');
    pushNext();
    if (view === 'weeks') render();
  } catch (e) { db = null; }
}
/* ---------- 工具 ---------- */
function hash(s) { let h = 5381; for (const c of s) h = ((h << 5) + h + c.codePointAt(0)) >>> 0; return 'm' + h.toString(36); }
function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2200); }
// 有些瀏覽器（內嵌、LINE）不給用 clipboard API，改用舊的 execCommand
function oldCopy(t) {
  const b = Object.assign(document.createElement('textarea'), { value: t, readOnly: true });
  b.style.cssText = 'position:fixed;top:0;opacity:0';
  document.body.append(b); b.focus({ preventScroll: true }); b.select(); b.setSelectionRange(0, t.length);
  let ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
  b.remove(); return ok;
}
async function copy(t) {
  try { await navigator.clipboard.writeText(t); toast('已複製'); }
  catch (e) {
    if (oldCopy(t)) return toast('已複製'); dialog('請手動複製', `<textarea readonly id="cpBox">${esc(t)}</textarea>`, [['關閉', 'btn', closeDlg]]); const b = $('cpBox'); b.focus(); b.select(); }
}
const majors = m => (m.src.outline || []).filter(x => x.lv === 1);
function stepFields(st, m) {
  const f = st.fields.slice();
  if (st.dyn) {
    const mj = majors(m);
    mj.forEach((x, i) => f.push(['o3v' + i, x.n + '、順講', '用三到四句話把這個大點和中點順順地講過一遍。', 'hide']));
    if (mj.length) mj.forEach((x, i) => f.push(['o3m' + i, x.n + '、' + short(x.text, 26), '這一大點底下的中點怎樣發展？用自己的話串起來。']));
    else f.push(['o3b', '大點底下的中點', '每個大點底下的中點怎樣發展？']);
  }
  return f;
}
const short = (s, n) => { s = String(s || '').replace(/—[^—]*$/, ''); return s.length > n ? s.slice(0, n) + '…' : s; };
const filled = (m, st) => stepFields(st, m).filter(f => (m.ans[f[0]] || '').trim()).length;
function progress(m) {
  let a = 0, b = 0;
  STEPS.forEach(st => { if (st.optional) return; const f = stepFields(st, m); b += f.length; a += f.filter(x => (m.ans[x[0]] || '').trim()).length; });
  return b ? a / b : 0;
}

/* ---------- 狀態 ---------- */
let part = 0, view = 'home', cur = null, step = 0, lastField = null, lastSel = '', ins = [];
const curMsg = () => msgs[cur];
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ view, cur, step, part }));

function go(v, key, s) {
  sel = null;
  view = v; if (key !== undefined) cur = key; if (s !== undefined) step = s;
  if (step >= STEPS.length || step < 0) step = 0;
  if (view !== 'home' && view !== 'weeks' && !curMsg()) view = 'home';
  // 開頭的話沒有寫稿步驟頁，做完直接到申言稿
  if (view === 'work' && PARTS[STEPS[step].pi].soon) step = 0;
  if (view === 'work') { part = STEPS[step].pi; if (part === 0) view = 'final'; }
  if (view === 'work' && curMsg()) { curMsg().step = step; lsSet(PFX + cur, curMsg()); }
  render(); window.scrollTo(0, 0);
}

/* ---------- 對話框 ---------- */
function dialog(title, body, acts) {
  $('dlgT').textContent = title; $('dlgBody').innerHTML = body;
  const a = $('dlgAct'); a.innerHTML = '';
  acts.forEach(([t, cls, fn, id]) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = t; if (id) b.id = id; b.onclick = fn; a.appendChild(b); });
  $('dlg').hidden = false;
}
function closeDlg() { $('dlg').hidden = true; }
$('dlg').addEventListener('click', e => { if (e.target === $('dlg')) closeDlg(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('dlg').hidden) closeDlg(); });

function importDlg(targetKey) {
  dialog('補上這篇的信息內容', `
    <ol class="small" style="margin:0 0 10px;padding-inline-start:1.3em">
      <li>打開 <a href="${SITE}" target="_blank" rel="noopener">晨興部落格</a>，開啟本週的文章。</li>
      <li>全選頁面文字並複製（電腦按 Ctrl+A、Ctrl+C；手機長按後選「全選」）。</li>
      <li>貼到下面，系統會自動找出篇題、讀經、綱要和週一到週六的內容。</li></ol>
    <textarea id="pasteBox" placeholder="把整頁文字貼在這裡"></textarea>
    <div id="found" class="found">還沒有貼上內容。</div>
    `,
    [['取消', 'btn ghost', closeDlg], ['更新內容', 'btn pri', () => doImport(targetKey), 'impGo']]);
  $('impGo').disabled = true;
  $('pasteBox').addEventListener('input', () => {
    const p = SY.parse($('pasteBox').value), s = SY.summary(p);
    const f = $('found');
    if (!$('pasteBox').value.trim()) { f.textContent = '還沒有貼上內容。'; $('impGo').disabled = true; return; }
    if (!s.ok) { f.innerHTML = '找不到篇題或綱要。請確認貼上的是晨興聖言整頁的文字。'; $('impGo').disabled = true; return; }
    f.innerHTML = `<b>${esc(p.week)}　${esc(p.title || '（找不到篇題）')}</b><br>
      讀經：${esc(p.reading || '（找不到）')}<br>
      綱要：${s.majors} 個大點、共 ${s.items} 條　·　每日晨興：找到 ${s.days} 天`;
    $('impGo').disabled = false;
  });
  $('pasteBox').focus();
}
function doImport(targetKey) {
  const p = SY.parse($('pasteBox').value);
  const m = msgs[targetKey];
  // 只貼某一部分時，保留先前貼過的其他內容
  if (!p.outline.length) p.outline = m.src.outline || [];
  p.days = { ...m.src.days, ...p.days }; p.reading = p.reading || m.src.reading;
  m.src = p; if (!p.title) p.title = m.title;
  m.title = p.title; m.week = p.week || m.week; m.series = p.series || m.series;
  saveMsg(m); closeDlg(); toast('已載入');
  go(view === 'outline' ? 'outline' : 'work', m.key, step);
}
function delDlg(k) {
  const m = msgs[k];
  dialog('刪除這一篇？', `<p>「${esc(m.title)}」和你寫的稿都會刪除，無法復原。</p>`,
    [['取消', 'btn ghost', closeDlg], ['刪除', 'btn acc', () => {
      delete msgs[k]; lsDel(PFX + k); if (db) { pend.add(k); pushNext(); } closeDlg(); render();
    }]]);
}
/* ---------- 首頁：只選部分 ---------- */
const partName = p => p.name + (p.note ? '（' + p.note + '）' : '');
function renderHome() {
  $('curTitle').textContent = '';
  return `<div class="pick3">${PARTS.map((p, i) => `<button type="button" data-part="${i}"${p.soon ? ' disabled' : ''}>${partName(p)}${p.soon ? '<small>開發中</small>' : ''}</button>`).join('')}</div>`;
}
/* ---------- 第二頁：選週數 ---------- */
function openWeek(n) {
  const w = WEEKS.find(x => x.n === n), k = weekKey(w);
  if (!msgs[k]) msgs[k] = { key: k, wk: n, title: w.title, week: w.week, series: SERIES, ans: {}, day: '', step: 0, created: Date.now(),
    src: { series: SERIES, week: w.week, title: w.title, reading: w.reading, outline: [], days: {} } };
  if (w.outline.length) msgs[k].src.outline = w.outline;
  if (part === 0) return go('outline', k);
  if (part === 1) return go('pday', k);
  go('work', k, STEPS.findIndex(x => x.pi === part));
}
/* ---------- 週間申言稿：先選一天、禱讀當天晨興聖言 ---------- */
function renderPday() {
  const m = curMsg();
  $('curTitle').textContent = '';
  return `<div class="final">
    <button class="btn sm ghost" data-a="weeks">‹ 返回</button>
    <h2 class="sec">${esc(m.week ? m.week + '　' : '')}${esc(m.title)}</h2>
    <p class="ask">要用哪一天的晨興聖言來寫申言稿？</p>
    <div class="pick3">${DN.split('').map(d => `<button type="button" data-pday="${d}"${m.day === d ? ' aria-pressed="true"' : ''}>週${d}</button>`).join('')}</div>
  </div>`;
}
// 禱讀滿 3 分鐘才開放下一步；同一篇同一天只算一次（重新整理會重來）
const waits = {};
function tick() {
  const b = $('wait'); if (!b) return;
  // 測試用：這個瀏覽器有 nowait 記號就不倒數，一般使用者不會有
  const left = lsGet('shenyan.v1.nowait') ? 0 : Math.max(0, Math.ceil((b.dataset.end - Date.now()) / 1000));
  b.disabled = left > 0;
  b.textContent = left ? '禱讀中 ' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0') : b.dataset.label;
}
setInterval(tick, 500);
function renderPread() {
  const m = curMsg(), d = m.day, dd = (m.src.days || {})[d], w = WEEKS.find(x => weekKey(x) === m.key);
  const post = w && w.posts[DN.indexOf(d) + 1];
  const items = (m.src.outline || []).filter(x => x.day === d);
  $('curTitle').textContent = '';
  return `<div class="final">
    <button class="btn sm ghost" data-a="pday">‹ 返回</button>
    <h2 class="sec">${esc(m.week ? m.week + '　' : '')}週${d}　晨興聖言</h2>
    <p class="mut small">${esc(m.title)}</p>
    ${items.length ? `<section class="daybox"><h3>綱目</h3>${olHtml(items.map(x => ({ ...x, day: '' })))}</section>` : '<p class="empty">這天沒有綱目內容。</p>'}
    ${dd && dd.verses.length ? `<section class="wbox"><h3>晨興經文</h3>${versesHtml(dd.verses, false)}</section>` : ''}
    ${dd && dd.body.length ? `<section class="wbox"><h3>晨興餧養</h3>${dd.body.map(p => `<p>${esc(p)}</p>`).join('')}</section>` : ''}
    ${dd && dd.ministry.length ? `<section class="wbox"><h3>信息選讀</h3>${dd.ministry.map(p => `<p>${esc(p)}</p>`).join('')}</section>` : ''}
    ${post ? `<p><a href="${SITE}/${post}" target="_blank" rel="noopener">到部落格讀週${d}的晨興聖言全文</a></p>` : ''}
    <div class="dock"><div class="pray go"><span>請用禱告的靈把這天的晨興聖言禱讀一遍。</span><button class="btn pri" id="wait" data-a="ptopic" data-label="下一步：選主題" data-end="${waits[m.key + d] ??= Date.now() + 180000}" disabled>下一步：選主題</button></div></div>
  </div>`;
}
/* ---------- 開頭的話：篇題與大點 ---------- */
function renderRead() {
  const m = curMsg();
  $('curTitle').textContent = '';
  return `<div class="final">
    <button class="btn sm ghost" data-a="outline">‹ 返回</button>
    <h2 class="sec">${esc(m.week ? m.week + '　' : '')}${esc(m.title)}</h2>
    ${olHtml((m.src.outline || []).filter(x => x.lv === 1).map(x => ({ ...x, day: '' })))}
    <div class="dock"><div class="pray go"><span>請用禱告的靈把篇題和大點禱讀享受一遍。</span><button class="btn pri" id="wait" data-a="solve" data-label="下一步" data-end="${waits[m.key] ??= Date.now() + 180000}" disabled>下一步</button></div></div>
  </div>`;
}
/* ---------- 開頭的話：解篇題 ---------- */
// 螢光筆標記存成「起-迄-顏色」字元區段，每個詞各一個顏色
// t 是標記的對象：'t' 是篇題；數字是綱要第幾條（中點、小點）
const rkey = t => t === 't' ? 'o1ki' : 'mk' + t;
const textOfT = (m, t) => t === 't' ? m.title : ((m.src.outline || [])[t]?.text || '');
const ranges = (m, t = 't') => (m.ans[rkey(t)] || '').split(',').filter(x => x.includes('-')).map(x => x.split('-').map(Number));
const marked = (m, i, t = 't') => ranges(m, t).find(([a, b]) => i >= a && i <= b);
function markAttrs(m, i, t = 't') {
  const r = marked(m, i, t);
  return r ? `aria-pressed="true" data-c="${(r[2] || 0) % 6}"${i === r[0] ? ' data-s' : ''}${i === r[1] ? ' data-e' : ''}` : 'aria-pressed="false"';
}
const markable = (m, t, s) => [...s].map((c, i) =>
  `<button type="button" data-ch="${i}" data-t="${t}" ${markAttrs(m, i, t)}>${esc(c)}</button>`).join('');
const wordsOf = (m, t) => { const ch = [...textOfT(m, t)]; return ranges(m, t).map(([x, y]) => ch.slice(x, y + 1).join('')); };
// 各大點底下圈出的關鍵詞，整理成一段存進 o3w
function sumWords(m) {
  const ol = m.src.outline || []; let cur = null; const out = [];
  ol.forEach((x, i) => {
    if (x.lv === 1) { cur = { n: x.n, w: wordsOf(m, i) }; out.push(cur); }
    else if (cur && x.lv === 2 && ranges(m, i).length) cur.w.push(...wordsOf(m, i));
  });
  m.ans.o3w = out.filter(g => g.w.length).map(g => g.n + '、' + g.w.join('、')).join('\n');
}
function paint(m, from, to, t = 't') {
  let a = Math.min(from, to), b = Math.max(from, to), rs = ranges(m, t);
  const hit = a === b && marked(m, a, t);
  if (hit) rs = rs.filter(r => r[0] !== hit[0]); // 點一下已標的詞：擦掉
  else {
    const over = rs.filter(([x, y]) => y >= a && x <= b);
    over.forEach(([x, y]) => { a = Math.min(a, x); b = Math.max(b, y); });
    rs = rs.filter(r => !over.includes(r));
    const used = rs.map(r => r[2] || 0);
    let c = over[0]?.[2] ?? 0; while (used.includes(c) && c < 5) c++;
    rs = rs.concat([[a, b, c]]).sort((p, q) => p[0] - q[0]);
  }
  m.ans[rkey(t)] = rs.map(r => r.join('-')).join(',');
  if (t === 't') m.ans.o1k = wordsOf(m, 't').join('、'); else sumWords(m);
  saveMsg(m);
  render();
}
let drag = null;
const chAt = e => document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-ch]');
const preview = () => document.querySelectorAll('[data-ch]').forEach(el => {
  const i = +el.dataset.ch;
  el.classList.toggle('hl', !!drag && el.dataset.t === drag.t && i >= Math.min(drag.from, drag.to) && i <= Math.max(drag.from, drag.to));
});
document.addEventListener('pointerdown', e => {
  const el = e.target.closest?.('[data-ch]'); if (!el) return;
  e.preventDefault(); drag = { t: el.dataset.t, from: +el.dataset.ch, to: +el.dataset.ch }; preview();
});
document.addEventListener('pointermove', e => {
  if (!drag) return;
  const el = chAt(e); if (el && el.dataset.t === drag.t) { drag.to = +el.dataset.ch; preview(); } // 只在同一條裡拖
});
document.addEventListener('pointerup', () => {
  if (!drag) return;
  const { t, from, to } = drag; drag = null; preview(); paint(curMsg(), from, to, t === 't' ? 't' : +t);
});
document.addEventListener('pointercancel', () => { drag = null; preview(); });

/* ---------- 開頭的話：圈大點、中點關鍵詞（一個大點一頁） ---------- */
let wp = 0; // 目前在第幾個大點的那一頁
function majorBlocks(m) {
  const ol = m.src.outline || [], out = [];
  ol.forEach((x, i) => { if (x.lv === 1) out.push([i]); else if (out.length && x.lv === 2) out[out.length - 1].push(i); });
  return out;
}
function renderWords() {
  const m = curMsg(), ol = m.src.outline || [], bl = majorBlocks(m);
  $('curTitle').textContent = '';
  if (wp >= bl.length) wp = Math.max(0, bl.length - 1);
  const blk = bl[wp] || [];
  const h = blk.map(i => { const x = ol[i];
    return `<p class="circle sm l${x.lv}"><span class="n">${esc(x.n)}${x.lv === 3 ? '.' : '、'}</span>${markable(m, i, x.text)}</p>`; }).join('');
  const last = wp >= bl.length - 1;
  return `<div class="final">
    <button class="btn sm ghost" data-a="wprev">‹ 返回</button>
    <h2 class="sec">${esc(m.week ? m.week + '　' : '')}${esc(m.title)}</h2>
    <p class="ask">把這個大點和底下中點的關鍵詞，用拖的圈出來（點一下可擦掉）。</p>
    ${bl.length ? `<p class="small mut">第 ${wp + 1} 個大點，共 ${bl.length} 個</p><section class="wbox">${h}</section>
    <div class="fld"><label for="f_o3v${wp}">根據你圈的關鍵詞，用三到四句話把這個大點和中點順順地講過一遍。</label>
      <textarea id="f_o3v${wp}" data-f="o3v${wp}" rows="5">${esc(m.ans['o3v' + wp] || '')}</textarea></div>` : '<p class="empty">本週綱目還沒抓到。</p>'}
    <div class="row dock"><button class="btn pri" data-a="wnext">${last ? '下一步' : '下一個大點'}</button></div>
  </div>`;
}

function renderSolve() {
  const m = curMsg();
  $('curTitle').textContent = '';
  return `<div class="final">
    <button class="btn sm ghost" data-a="read">‹ 返回</button>
    <h2 class="sec">${esc(m.week ? m.week + '　' : '')}${esc(m.title)}</h2>
    <p class="ask">請像畫螢光筆一樣，在篇題上拖一拖，把關鍵字標出來（點一下可擦掉）。</p>
    <p class="circle">${markable(m, 't', m.title)}</p>
    <div class="fld"><label for="f_o1p">圈好之後，請你用三到四句話把篇題裡的關鍵字用白話的方式講過一遍。</label>
      <textarea id="f_o1p" data-f="o1p" rows="6">${esc(m.ans.o1p || '')}</textarea></div>
    <div class="row dock"><button class="btn pri" data-a="verse">下一步</button></div>
  </div>`;
}
/* ---------- 開頭的話：選支持主題的經文 ---------- */
function renderVerse() {
  const m = curMsg(), list = WEEKS.find(x => weekKey(x) === m.key)?.verses || [], sel = m.ans.o1v || '';
  $('curTitle').textContent = '';
  return `<div class="final">
    <button class="btn sm ghost" data-a="solve">‹ 返回</button>
    <h2 class="sec">${esc(m.week ? m.week + '　' : '')}${esc(m.title)}</h2>
    <p class="ask">請根據下列經文，選出一處，作為支持本篇主題的經文。</p>
    ${m.src.reading ? `<p><b>讀經：</b>${esc(m.src.reading)}</p>` : ''}
    <div class="vlist">${list.map((v, i) => `<button type="button" data-v="${i}" aria-pressed="${sel.startsWith(v.r + '「')}"><b>${esc(v.r)}</b> ${esc(v.t)}</button>`).join('') || '<p class="empty">本週經文還沒抓到。</p>'}</div>
    ${list.length ? '<p class="small mut">經文：恢復本（台灣福音書房），取自信望愛聖經網站。</p>' : ''}
    <div class="row dock"><button class="btn pri" data-a="group">下一步</button></div>
  </div>`;
}
/* ---------- 開頭的話：分段落 ---------- */
// o3p 存「大點序號:框序號」；鑰字存在 o3k＋框序號；o3n 是框數
const placed = m => new Map((m.ans.o3p || '').split(',').filter(Boolean).map(x => x.split(':').map(Number)));
const boxCount = m => Number(m.ans.o3n) || 3;
// 分好組、寫好鑰字後，產生一段話存進 o3s，最後在完整稿一起顯示
// 例：第壹到第參大點為第一組，說到「…」；再來第肆到第陸大點為第二組，說到「…」。
function rangeText(ns, idx) {
  const runs = [];
  idx.forEach((v, j) => { const r = runs[runs.length - 1]; if (r && v === r.b + 1) { r.b = v; r.e = ns[j]; } else runs.push({ a: v, b: v, s: ns[j], e: ns[j] }); });
  return runs.map(r => r.a === r.b ? '第' + r.s + '大點' : '第' + r.s + '大點到第' + r.e + '大點').join('、');
}
function summarize(m) {
  const mj = majors(m), at = placed(m);
  const groups = Array.from({ length: boxCount(m) }, (_, b) => {
    const idx = mj.map((_, i) => i).filter(i => at.get(i) === b);
    const k = (m.ans['o3k' + b] || '').trim().replace(/\s*\n\s*/g, '、');
    const v = (m.ans['o3j' + b] || '').trim();
    return { idx, k, v };
  }).filter(g => g.idx.length).sort((x, y) => x.idx[0] - y.idx[0]);
  // 例：本篇分成共三組，第壹大點到第叁大點為第一組，說到「…」；第二組是第肆大點到第伍大點，鑰字是「…」……
  m.ans.o3s = groups.length ? '本篇分成共' + (groups.length === 2 ? '兩' : PARTNUM[groups.length - 1]) + '組，' + groups.map((g, j) => {
    const r = rangeText(g.idx.map(i => mj[i].n), g.idx), v = g.v ? '，關鍵經文是' + g.v : '';
    return j === 0 ? r + '為第一組' + (g.k ? '，說到「' + g.k + '」' : '') + v
                   : '第' + PARTNUM[j] + '組是' + r + (g.k ? '，鑰字是「' + g.k + '」' : '') + v;
  }).join('；') + '。' : '';
}
function place(m, i, box) {
  const at = placed(m); if (box === null) at.delete(i); else at.set(i, box);
  m.ans.o3p = [...at].map(x => x.join(':')).join(',');
  summarize(m); saveMsg(m); render();
}
function renderGroup() {
  const m = curMsg(), mj = majors(m), at = placed(m);
  $('curTitle').textContent = '';
  const row = i => `<div class="pt${sel === i ? ' sel' : ''}" data-pt="${i}"><button type="button" class="grip" data-grip="${i}" aria-label="拖動大點${esc(mj[i].n)}">⠿<br>${esc(mj[i].n)}</button><div><p>${esc(mj[i].text)}</p></div></div>`;
  const rows = box => mj.map((_, i) => (at.has(i) ? at.get(i) : null) === box ? row(i) : '').join('');
  return `<div class="final">
    <button class="btn sm ghost" data-a="verse">‹ 返回</button>
    <h2 class="sec">${esc(m.week ? m.week + '　' : '')}${esc(m.title)}</h2>
    <p class="ask">把整篇信息分段落：先點一個大點，再點下方橫條的數字或點框，就分進那一組（也可以按住 ⠿ 拖）。再在框的左側寫下這一組的鑰字。</p>
    <div class="pool" data-drop="">${mj.length ? rows(null) || '<p class="mut small">大點都分好了。</p>' : '<p class="empty">本週綱目還沒抓到。</p>'}</div>
    ${Array.from({ length: boxCount(m) }, (_, b) => `<section class="grp" data-c="${b % 6}">
      <div class="key"><label for="f_o3k${b}">第${b + 1}組鑰字</label><textarea id="f_o3k${b}" data-f="o3k${b}" rows="3">${esc(m.ans['o3k' + b] || '')}</textarea>
        <label for="f_o3j${b}">關鍵經文</label><input type="text" id="f_o3j${b}" data-f="o3j${b}" placeholder="例如：歌一2" value="${esc(m.ans['o3j' + b] || '')}"></div>
      <div class="drop" data-drop="${b}">${rows(b) || '<p class="hint">還沒有大點</p>'}</div></section>`).join('')}
    <button type="button" class="btn sm ghost" data-a="addbox">＋ 增加一組</button>
    <div class="bar2" role="toolbar" aria-label="分組">
      <span class="small">${sel === null ? '先點一個大點' : '大點' + esc(mj[sel]?.n) + ' 放進'}</span>
      <div class="nums">${Array.from({ length: boxCount(m) }, (_, b) => {
        // 數字框下面用小圓圈標出已放進這一組的大點（壹、貳…）
        const ns = mj.map((x, i) => at.get(i) === b ? x.n : '').filter(Boolean);
        return `<span class="numw" data-w="${b}" data-c="${b % 6}"><button type="button" data-c="${b % 6}" data-bar="${b}" aria-label="第${b + 1}組${ns.length ? '，已放' + ns.join('、') : ''}">${b + 1}</button>${ns.length ? `<span class="chips" aria-hidden="true">${ns.map(n => `<i>${esc(n)}</i>`).join('')}</span>` : ''}</span>`;
      }).join('')}
      ${at.has(sel) ? '<button type="button" class="out" data-bar="">拿出</button>' : ''}</div>
      <button type="button" class="plus" data-a="addbox" aria-label="增加一組">＋</button>
      <button type="button" class="btn pri next" data-a="words">下一步</button>
    </div>
  </div>`;
}
let sel = null, from = [0, 0]; // 點選中的大點、拖動起點
function assign(m, i, box) { sel = null; place(m, i, box); }
function pick(i) { sel = sel === i ? null : i; render(); }
let grip = null; // 正在拖的大點序號
const dropAt = e => document.elementFromPoint(e.clientX, e.clientY)?.closest('.bar2 [data-bar], .grp, .pool');
const boxOf = el => { const v = el.dataset.bar ?? (el.matches('.grp') ? el.querySelector('.drop') : el).dataset.drop; return v === '' ? null : +v; };
const gripShow = over => {
  document.querySelectorAll('[data-pt]').forEach(el => el.classList.toggle('sel', +el.dataset.pt === grip));
  document.querySelectorAll('.grp, .pool').forEach(el => el.classList.toggle('over', el === over));
};
document.addEventListener('pointerdown', e => {
  const el = e.target.closest?.('[data-grip]'); if (!el) return;
  e.preventDefault(); grip = +el.dataset.grip; from = [e.clientX, e.clientY]; gripShow();
});
document.addEventListener('pointermove', e => {
  if (grip === null) return;
  gripShow(dropAt(e));
  // 拖的時候大點數字跟著滑鼠／手指
  if (!ghost.isConnected) {
    if (Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 8) return;
    ghost.textContent = majors(curMsg())[grip]?.n || ''; document.body.append(ghost);
  }
  ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px';
});
const ghost = Object.assign(document.createElement('div'), { id: 'ghost' });
document.addEventListener('pointerup', e => {
  if (grip === null) return;
  const i = grip, to = dropAt(e); grip = null; ghost.remove(); gripShow();
  if (Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 8) return pick(i); // 只是點一下
  if (to) assign(curMsg(), i, boxOf(to));
});
document.addEventListener('pointercancel', () => { grip = null; ghost.remove(); gripShow(); });
// 拖大點的時候畫面固定不動，放開後才能滑
['touchmove', 'wheel'].forEach(t => document.addEventListener(t, e => { if (grip !== null) e.preventDefault(); }, { passive: false }));
/* ---------- 開頭的話：本週綱目頁 ---------- */
function renderOutline() {
  const m = curMsg(), w = WEEKS.find(x => weekKey(x) === m.key), has = (m.src.outline || []).length;
  $('curTitle').textContent = '';
  return `<div class="final">
    <button class="btn sm ghost" data-a="weeks">‹ 返回</button>
    <h2 class="sec">${esc(m.week ? m.week + '　' : '')}${esc(m.title)}</h2>
    ${m.src.reading ? `<p><b>讀經：</b>${esc(m.src.reading)}</p>` : ''}
    ${has ? dayBoxes(m.src.outline) + '<p class="small mut">《晨興聖言》版權屬台灣福音書房。</p>'
      : `<p class="mut">本週綱目還沒抓到。</p>${w && w.posts[0] ? `<p><a href="${SITE}/${w.posts[0]}" target="_blank" rel="noopener">到部落格看本週綱目</a></p>` : ''}`}
    <div class="row dock"><button class="btn pri" data-a="read">開始寫開頭的話</button>
    ${has ? '' : '<button class="btn ghost sm" data-a="reimport">貼上本週綱目</button>'}</div>
  </div>`;
}
function renderWeeks() {
  $('curTitle').textContent = '';
  const keys = WEEKS.map(weekKey);
  const others = Object.values(msgs).filter(m => !keys.includes(m.key)).sort((a, b) => (b.upd || 0) - (a.upd || 0));
  return `
  <button class="btn sm ghost" data-a="home">‹ 返回</button>
  <p class="ask">請先選擇目標信息週數</p>
  <p class="mut">${SERIES ? esc(SERIES) : '週數清單載入失敗，請重新整理。'}</p>
  <div class="pick3">${WEEKS.map(w => `<button type="button" data-week="${w.n}">${w.week}<small>${esc(w.title)}</small></button>`).join('')}</div>
  ${others.length ? `<h2 class="sec">之前寫的篇章</h2><div class="list">${others.map(m => `
    <div class="item"><div class="t"><b>${esc(m.week ? m.week + '　' : '')}${esc(m.title)}</b></div>
      <div class="row"><button class="btn sm pri" data-a="open" data-k="${m.key}">開啟</button>
      <button class="btn sm ghost" data-a="del" data-k="${m.key}">刪除</button></div></div>`).join('')}</div>` : ''}`;
}

// 從綱目一點的文字裡找出經文出處：「—」後面的部分和括號裡的出處；沒寫書名的沿用前一處的書名
const NUMS = '一二三四五六七八九十百○〇';
function verseRefs(text, ctx) {
  const t = String(text || ''), segs = [];
  (t.match(/[（(]([^（）()]*\d[^（）()]*)[）)]/g) || []).forEach(x => segs.push(x.slice(1, -1)));
  const tail = t.replace(/[（(][^（）()]*[）)]/g, '').split(/[—－]/); if (tail.length > 1) segs.push(tail[tail.length - 1]);
  const out = [];
  segs.join('，').split(/[，,；;、]/).forEach(raw => {
    let r = raw.split(/[—－]/)[0].replace(/^[\s　]*(參|另參|見)?/, '').replace(/[：:。．\s　]+$/, '').trim();
    if (!/\d/.test(r) || r.length > 16) return;
    let m = r.match(new RegExp('^([\\u4e00-\\u9fff]{1,3}?)([' + NUMS + ']+)(\\d.*)$'));
    if (m && m[1] && !NUMS.includes(m[1][0])) { ctx.book = m[1]; ctx.chap = m[2]; }
    else if ((m = r.match(new RegExp('^([' + NUMS + ']+)(\\d.*)$')))) { ctx.chap = m[1]; r = ctx.book + r; } // 沒有書名就照原文列出
    else if (/^\d/.test(r) && ctx.book && ctx.chap) r = ctx.book + ctx.chap + r;
    else if ((m = r.match(/^([\u4e00-\u9fff]{1,3})(\d.*)$/))) { ctx.book = m[1]; ctx.chap = ''; }
    else return;
    if (!out.includes(r)) out.push(r);
  });
  return out;
}
// 第 idx 條的經文；沒寫書名的，只沿用同一條裡前面的書名，猜不到就照原文列出
const refsAt = (ol, idx) => ol[idx] ? verseRefs(ol[idx].text, { book: '', chap: '' }) : [];
/* ---------- 參考資料 ---------- */
function insBtn(text) { ins.push(text); return `<button class="btn sm ghost" data-ins="${ins.length - 1}" aria-label="加入">＋</button>`; }
function olHtml(items, maxLv = 4) {
  if (!items.length) return '<p class="empty">沒有綱要內容。</p>';
  let d = null;
  return '<ul class="ol">' + items.filter(x => x.lv <= maxLv).map(x => {
    const head = x.day && x.day !== d && maxLv > 2 ? (d = x.day, `<li class="day">週${x.day}</li>`) : '';
    return head + `<li class="l${x.lv}"><span class="n">${esc(x.n)}${/\d|[a-z]/.test(x.n) ? '.' : '、'}</span>${esc(x.text)}</li>`;
  }).join('') + '</ul>';
}
// 綱目頁：每天一框，星期在左、內容在右
function dayBoxes(items) {
  const days = [...new Set(items.map(x => x.day))];
  return days.map(d => `<section class="daybox">${d ? `<h3>週${d}</h3>` : '<h3></h3>'}
    ${olHtml(items.filter(x => x.day === d).map(x => ({ ...x, day: '' })))}</section>`).join('');
}
function versesHtml(vs, withIns) {
  return vs.map(v => `<div class="scr">${withIns ? insBtn(v.ref + '　' + v.text) : ''}<span class="vref">${esc(v.ref)}</span>${esc(v.text)}</div>`).join('');
}
function needDay(m) {
  return `<p class="ask">先選一天作申言主題：</p><div class="row">${DN.split('').map(d => `<button class="btn sm" data-day="${d}">週${d}</button>`).join('')}</div>`;
}
const noSrc = m => !(m.src.outline || []).length && !Object.keys(m.src.days || {}).length;
function refHtml(st, m) {
  const s = m.src, D = s.days || {};
  if (noSrc(m) && st.ref !== 'review' && st.ref !== 'days') return `<p class="empty">這一篇還沒有信息內容。</p><button class="btn pri" data-a="reimport">貼上信息內容</button>`;
  const day = m.day, dd = D[day];
  switch (st.ref) {
    case 'title': return `<p class="mut small">${esc(s.series)}</p>
      <h3 style="font-size:24px;margin:4px 0 8px">${esc(s.week)}　${esc(s.title)}</h3>
      ${s.reading ? `<p><b>讀經：</b>${esc(s.reading)}</p>` : ''}
      <p><b>大點</b></p>${olHtml(s.outline || [], 1)}`;
    case 'verses': {
      const seen = new Set(); let h = s.reading ? `<p><b>讀經：</b>${esc(s.reading)}</p>` : '';
      DN.split('').forEach(d => { const vs = (D[d] ? D[d].verses : []).filter(v => !seen.has(v.ref) && seen.add(v.ref)); if (vs.length) h += `<div class="day">週${d}</div>` + versesHtml(vs, true); });
      return h + `<p class="small mut">註解與串珠請對照恢復本聖經。</p>`;
    }
    case 'outline': return olHtml(s.outline || []);
    case 'days': {
      // 先選一天，再列出那天綱目的大點、中點、小點，點一個作主題
      const btns = `<div class="row">${DN.split('').map(d => `<button class="btn sm ${m.day === d ? 'acc' : ''}" data-day="${d}">週${d}</button>`).join('')}</div>`;
      if (!m.day) return '<p class="ask">先選一天：</p>' + btns;
      const items = (s.outline || []).map((x, i) => ({ x, i })).filter(o => o.x.day === m.day && o.x.lv <= 3);
      return btns + `<p class="ask">點一個點作為你的申言主題：</p>` + (items.length ? '<ul class="ol topics">' + items.map(({ x, i }) =>
        `<li class="l${x.lv}"><button type="button" class="tp${String(i) === String(m.ans.p1pt) ? ' on' : ''}" data-topic="${i}"><span class="n">${esc(x.n)}${/\d|[a-z]/.test(x.n) ? '.' : '、'}</span>${esc(x.text)}</button></li>`).join('') + '</ul>'
        : '<p class="empty">這天沒有綱目內容。</p>');
    }
    case 'dayVerses': {
      // 主題那一點後面附的經文，點一下加進右邊
      const pt = (s.outline || [])[+m.ans.p1pt];
      if (m.ans.p1pt === undefined || m.ans.p1pt === '' || !pt) return '<p class="empty">先在「主題」那一步點一個綱目的點，這裡就會列出那一點的經文。</p>';
      const refs = refsAt(s.outline || [], +m.ans.p1pt), have = m.ans.p2a || '';
      return `<p class="small mut">你的主題：</p><p><span class="n">${esc(pt.n)}、</span>${esc(pt.text)}</p>
        <p class="ask">點經文加進右邊的「主要經文」：</p>
        ${refs.length ? `<div class="row refchips">${refs.map(r => `<button type="button" class="btn sm${have.includes(r) ? ' acc' : ''}" data-vref="${esc(r)}">${esc(r)}</button>`).join('')}</div>` : '<p class="empty">這一點後面沒有附經文，可以從本篇讀經裡找。</p>'}
        ${s.reading ? `<p class="small" style="margin-top:12px"><b>本篇讀經：</b>${esc(s.reading)}</p>` : ''}`;
    }
    case 'dayVersesOld': if (!day) return needDay(m);
      return `<div class="day">週${day}　晨興經文</div>${dd ? versesHtml(dd.verses, true) : '<p class="empty">沒有這天的經文。</p>'}
        <details><summary>當天綱要</summary>${olHtml((s.outline || []).filter(x => x.day === day))}</details>
        ${s.reading ? `<p class="small"><b>本篇讀經：</b>${esc(s.reading)}</p>` : ''}`;
    case 'dayBody': if (!day) return needDay(m);
      return `<div class="day">週${day}　綱要</div>${olHtml((s.outline || []).filter(x => x.day === day))}
        <div class="day">晨興餧養</div>${dd ? dd.body.map(p => `<p>${esc(p)}</p>`).join('') : '<p class="empty">沒有這天的內容。</p>'}`;
    case 'dayMinistry': if (!day) return needDay(m);
      return `<div class="day">週${day}　信息選讀</div>${dd ? dd.ministry.map(p => `<p>${esc(p)}</p>`).join('') + (dd.ref ? `<p class="small mut">參讀：${esc(dd.ref)}</p>` : '') : '<p class="empty">沒有這天的內容。</p>'}
        <details><summary>當天晨興餧養</summary>${dd ? dd.body.map(p => `<p>${esc(p)}</p>`).join('') : ''}</details>`;
    case 'dayAll': if (!day) return needDay(m);
      return `<div class="day">週${day}</div>
        <details open><summary>綱要</summary>${olHtml((s.outline || []).filter(x => x.day === day))}</details>
        <details><summary>晨興餧養</summary>${dd ? dd.body.map(p => `<p>${esc(p)}</p>`).join('') : ''}</details>
        <details><summary>信息選讀</summary>${dd ? dd.ministry.map(p => `<p>${esc(p)}</p>`).join('') : ''}</details>`;
    case 'review': {
      let h = '';
      STEPS.filter(x => x.pi < 2).forEach(x => stepFields(x, m).filter(f => f[3] !== 'hide').forEach(f => { const v = (m.ans[f[0]] || '').trim(); if (v) h += `<div class="mine"><b>${esc(x.t)}・${esc(f[1])}</b>${esc(v)}</div>`; }));
      return (h || '<p class="empty">開頭的話和週間申言稿還沒有寫內容。</p>') + `<details><summary>本篇大點</summary>${olHtml(s.outline || [], 1)}</details>`;
    }
  }
  return '';
}
const REFNAME = { title: '篇題與大點', verses: '本篇經文', outline: '綱要', days: '週一至週六', dayVerses: '當天經文', dayBody: '當天綱要與晨興', dayMinistry: '當天職事信息', dayAll: '當天內容', review: '你寫過的稿' };

/* ---------- 工作區 ---------- */
function renderWork() {
  const m = curMsg(); const st = STEPS[step];
  $('curTitle').textContent = (m.week ? m.week + '　' : '') + m.title;
  ins = [];
  let chips = '';
  PARTS.forEach((p, pi) => {
    if (pi === 0) return;
    chips += `<span class="stp sep">${PARTNUM[pi]}、${p.name}</span>`;
    STEPS.forEach((x, i) => { if (x.pi !== pi) return;
      chips += `<button class="stp${i === step ? ' on' : ''}${filled(m, x) ? ' done' : ''}" data-step="${i}" id="chip${i}"><span class="ck"></span>${x.t}</button>`; });
  });
  chips += `<button class="stp" data-a="final">完整稿</button>`;
  // 前面幾頁寫的（關鍵字、白話篇題、分組說明）只存起來，到完整稿才一起顯示
  const fields = stepFields(st, m).filter(f => f[3] !== 'hide');
  const n = st.part.steps.length;
  return `<nav class="steps" aria-label="步驟">${chips}</nav>
  <div class="work">
    <aside class="ref" id="ref" aria-label="參考資料">
      <div class="refhead"><h3>${REFNAME[st.ref]}</h3>
        <button class="btn sm" id="insSel" disabled>加入所選文字</button></div>
      ${WEEKS.filter(w => weekKey(w) === m.key).map(postLinks).join('')}
      ${refHtml(st, m)}
    </aside>
    <section class="write">
      <div class="kicker">${PARTNUM[st.pi]}、${st.part.name}　·　第 ${st.si + 1} 步，共 ${n} 步</div>
      <h2>（${PARTNUM[st.si]}）${st.t}</h2>
      ${st.pi === 1 && st.si > 0 || st.pickDay ? `<p>${m.day ? `<span class="pick">申言取材：週${m.day}</span>` : '<span class="mut small">還沒選申言取材的那一天。</span>'}</p>` : ''}
      <details class="tips" open><summary>引導</summary><ul>${st.tips.map(t => `<li>${t}</li>`).join('')}</ul></details>
      ${fields.map(f => `<div class="fld"><label for="f_${f[0]}">${esc(f[1])}</label><div class="q">${esc(f[2])}</div>
        <textarea id="f_${f[0]}" data-f="${f[0]}" rows="4">${esc(m.ans[f[0]] || '')}</textarea></div>`).join('')}
      <div class="nav">
        <button class="btn" data-a="prev" ${st.si === 0 ? 'disabled' : ''}>上一步</button>
        <div class="row"><button class="btn ghost sm" data-a="big">${document.body.classList.contains('big') ? '一般字' : '大字'}</button>
        ${noSrc(m) ? '<button class="btn ghost sm" data-a="reimport">貼上信息內容</button>' : ''}</div>
        <button class="btn pri" data-a="next">下一步</button>
      </div>
    </section>
  </div>`;
}

/* ---------- 完整稿 ---------- */
// 開頭的話的稿：本篇的篇題是：…／白話篇題／分組說明／每個大點的順講，依序接下去
function openingText(m) {
  const A = k => (m.ans[k] || '').trim(), out = [];
  if (m.title) out.push('本篇的篇題是：' + m.title);
  if (A('o1p')) out.push(A('o1p'));
  if (A('o1v')) out.push('本篇信息出自' + A('o1v').replace('「', '，說到「'));
  if (A('o3s')) out.push(A('o3s'));
  majors(m).forEach((x, i) => { if (A('o3v' + i)) out.push(x.n + '、' + A('o3v' + i)); });
  return out.join('\n');
}
function sections(m) {
  const A = k => (m.ans[k] || '').trim();
  return PARTS.map((p, pi) => {
    const subs = p.steps.map((st, si) => {
      const fs = stepFields(st, m).filter(f => f[3] !== 'hide');
      return { title: '（' + PARTNUM[si] + '）' + st.t, multi: fs.length > 1,
        items: fs.map(f => ({ label: f[1], text: A(f[0]) })).filter(x => x.text) };
    });
    if (pi === 0) subs.unshift({ title: '', multi: false, items: [{ label: '', text: openingText(m) }] });
    return { title: PARTNUM[pi] + '、' + p.name + (pi === 1 && m.day ? '（取材：週' + m.day + '）' : ''), subs };
  });
}
function textOf(m, only) {
  const out = [];
  if (only === undefined) { if (m.series) out.push(m.series); out.push((m.week ? m.week + '　' : '') + m.title, ''); }
  sections(m).forEach((sec, i) => {
    if (only !== undefined && only !== i) return;
    out.push(sec.title);
    sec.subs.forEach(sb => { if (!sb.items.length) return; if (sb.title) out.push(sb.title); sb.items.forEach(it => out.push(sb.multi ? it.label + '：' + it.text : it.text)); out.push(''); });
    out.push('');
  });
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}
// 目前這部分的申言稿（拿掉第一行的部分標題）
const draftOf = m => textOf(m, part).replace(/^.*(\n|$)/, '');
const titleOf = m => (m.week ? m.week + '　' : '') + m.title;
function renderFinal() {
  const m = curMsg(), base = draftOf(m), edit = m.ans['fd' + part], text = edit ?? base;
  $('curTitle').textContent = '';
  return `<div class="final">
    <button class="btn sm ghost" data-a="back">‹ 返回</button>
    <h2 class="sec">${esc(titleOf(m))}</h2>
    <p class="ask">這是你的申言稿，可以直接修改，會自動儲存。</p>
    ${edit !== undefined && edit !== base ? `<p><button class="btn sm ghost" data-a="redo">${m.ans['fb' + part] !== base ? '步驟內容有更新，重新產生申言稿' : '恢復成步驟產生的內容'}</button></p>` : ''}
    <textarea id="draft" data-f="fd${part}" aria-label="申言稿">${esc(text)}</textarea>
    <div class="printdoc">${esc(text)}</div>
    <div class="row dock"><button class="btn pri" data-a="pdf">下載PDF</button><button class="btn" data-a="copyall">複製文字</button></div>
  </div>`;
}
function fitDraft() { const t = $('draft'); if (!t) return; const y = scrollY; t.style.height = 'auto'; t.style.height = t.scrollHeight + 4 + 'px'; scrollTo(0, y); }

/* ---------- 繪製與事件 ---------- */
function render() {
  const app = $('app');
  app.innerHTML = view === 'work' ? renderWork() : view === 'final' ? renderFinal() : view === 'weeks' ? renderWeeks() : view === 'outline' ? renderOutline() : view === 'read' ? renderRead() : view === 'solve' ? renderSolve() : view === 'verse' ? renderVerse() : view === 'group' ? renderGroup() : view === 'words' ? renderWords() : view === 'pday' ? renderPday() : view === 'pread' ? renderPread() : renderHome();
  if (view === 'final') fitDraft();
  tick();
  fabUpdate();
  if (view === 'work') { const c = $('chip' + step); if (c) c.scrollIntoView({ block: 'nearest', inline: 'center' }); lastSel = ''; }
}
let saveT = 0;
$('app').addEventListener('input', e => {
  const f = e.target.dataset && e.target.dataset.f; if (!f) return;
  const m = curMsg(); m.ans[f] = e.target.value;
  if (e.target.id === 'draft') { m.ans['fb' + part] = draftOf(m); document.querySelector('.printdoc').textContent = e.target.value; fitDraft(); }
  if (f.startsWith('o3k') || f.startsWith('o3j')) summarize(m);
  m.upd = Date.now(); lsSet(PFX + m.key, m);
  clearTimeout(saveT); saveT = setTimeout(() => saveMsg(m), 800);
  const c = $('chip' + step); if (c) c.classList.toggle('done', filled(m, STEPS[step]) > 0);
});
$('app').addEventListener('focusin', e => { if (e.target.dataset && e.target.dataset.f) lastField = e.target; });
document.addEventListener('selectionchange', () => {
  const r = $('ref'), b = $('insSel'); if (!r || !b) return;
  const s = getSelection(), t = s ? s.toString().trim() : '';
  if (t && s.anchorNode && r.contains(s.anchorNode)) lastSel = t;
  b.disabled = !lastSel;
});
function insertText(t) {
  let ta = lastField && document.body.contains(lastField) ? lastField : document.querySelector('.write textarea');
  if (!ta) return;
  const a = ta.selectionStart ?? ta.value.length, b = ta.selectionEnd ?? a;
  const pre = a > 0 && !/\s$/.test(ta.value.slice(0, a)) ? '\n' : '';
  ta.setRangeText(pre + t + '\n', a, b, 'end');
  ta.dispatchEvent(new Event('input', { bubbles: true }));
  ta.focus(); toast('已加入「' + ((ta.labels && ta.labels[0]) ? ta.labels[0].textContent : '欄位') + '」');
}
$('app').addEventListener('click', async e => {
  // 分段頁：點大點文字是選取，選好後點框就放進去
  if (view === 'group' && !e.target.closest('button,textarea,label')) {
    const pt = e.target.closest('[data-pt]'), box = e.target.closest('.grp');
    if (box && sel !== null && (!pt || +pt.dataset.pt !== sel)) return assign(curMsg(), sel, boxOf(box));
    if (pt) return pick(+pt.dataset.pt);
  }
  const el = e.target.closest('button,[data-a]'); if (!el) return;
  const d = el.dataset, m = curMsg();
  if (d.part !== undefined) { part = +d.part; return go('weeks'); }
  if (d.week) return openWeek(+d.week);
  if (d.ch !== undefined) { if (!e.detail) paint(m, +d.ch, +d.ch, d.t === 't' ? 't' : +d.t); return; }
  // 鍵盤操作：把大點依序移到下一個框，最後回到上方
  if (d.grip !== undefined) { if (!e.detail) { const b = placed(m).get(+d.grip) ?? -1; place(m, +d.grip, b + 1 < boxCount(m) ? b + 1 : null); } return; }
  if (d.bar !== undefined) { if (sel === null) return toast('先點一個大點'); return assign(m, sel, d.bar === '' ? null : +d.bar); }
  if (d.step !== undefined) return go('work', cur, +d.step);
  if (d.v !== undefined) { const v = WEEKS.find(x => weekKey(x) === m.key).verses[+d.v]; m.ans.o1v = v.r + '「' + v.t + '」'; saveMsg(m); el.parentNode.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b === el)); return; }
  if (d.pday) { m.day = d.pday; saveMsg(m); return go('pread'); }
  if (d.day) { m.day = d.day; saveMsg(m); render(); return; }
  if (d.vref !== undefined) {
    const ta = $('f_p2a'); if (!ta) return;
    if (!ta.value.includes(d.vref)) { lastField = ta; insertText(d.vref); }
    render(); return;
  }
  if (d.topic !== undefined) {
    const x = (m.src.outline || [])[+d.topic]; if (!x) return;
    m.ans.p1pt = d.topic; m.ans.p1a = x.text.replace(/[—－][^—－]*$/, '').replace(/[：:，,。；]$/, '');
    saveMsg(m); render(); return;
  }
  if (d.ins !== undefined) return insertText(ins[+d.ins]);
  if (el.id === 'insSel') { if (lastSel) insertText('「' + lastSel + '」'); return; }
  switch (d.a) {
    case 'home': return go('home');
    case 'weeks': return go('weeks');
    case 'read': return go('read');
    case 'solve': return go('solve');
    case 'group': return go('group');
    case 'verse': return go('verse');
    case 'words': wp = 0; return go('words');
    case 'pday': return go('pday');
    case 'ptopic': return go('work', cur, STEPS.findIndex(x => x.id === 'p1'));
    case 'wnext': if (wp < majorBlocks(m).length - 1) { wp++; return go('words'); } return go('work', cur, 0);
    case 'wprev': if (wp > 0) { wp--; return go('words'); } return go('group');
    case 'addbox': m.ans.o3n = String(boxCount(m) + 1); saveMsg(m); render(); return;
    case 'outline': return go('outline');
    case 'write': return go('work', cur, 0);
    case 'reimport': return importDlg(cur);
    case 'open': return go('work', d.k, msgs[d.k].step || 0);
    case 'final': return go('final', d.k || cur);
    case 'del': return delDlg(d.k);
    case 'prev': return go('work', cur, Math.max(0, step - 1));
    case 'next': return STEPS[step + 1]?.pi === STEPS[step].pi ? go('work', cur, step + 1) : go('final');
    case 'back': if (part === 0) return go('words'); return go('work', cur, STEPS.findLastIndex(x => x.pi === part));
    case 'big': { const on = document.body.classList.toggle('big'); lsSet('shenyan.v1.big', on); el.textContent = on ? '一般字' : '大字'; return; }
    case 'copyall': return copy($('draft').value);
    case 'pdf': return window.print();
    case 'redo': return dialog('重新產生申言稿？', '<p>你在申言稿上直接修改的文字會被取代。</p>',
      [['取消', 'btn ghost', closeDlg], ['重新產生', 'btn acc', () => { delete m.ans['fd' + part]; delete m.ans['fb' + part]; saveMsg(m); closeDlg(); render(); }]]);
  }
});
$('homeBtn').addEventListener('click', () => go('home'));


/* ---------- 浮動稿子按鈕：可拖動，點一下看目前存好的稿，再點一下收回 ---------- */
const fab = document.createElement('button');
fab.type = 'button'; fab.id = 'fab'; fab.setAttribute('aria-label', '看目前的申言稿'); fab.hidden = true;
fab.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M6 2h8l5 5v15H6z" fill="#fff"/><path d="M14 2v5h5" fill="none" stroke="#0d5560" stroke-width="1.6"/><path d="M8.5 11h7M8.5 14h7M8.5 17h5" stroke="#0d5560" stroke-width="1.6" stroke-linecap="round"/></svg>';
const fabPanel = document.createElement('div');
fabPanel.id = 'fabPanel'; fabPanel.hidden = true; fabPanel.setAttribute('role', 'dialog'); fabPanel.setAttribute('aria-label', '目前的申言稿');
document.body.append(fabPanel, fab);
let fabPos = lsGet('shenyan.v1.fab'), fabDrag = null;
function fabPlace() {
  const w = fab.offsetWidth || 56, h = fab.offsetHeight || 56;
  const x = Math.min(Math.max(8, fabPos ? fabPos.x : innerWidth - w - 16), innerWidth - w - 8);
  const y = Math.min(Math.max(8, fabPos ? fabPos.y : 72), innerHeight - h - 8);
  fab.style.left = x + 'px'; fab.style.top = y + 'px';
  if (!fabPanel.hidden) {
    const pw = Math.min(420, innerWidth - 16);
    fabPanel.style.width = pw + 'px';
    fabPanel.style.left = Math.min(Math.max(8, x + w - pw), innerWidth - pw - 8) + 'px';
    const below = y + h + 8, maxH = innerHeight - below - 8;
    if (maxH > 220) { fabPanel.style.top = below + 'px'; fabPanel.style.bottom = ''; fabPanel.style.maxHeight = maxH + 'px'; }
    else { fabPanel.style.top = ''; fabPanel.style.bottom = (innerHeight - y + 8) + 'px'; fabPanel.style.maxHeight = (y - 16) + 'px'; }
  }
}
function fabFill() {
  const m = curMsg(); if (!m || fabPanel.hidden) return;
  const t = m.ans['fd' + part] ?? draftOf(m);
  fabPanel.innerHTML = '<div class="fph"><b>目前的申言稿</b><button type="button" class="btn sm ghost" id="fabClose">收起</button></div>' +
    '<pre class="fpt"></pre>';
  fabPanel.querySelector('.fpt').textContent = t || '還沒有寫任何內容。';
  $('fabClose').onclick = () => fabToggle(false);
}
function fabToggle(on) { fabPanel.hidden = !on; fab.setAttribute('aria-expanded', on); fabFill(); fabPlace(); }
function fabUpdate() { const has = !!curMsg() && view !== 'home' && view !== 'weeks' && view !== 'final'; fab.hidden = !has; if (!has) fabPanel.hidden = true; else { fabPlace(); fabFill(); } }
fab.addEventListener('pointerdown', e => { e.preventDefault(); fab.setPointerCapture?.(e.pointerId); fabDrag = { sx: e.clientX, sy: e.clientY, x: fab.offsetLeft, y: fab.offsetTop, moved: false }; });
fab.addEventListener('pointermove', e => {
  if (!fabDrag) return;
  const dx = e.clientX - fabDrag.sx, dy = e.clientY - fabDrag.sy;
  if (!fabDrag.moved && Math.hypot(dx, dy) < 6) return;
  fabDrag.moved = true; fabPos = { x: fabDrag.x + dx, y: fabDrag.y + dy }; fabPlace();
});
fab.addEventListener('pointerup', () => {
  if (!fabDrag) return; const moved = fabDrag.moved; fabDrag = null;
  if (moved) lsSet('shenyan.v1.fab', fabPos); else fabToggle(fabPanel.hidden);
});
fab.addEventListener('pointercancel', () => { fabDrag = null; });
fab.addEventListener('click', e => { if (e.detail === 0) fabToggle(fabPanel.hidden); }); // 鍵盤
addEventListener('resize', fabPlace);
$('app').addEventListener('input', () => { if (!fabPanel.hidden) fabFill(); });

async function loadWeeks() {
  try {
    const d = await (await fetch('weeks.json', { cache: 'no-store' })).json();
    SERIES = d.series;
    WEEKS = d.weeks.map(w => ({ ...w, week: '第' + cnNum(w.n) + '週', outline: SY.parse(w.text || '').outline }));
    render();
  } catch (e) {}
}
const cnNum = n => n < 11 ? PARTNUM[n - 1] : (n < 20 ? '' : PARTNUM[Math.floor(n / 10) - 1]) + '十' + (n % 10 ? PARTNUM[n % 10 - 1] : '');
function start(data) {
  loadLocal();
  if (lsGet('shenyan.v1.big')) document.body.classList.add('big');
  if (data && data.cur && msgs[data.cur]) { view = data.view; cur = data.cur; step = data.step || 0; part = data.part || 0; }
  render();
  loadWeeks();
  connectDb();
}
if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
}
