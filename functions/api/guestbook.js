// Julian 留言板：同域 Pages Functions + D1（绑定名 DB）。
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

async function ensureTable(db) {
  await db
    .prepare(
      'CREATE TABLE IF NOT EXISTS guestbook (id TEXT PRIMARY KEY, name TEXT NOT NULL, message TEXT NOT NULL, created_at INTEGER NOT NULL)'
    )
    .run();
}

const toMessage = (row) => ({
  id: row.id,
  name: row.name,
  message: row.message, text: row.message,
  createdAt: row.created_at, t: row.created_at,
});

export async function onRequestGet({ env }) {
  if (!env.DB) return json({ error: 'D1 binding DB is not configured' }, 500);
  await ensureTable(env.DB);
  const { results } = await env.DB.prepare(
    'SELECT id, name, message, created_at FROM guestbook ORDER BY created_at DESC LIMIT 100'
  ).all();
  return json((results || []).map(toMessage));
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: 'D1 binding DB is not configured' }, 500);
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Invalid JSON' }, 400);
  }
  const name = String(body?.name || '').trim().slice(0, 40) || '匿名访客';
  const message = String(body?.message || body?.text || '').trim().slice(0, 500);
  if (!message) return json({ error: 'Message is required' }, 400);
  await ensureTable(env.DB);
  const createdAt = Date.now();
  const row = {
    id: `t${createdAt}-${crypto.randomUUID().slice(0, 8)}`,
    name,
    message,
    created_at: createdAt,
  };
  await env.DB.prepare(
    'INSERT INTO guestbook (id, name, message, created_at) VALUES (?1, ?2, ?3, ?4)'
  )
    .bind(row.id, row.name, row.message, row.created_at)
    .run();
  return json(toMessage(row), 201);
}
