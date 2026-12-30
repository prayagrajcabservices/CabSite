import { defaultContent, normalizeContent } from '../../../lib/default-content.js';
import { isAdmin } from './session.js';

export async function onRequestGet({ request, env }) {
  if (!await isAdmin(request, env)) return Response.json({ error: 'Sign in required.' }, { status: 401 });
  const row = await env.DB.prepare("SELECT published_json, draft_json, updated_at, published_at FROM site_content WHERE id = 'main'").first();
  return Response.json(row ? {
    published: JSON.parse(row.published_json), draft: row.draft_json ? JSON.parse(row.draft_json) : JSON.parse(row.published_json),
    hasDraft: Boolean(row.draft_json), hasContent: true, updatedAt: row.updated_at, publishedAt: row.published_at
  } : { published: defaultContent, draft: defaultContent, hasDraft: false, hasContent: false, updatedAt: null, publishedAt: null }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function onRequestPut({ request, env }) {
  if (!await isAdmin(request, env)) return Response.json({ error: 'Sign in required.' }, { status: 401 });
  if (request.headers.get('Origin') !== new URL(request.url).origin) return Response.json({ error: 'Invalid origin.' }, { status: 403 });
  let content;
  try { content = normalizeContent(await request.json()); }
  catch (error) { return Response.json({ error: error.message || 'Invalid content.' }, { status: 400 }); }
  const now = new Date().toISOString();
  await env.DB.prepare(`INSERT INTO site_content (id, published_json, draft_json, updated_at, published_at)
    VALUES ('main', ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET draft_json = excluded.draft_json, updated_at = excluded.updated_at`)
    .bind(JSON.stringify(defaultContent), JSON.stringify(content), now, now).run();
  return Response.json({ saved: true, updatedAt: now }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function onRequestDelete({ request, env }) {
  if (!await isAdmin(request, env)) return Response.json({ error: 'Sign in required.' }, { status: 401 });
  if (request.headers.get('Origin') !== new URL(request.url).origin) return Response.json({ error: 'Invalid origin.' }, { status: 403 });
  await env.DB.prepare("UPDATE site_content SET draft_json = NULL, updated_at = ? WHERE id = 'main'").bind(new Date().toISOString()).run();
  return Response.json({ discarded: true }, { headers: { 'Cache-Control': 'no-store' } });
}
