import { isAdmin } from './session.js';

export async function onRequestPost({ request, env }) {
  if (!await isAdmin(request, env)) return Response.json({ error: 'Sign in required.' }, { status: 401 });
  if (request.headers.get('Origin') !== new URL(request.url).origin) return Response.json({ error: 'Invalid origin.' }, { status: 403 });
  const now = new Date().toISOString();
  const result = await env.DB.prepare("UPDATE site_content SET published_json = draft_json, draft_json = NULL, updated_at = ?, published_at = ? WHERE id = 'main' AND draft_json IS NOT NULL").bind(now, now).run();
  if (!result.meta?.changes) return Response.json({ error: 'There is no saved draft to publish.' }, { status: 409 });
  return Response.json({ published: true, publishedAt: now }, { headers: { 'Cache-Control': 'no-store' } });
}
