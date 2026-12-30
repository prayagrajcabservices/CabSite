const encoder = new TextEncoder();
const COOKIE = 'cab_admin_session';
const SESSION_SECONDS = 60 * 60 * 12;

function b64url(bytes) {
  let binary = '';
  new Uint8Array(bytes).forEach(byte => { binary += String.fromCharCode(byte); });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

async function sign(value, secret) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64url(await crypto.subtle.sign('HMAC', key, encoder.encode(value)));
}

function cookieValue(request) {
  return (request.headers.get('Cookie') || '').split(';').map(part => part.trim()).find(part => part.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1) || '';
}

export async function isAdmin(request, env) {
  const token = cookieValue(request);
  const split = token.lastIndexOf('.');
  if (split < 1 || !env.ADMIN_SESSION_SECRET) return false;
  const payload = token.slice(0, split);
  const signature = token.slice(split + 1);
  if (!signature || signature !== await sign(payload, env.ADMIN_SESSION_SECRET)) return false;
  try { return JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))).exp > Date.now(); }
  catch { return false; }
}

function sameOrigin(request) {
  return request.headers.get('Origin') === new URL(request.url).origin;
}

export async function onRequestGet({ request, env }) {
  return Response.json({ authenticated: await isAdmin(request, env) }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return Response.json({ error: 'Invalid origin.' }, { status: 403 });
  if (!env.ADMIN_PASSWORD || !env.ADMIN_SESSION_SECRET) return Response.json({ error: 'Admin login is not configured yet.' }, { status: 503 });
  let body;
  try { body = await request.json(); } catch { return Response.json({ error: 'Invalid request.' }, { status: 400 }); }
  if (typeof body.password !== 'string' || body.password !== env.ADMIN_PASSWORD) {
    return Response.json({ error: 'Password did not match.' }, { status: 401 });
  }
  const payload = b64url(encoder.encode(JSON.stringify({ exp: Date.now() + SESSION_SECONDS * 1000 })));
  const token = `${payload}.${await sign(payload, env.ADMIN_SESSION_SECRET)}`;
  return Response.json({ authenticated: true }, {
    headers: {
      'Cache-Control': 'no-store',
      'Set-Cookie': `${COOKIE}=${token}; Path=/api/admin; Max-Age=${SESSION_SECONDS}; HttpOnly; Secure; SameSite=Strict`
    }
  });
}

export async function onRequestDelete({ request }) {
  if (!sameOrigin(request)) return Response.json({ error: 'Invalid origin.' }, { status: 403 });
  return Response.json({ authenticated: false }, {
    headers: { 'Cache-Control': 'no-store', 'Set-Cookie': `${COOKIE}=; Path=/api/admin; Max-Age=0; HttpOnly; Secure; SameSite=Strict` }
  });
}
