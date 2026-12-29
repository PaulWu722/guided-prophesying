// Google 登入（選用）。只記錄登入者資料到 Supabase；申言稿不會上傳。
(async () => {
  const URL_ = 'https://gserdnkovlwfdgcaguqe.supabase.co';
  const KEY = 'sb_publishable_OkPLiqg_-Jnu1ywt8j-o0A_R_BFyIZN'; // 公開金鑰，資料由 RLS 保護
  const NAME = 'shenyan.v1.user', btn = document.getElementById('authBtn');
  const show = () => {
    const name = localStorage.getItem(NAME);
    btn.textContent = name ? name + '（登出）' : 'Google 登入';
    btn.onclick = name ? () => { localStorage.removeItem(NAME); show(); }
      : () => { location.href = URL_ + '/auth/v1/authorize?provider=google&redirect_to=' + encodeURIComponent(location.origin + location.pathname); };
    btn.hidden = false;
  };

  const token = new URLSearchParams(location.hash.slice(1)).get('access_token');
  if (token) {
    history.replaceState(null, '', location.pathname);
    const headers = { apikey: KEY, Authorization: 'Bearer ' + token };
    try {
      const r = await fetch(URL_ + '/auth/v1/user', { headers });
      if (!r.ok) throw new Error(r.status);
      const u = await r.json(), name = u.user_metadata?.full_name || u.email;
      const save = await fetch(URL_ + '/rest/v1/shenyan_profiles', {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates' },
        body: JSON.stringify({ id: u.id, email: u.email, name, last_login: new Date().toISOString() })
      });
      if (!save.ok) throw new Error(save.status);
      localStorage.setItem(NAME, name);
    } catch (e) { alert('登入沒有成功，請再試一次。'); }
  }

  // Supabase 還沒啟用 Google 之前不顯示按鈕
  try {
    const s = await (await fetch(URL_ + '/auth/v1/settings?apikey=' + KEY)).json();
    if (s.external.google || localStorage.getItem(NAME)) show();
  } catch (e) {}
})();
