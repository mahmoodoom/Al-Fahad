// live.alfahadauto.com Worker. The page (live/page.html) is built into this file on deploy; data comes from n8n.
// The session token lives in an HttpOnly cookie. Deployed automatically from github.com/mahmoodoom/Al-Fahad (main).
const N8N = 'https://n8n.mbha.net/webhook/';
const tok = req => ((req.headers.get('cookie') || '').match(/(?:^|;\s*)s=([a-f0-9]{64})/) || [])[1] || '';
const PAGE = "__PAGE__";
const sec = { 'x-frame-options': 'DENY', 'referrer-policy': 'no-referrer', 'x-content-type-options': 'nosniff', 'cache-control': 'no-store' };
export default {
  async fetch(req) {
    const u = new URL(req.url);
    if (u.pathname === '/data' && req.method === 'GET') {
      const t = tok(req);
      if (!t) return new Response('{}', { status: 401, headers: { 'content-type': 'application/json', ...sec } });
      const r = await fetch(N8N + 'live-af-data', { headers: { 'x-token': t } });
      return new Response(r.status === 200 ? await r.text() : '{}', { status: r.status === 200 ? 200 : 401, headers: { 'content-type': 'application/json', ...sec } });
    }
    // /api/<name>?... -> n8n live-af-<name> with the session token: chats, one chat, a message's file (22-12-2026)
    const api = u.pathname.match(/^\/api\/(chats|chat|media)$/);
    if (api && req.method === 'GET') {
      const t = tok(req);
      if (!t) return new Response('{}', { status: 401, headers: { 'content-type': 'application/json', ...sec } });
      const r = await fetch(N8N + 'live-af-' + api[1] + u.search, { headers: { 'x-token': t } });
      const h = { ...sec, 'content-type': r.headers.get('content-type') || 'application/octet-stream' };
      if (api[1] === 'media' && r.ok) h['cache-control'] = 'private, max-age=3600';
      return new Response(r.body, { status: r.status, headers: h });
    }
    if (u.pathname === '/login' && req.method === 'POST') {
      const f = await req.formData().catch(() => null);
      const code = String((f && f.get('code')) || '').replace(/\D/g, '').slice(0, 6);
      const r = await fetch(N8N + 'live-af-login', { method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ code, ip: req.headers.get('cf-connecting-ip') || '' }) });
      const j = await r.json().catch(() => ({}));
      if (j.ok && /^[a-f0-9]{64}$/.test(j.token || ''))
        return new Response(null, { status: 303, headers: { location: '/', 'set-cookie': `s=${j.token}; Path=/; Max-Age=2592000; HttpOnly; Secure; SameSite=Lax`, ...sec } });
      return new Response(null, { status: 303, headers: { location: '/?e=' + (j.locked ? 2 : 1), ...sec } });
    }
    if (u.pathname === '/logout') return new Response(null, { status: 303, headers: { location: '/', 'set-cookie': 's=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax', ...sec } });
    if (u.pathname === '/logo.png') {
      const r = await fetch(N8N + 'live-af-logo');
      return new Response(r.body, { status: r.status, headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=86400' } });
    }
    if (u.pathname === '/' && req.method === 'GET') {
      return new Response(PAGE, { headers: { 'content-type': 'text/html; charset=utf-8', ...sec } });
    }
    return new Response('Not found', { status: 404, headers: sec });
  }
};
