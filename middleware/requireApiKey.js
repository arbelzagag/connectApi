import crypto from 'crypto';

const mask = (s) => !s
  ? '(empty)'
  : s[0] + '*'.repeat(Math.max(0, s.length - 5)) + s.slice(-4); 

export default function requireApiKey(req, res, next) {
  const expected = (process.env.API_KEY ?? '').trim();
  const provided = (req.get('x-api-key') ?? '').trim(); 

  if (process.env.DEBUG_API_KEY === '1') {
    console.log('[API-KEY DEBUG]', {
      path: req.method + ' ' + req.originalUrl,
      hasHeader: 'x-api-key' in req.headers,
      providedLen: provided.length,
      providedMasked: mask(provided),
      expectedSet: Boolean(expected),
      expectedMasked: mask(expected),
      equal: provided === expected,
    });

  }

  if (req.path === '/status') return next();
  if (!expected) return next(new Error('API_KEY is not set'));
  if (expected.length !== Buffer.byteLength(provided))    
    return res.status(401).json({ error: 'Unauthorized' });

  const ok = crypto.timingSafeEqual(
    Buffer.from(expected, 'utf8'),
    Buffer.from(provided, 'utf8')
  );
  if (!ok) return res.status(401).json({ error: 'Unauthorized' });

  next();
}
