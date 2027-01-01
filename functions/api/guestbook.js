// Julian 留言板：同域 Pages Functions + D1（绑定名 DB）。
// 防刷：同 IP 哈希 60 秒 1 条；相同内容 10 分钟内拒绝；名字 <=20 字、留言 <=200 字；拒绝链接和脚本标签。
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

const NAME_MAX = 20;
const MESSAGE_MAX = 200;
const IP_INTERVAL_MS = 60 * 1000;
const DUPLICATE_INTERVAL_MS = 10 * 60 * 1000;
const LINK_RE =
  /(?:https?:\/\/|www\.)[^\s]+|\b[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.(?:com|net|org|cn|io|co|me|xyz|top|site|online|info|biz|cc|tv|app|dev)\b/i;
const SCRIPT_RE = /<\s*\/?\s*script\b|javascript\s*:/i;
const charLength = (s) => [...s].length;

async function ensureTable(db) {
  await db
    .prepare(
      'CREATE TABLE IF NOT EXISTS guestbook (id TEXT PRIMARY KEY, name TEXT NOT NULL, message TEXT NOT NULL, created_at INTEGER NOT NULL, ip_hash TEXT)'
    )
    .run();
  // 旧表没有 ip_hash 列时补上；列已存在时 ALTER 会报错，忽略即可。
  try {
    await db.prepare('ALTER TABLE guestbook ADD COLUMN ip_hash TEXT').run();
  } catch {}
  await db
    .prepare('CREATE INDEX IF NOT EXISTS idx_guestbook_ip_created ON guestbook (ip_hash, created_at)')
    .run();
  await db
    .prepare('CREATE INDEX IF NOT EXISTS idx_guestbook_message_created ON guestbook (message, created_at)')
    .run();
}

// 只保存 IP 的 SHA-256 哈希，不保存原始 IP。
async function hashIp(request) {
  const ip =
    request.headers.get('CF-Connecting-IP') ||
    (request.headers.get('X-Forwarded-For') || '').split(',')[0].trim() ||
    'unknown';
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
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
  const name = String(body?.name || '').trim() || '匿名访客';
  const message = String(body?.message || body?.text || '').trim();
  if (!message) return json({ error: 'Message is required' }, 400);
  if (charLength(name) > NAME_MAX) return json({ error: '名字不能超过 20 字' }, 400);
  if (charLength(message) > MESSAGE_MAX) return json({ error: '留言不能超过 200 字' }, 400);
  if (LINK_RE.test(name) || LINK_RE.test(message) || SCRIPT_RE.test(name) || SCRIPT_RE.test(message)) {
    return json({ error: '留言不能包含链接或脚本标签' }, 400);
  }
  await ensureTable(env.DB);
  const createdAt = Date.now();
  const ipHash = await hashIp(request);
  const row = {
    id: `t${createdAt}-${crypto.randomUUID().slice(0, 8)}`,
    name,
    message,
    created_at: createdAt,
  };
  // 原子插入：同 IP 哈希 60 秒内已有留言、或相同内容 10 分钟内已有留言时不插入，
  // 避免并发请求绕过先查后写的检查。
  const result = await env.DB.prepare(
    'INSERT INTO guestbook (id, name, message, created_at, ip_hash) ' +
      'SELECT ?1, ?2, ?3, ?4, ?5 ' +
      'WHERE NOT EXISTS (SELECT 1 FROM guestbook WHERE ip_hash = ?5 AND created_at > ?6) ' +
      'AND NOT EXISTS (SELECT 1 FROM guestbook WHERE message = ?3 AND created_at > ?7)'
  )
    .bind(row.id, row.name, row.message, row.created_at, ipHash, createdAt - IP_INTERVAL_MS, createdAt - DUPLICATE_INTERVAL_MS)
    .run();
  if (!result.meta?.changes) {
    const duplicate = await env.DB.prepare(
      'SELECT 1 AS hit FROM guestbook WHERE message = ?1 AND created_at > ?2 LIMIT 1'
    )
      .bind(message, createdAt - DUPLICATE_INTERVAL_MS)
      .first();
    return json(
      { error: duplicate ? '相同内容 10 分钟内不能重复发送' : '发送太频繁，请 60 秒后再试' },
      429
    );
  }
  return json(toMessage(row), 201);
}
