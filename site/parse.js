/* 解析「晨興聖言」整頁貼上的文字 */
(function (root) {
  const DAYS = '一二三四五六';
  const reDayHead = /^第([一二三四五六七八九十]+)週\s*[•·‧・．.\-－—]\s*週([一二三四五六])\s*$/;
  const reWeekOnly = /^第([一二三四五六七八九十]+)週\s*$/;
  const reWeek = /^第([一二三四五六七八九十]+)週[、，,：:\s　]+(?!週[一二三四五六])(.+)$/;
  const reRead = /^讀\s*經\s*[：:]\s*(.+)$/;
  const reMark = /^(?:[【\[]\s*週([一二三四五六])\s*[】\]]|週[\s　]+([一二三四五六])$)\s*(.*)$/;
  const reL1 = /^([壹貳叁參肆伍陸柒捌玖拾]+)(?:\s*[、，,.．]|[\s　])[\s　]*(.*)$/;
  const reL2 = /^([一二三四五六七八九十]+)(?:\s*、|[\s　])[\s　]*(.*)$/;
  const reL3 = /^(\d+|[０-９]+)(?:\s*[.．、]|[\s　])[\s　]*(.*)$/;
  const reL4 = /^([a-zａ-ｚ])(?:\s*[.．、]|[\s　])[\s　]*(.*)$/;
  const reVerse = /^([\u4e00-\u9fff]{1,4}?[一二三四五六七八九十百○〇]*[\d０-９][\d０-９～~\-－、，,上下a-c]*)[\s　]*([『「].*)$/;
  const reRef = /-{1,2}\s*參讀[：:]\s*(.*)$/;

  function lines(t) {
    return String(t || '').replace(/\r/g, '').replace(/\u00a0/g, ' ')
      .split('\n').map(s => s.replace(/^[ \t]+|[ \t]+$/g, ''));
  }

  function parse(text) {
    const L = lines(text);
    const out = { series: '', week: '', title: '', reading: '', outline: [], days: {} };
    let wi = -1;
    for (let i = 0; i < L.length; i++) {
      const s = L[i];
      if (reDayHead.test(s)) continue;
      let m = s.match(/^第([一二三四五六七八九十]+)週\s*[•·‧]\s*綱目$/);
      if (m) {
        let j = i + 1; while (j < L.length && !L[j]) j++;
        out.week = '第' + m[1] + '週'; out.title = L[j] || ''; wi = j; break;
      }
      m = s.match(reWeek);
      if (m) { out.week = '第' + m[1] + '週'; out.title = m[2].trim(); wi = i; break; }
      m = s.match(reWeekOnly);
      if (m) {
        let j = i + 1; while (j < L.length && !L[j]) j++;
        if (j < L.length && !reRead.test(L[j]) && !reDayHead.test(L[j])) {
          out.week = '第' + m[1] + '週'; out.title = L[j]; wi = j; break;
        }
      }
    }
    if (wi > 0) {
      for (let j = wi - 1; j >= Math.max(0, wi - 8); j--) {
        const s = L[j].replace(/^#+\s*/, '');
        if (s && /『|特會|訓練|年/.test(s)) { out.series = s; break; }
      }
    }
    let i = wi >= 0 ? wi + 1 : 0;
    for (let j = i; j < Math.min(L.length, i + 12); j++) {
      const m = L[j].match(reRead);
      if (m) { out.reading = m[1].trim(); i = j + 1; break; }
    }
    // 綱要：到第一個「第X週 • 週X」為止
    let day = '', last = null;
    for (; i < L.length; i++) {
      const s = L[i];
      if (!s) continue;
      if (reDayHead.test(s) || /^Week /.test(s)) break;
      let m = s.match(reMark);
      if (m) { day = m[1] || m[2]; last = null; if (!m[3]) continue; }
      const t = m ? m[3] : s;
      let it = null;
      if ((m = t.match(reL1))) it = { lv: 1, n: m[1], text: m[2] };
      else if ((m = t.match(reL2))) it = { lv: 2, n: m[1], text: m[2] };
      else if ((m = t.match(reL3))) it = { lv: 3, n: m[1], text: m[2] };
      else if ((m = t.match(reL4))) it = { lv: 4, n: m[1], text: m[2] };
      if (it) { it.day = day; out.outline.push(it); last = it; }
      else if (last) last.text += t;
    }
    // 每日晨興餧養
    let cur = null, mode = '', para = [];
    const flush = () => {
      if (!cur || !para.length) { para = []; return; }
      const txt = para.join('');
      (mode === 'sel' ? cur.ministry : cur.body).push(txt);
      para = [];
    };
    for (; i < L.length; i++) {
      const s = L[i];
      let m = s.match(reDayHead);
      if (m) { flush(); cur = { verses: [], body: [], ministry: [], ref: '' }; out.days[m[2]] = cur; mode = 'verse'; continue; }
      if (!cur || mode === 'end') continue;
      if (!s) { flush(); continue; }
      if (/^晨興餧養$/.test(s)) continue;
      if (/^信息選讀$/.test(s)) { flush(); mode = 'sel'; continue; }
      if (mode === 'verse') {
        m = s.match(reVerse);
        if (m) { cur.verses.push({ ref: m[1], text: m[2] }); continue; }
        if (cur.verses.length && /^[^。]*』$/.test(s)) { cur.verses[cur.verses.length - 1].text += s; continue; }
        mode = 'body';
      }
      m = s.match(reRef);
      if (m) {
        const before = s.slice(0, s.search(reRef)).trim();
        if (before) para.push(before);
        flush(); cur.ref = m[1].trim(); mode = 'end'; continue;
      }
      para.push(s);
      if (/[。！？』」）]$/.test(s)) flush();
    }
    flush();
    return out;
  }

  function summary(p) {
    return {
      ok: !!(p.title || p.outline.length || Object.keys(p.days).length),
      majors: p.outline.filter(x => x.lv === 1).length,
      items: p.outline.length,
      days: DAYS.split('').filter(d => p.days[d]).length
    };
  }

  const api = { parse, summary, DAYS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SY = api;
})(typeof self !== 'undefined' ? self : this);
