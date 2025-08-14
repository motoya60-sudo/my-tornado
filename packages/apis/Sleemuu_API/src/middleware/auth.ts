import { createMiddleware } from 'hono/factory';
import { jwtVerify } from 'jose';
import type { AppEnv } from '../lib/hono-types';

// Authorization: Bearer <app-jwt>
export const authMiddleware = createMiddleware<AppEnv>(
  async (c, next) => {
    const auth = c.req.header('authorization') || c.req.header('Authorization');
    if (!auth?.startsWith('Bearer ')) {
      return c.json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Missing Bearer token' } }, 401);
    }
    const token = auth.slice('Bearer '.length);
    try {
      const secret = new TextEncoder().encode(c.env.APP_JWT_SECRET);
      const result = await jwtVerify(token, secret, { algorithms: ['HS256'] });
      c.set('auth', { sub: result.payload.sub, claims: result.payload });
      await next();
    } catch (_) {
      return c.json({ success: false, error: { code: 'INVALID_TOKEN', message: 'Token verification failed' } }, 401);
    }
  }
);


