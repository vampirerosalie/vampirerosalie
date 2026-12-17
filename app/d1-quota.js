/** Return a classroom-friendly response only for a daily D1 row limit. */
export function d1QuotaResponse(error, now = Date.now()) {
  const messages = [];
  const seen = new Set();
  for (let item = error; item && !seen.has(item); item = item.cause) {
    seen.add(item);
    if (typeof item === 'string') {
      messages.push(item);
      break;
    }
    if (typeof item.message === 'string') messages.push(item.message);
  }
  const message = messages.join(' ');
  if (!/daily|free[ -]tier/i.test(message) || !/limit|quota/i.test(message)) return null;
  const kind = /\brows?[\s-]+(writes?|written)\b|\bdaily write (quota|limit)\b/i.test(message) ? 'write'
    : /\brows?[\s-]+reads?\b|\bdaily read (quota|limit)\b/i.test(message) ? 'read' : null;
  if (!kind) return null;
  const reset = new Date(now);
  reset.setUTCHours(24, 0, 0, 0);
  const resetAt = reset.getTime();
  return Response.json({
    code: kind === 'write' ? 'D1_WRITE_LIMIT' : 'D1_READ_LIMIT',
    error: kind === 'write'
      ? 'Cloudflare has paused database saves until the daily limit resets.'
      : 'Cloudflare has paused database reads until the daily limit resets.',
    resetAt,
  }, {
    status: 503,
    headers: {
      'Cache-Control': 'no-store',
      'Retry-After': String(Math.max(1, Math.ceil((resetAt - now) / 1000))),
    },
  });
}
