const encoder = new TextEncoder();
const cookieName = '__Host-socrates';
const lifetime = 60 * 60 * 24 * 7;
const attempts = new Map();
const b64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');

async function sign(value, secret) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64(await crypto.subtle.sign('HMAC', key, encoder.encode(value)));
}
async function same(a, b) {
  const hashes = await Promise.all([a, b].map(v => crypto.subtle.digest('SHA-256', encoder.encode(v))));
  const [x, y] = hashes.map(h => new Uint8Array(h));
  let result = 0;
  for (let i = 0; i < x.length; i++) result |= x[i] ^ y[i];
  return result === 0;
}
export async function sessionValid(cookie, env, now = Date.now()) {
  if (!env.SITE_PASSWORD || !env.SESSION_SECRET || !cookie) return false;
  const value = cookie.split(';').map(p => p.trim()).find(p => p.startsWith(cookieName + '='))?.slice(cookieName.length + 1);
  if (!value || value.length > 300) return false;
  const parts = value.split('.');
  if (parts.length !== 3) return false;
  const [expires, nonce, signature] = parts;
  if (!/^\d{10,13}$/.test(expires) || Number(expires) <= now || Number(expires) > now + lifetime * 1000 || !/^[A-Za-z0-9_-]{20,64}$/.test(nonce)) return false;
  return same(signature, await sign(`${expires}.${nonce}`, env.SESSION_SECRET + ':' + env.SITE_PASSWORD));
}
const headers = {
  'Cache-Control': 'private, no-store, max-age=0',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex, nofollow',
};
function page(message = '', status = 200) {
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>SOCRATES — An examined life</title><link rel="icon" href="/favicon.svg"><style>
  *{box-sizing:border-box}html{color-scheme:dark}body{margin:0;background:#080808;color:#f5f5f2;font:16px/1.65 Arial,Helvetica,sans-serif;min-height:100svh;display:flex;flex-direction:column}header,footer{padding:28px 5vw;display:flex;justify-content:space-between;align-items:center}header{border-bottom:1px solid #292929}a{color:inherit}header a{text-decoration:none;font:24px Georgia,serif;letter-spacing:.13em}.label{text-transform:uppercase;letter-spacing:.18em;font-size:12px;color:#b4b4af}main{flex:1;display:grid;place-items:center;padding:65px 24px}.gate{width:100%;max-width:490px}.eyebrow{display:flex;align-items:center;gap:16px}.eyebrow:before{content:'';width:32px;height:1px;background:#aaa}h1{font:normal clamp(56px,10vw,84px)/1.02 Georgia,serif;letter-spacing:-.045em;margin:28px 0}p{color:#bdbdb8;margin:0 0 36px;font-size:17px}label{display:block;font-size:14px;margin-bottom:10px}input{display:block;width:100%;border:1px solid #484848;background:#101010;color:white;padding:16px;font-size:18px;border-radius:0}button{width:100%;background:#efefeb;color:#090909;padding:17px;margin-top:16px;border:1px solid #efefeb;font-size:15px;font-weight:bold;cursor:pointer}button:hover{background:#fff}input:focus-visible,button:focus-visible,a:focus-visible{outline:2px solid #fff;outline-offset:4px}.error{color:#fff;border-left:2px solid #fff;padding-left:12px;font-size:14px;margin:16px 0}.fine{font-size:13px;color:#999;margin-top:24px}footer{border-top:1px solid #292929;color:#999;font-size:13px}@media(max-width:500px){header .label{display:none}footer{align-items:start;gap:20px}}
  </style></head><body><header><a href="/">SOCRATES</a><span class="label">An examined life</span></header><main><div class="gate"><div class="eyebrow label">An independent school of thought</div><h1>Every question<br>opens a door.</h1><p>A considered path through philosophy.<br>Enter your password to begin.</p><form method="post" action="/auth/login"><label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password" required maxlength="256" placeholder="Your password" aria-describedby="message">${message ? `<div class="error" id="message" role="alert">${message}</div>` : '<span id="message"></span>'}<button type="submit">Enter SOCRATES</button></form><p class="fine">Watch. Read. Question. Think for yourself.</p></div></main><footer><span>Philosophy, at your own pace.</span><span>SOCRATES © 2026</span></footer></body></html>`, {status, headers: {...headers, 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'self'"}});
}
export async function protectRequest(request, env, next) {
  const url = new URL(request.url);
  // Public build assets carry interface code only; curriculum is server-rendered after the gate.
  if (url.pathname === '/favicon.svg' || url.pathname.startsWith('/assets/') || url.pathname.startsWith('/@') || url.pathname.startsWith('/node_modules/') || url.pathname.startsWith('/__vite')) return next();
  if (!env.SITE_PASSWORD || !env.SESSION_SECRET || env.SESSION_SECRET.length < 32) return page('The study room is being prepared. Please return shortly.', 503);
  if (url.pathname === '/auth/login' || url.pathname === '/auth/logout') {
    if (request.method !== 'POST') return new Response('Method not allowed', {status:405,headers:{...headers,Allow:'POST'}});
    if (request.headers.get('Origin') !== url.origin) return new Response('Request origin not allowed', {status:403,headers});
    if (url.pathname === '/auth/logout') return new Response(null, {status:303,headers:{...headers,Location:'/', 'Set-Cookie':`${cookieName}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`}});
    if (!request.headers.get('Content-Type')?.startsWith('application/x-www-form-urlencoded')) return new Response('Unsupported form', {status:415,headers});
    if (Number(request.headers.get('Content-Length') || 0) > 2048) return new Response('Request too large', {status:413,headers});
    const ip = request.headers.get('CF-Connecting-IP') || 'local';
    const now = Date.now();
    // Per-isolate throttling supplements the host access boundary; it is not a distributed rate limiter.
    if (attempts.size > 5000) for (const [key, record] of attempts) if (now > record.until) attempts.delete(key);
    let record = attempts.get(ip);
    if (record && record.until > now && record.count >= 8) return page('Too many attempts. Please wait fifteen minutes before trying again.', 429);
    if (!record || now >= record.until) record = {count:0,until:now + 900000};
    const body = await request.text();
    if (body.length > 2048) return new Response('Request too large', {status:413,headers});
    const password = new URLSearchParams(body).get('password') || '';
    if (password.length > 256 || !await same(password, env.SITE_PASSWORD)) {
      record.count++; attempts.set(ip, record);
      return page('That password is not correct. Please try again.', 401);
    }
    attempts.delete(ip);
    const value = `${now + lifetime * 1000}.${b64(crypto.getRandomValues(new Uint8Array(24)))}`;
    const token = `${value}.${await sign(value, env.SESSION_SECRET + ':' + env.SITE_PASSWORD)}`;
    return new Response(null, {status:303, headers:{...headers,Location:'/', 'Set-Cookie':`${cookieName}=${token}; Path=/; Max-Age=${lifetime}; HttpOnly; Secure; SameSite=Lax`}});
  }
  if (!await sessionValid(request.headers.get('Cookie'), env)) {
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Unauthorised', {status:401,headers});
    return page();
  }
  const response = await next();
  const secured = new Response(response.body, response);
  for (const [key,value] of Object.entries(headers)) secured.headers.set(key,value);
  return secured;
}
