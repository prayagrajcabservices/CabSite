import { defaultContent } from '../../lib/default-content.js';

export async function onRequestGet({ env }) {
  const row = await env.DB.prepare("SELECT published_json, published_at FROM site_content WHERE id = 'main'").first();
  return Response.json(row ? { ...JSON.parse(row.published_json), publishedAt: row.published_at } : defaultContent, {
    headers: { 'Cache-Control': 'no-store' }
  });
}
