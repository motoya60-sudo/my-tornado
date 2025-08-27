import { createMiddleware } from 'hono/factory';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import type { AppEnv } from '../lib/hono-types';

// Cache Apple JWKS across requests
const APPLE_JWKS_URL = 'https://appleid.apple.com/auth/keys';
const APPLE_JWKS = createRemoteJWKSet(new URL(APPLE_JWKS_URL));

// Authorization: Bearer <Apple Identity Token>
export const authMiddleware = createMiddleware<AppEnv>(
  async (c, next) => {
    const authHeader = c.req.header('authorization') || c.req.header('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return c.json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Missing Bearer token' } }, 401);
    }

    const token = authHeader.slice('Bearer '.length);
    try {
      // Try our app token (HS256) first
      let payload: Record<string, unknown> | undefined;
      try {
        const secret = new TextEncoder().encode(c.env.APP_JWT_SECRET);
        const res = await jwtVerify(token, secret, { algorithms: ['HS256'] });
        payload = res.payload as Record<string, unknown>;
      } catch {
        // Fallback to Apple identity token verification
        const res = await jwtVerify(token, APPLE_JWKS, {
          issuer: c.env.APPLE_ISS,
          audience: c.env.APPLE_AUD,
        });
        payload = res.payload as Record<string, unknown>;
      }

      const appleSub = String((payload as any).sub || '');
      if (!appleSub) {
        return c.json({ success: false, error: { code: 'INVALID_TOKEN', message: 'Missing sub in token' } }, 401);
      }

      // Upsert user by Apple sub
      const db = c.env.DB;
      // Ensure users table has expected columns; if not, this will throw at runtime (assumes schema is applied)
      let user = await db
        .prepare('SELECT id, apple_user_id, name, role, team_id, bedtime, wakeup_time FROM users WHERE apple_user_id = ?')
        .bind(appleSub)
        .first<{
          id: string;
          apple_user_id: string;
          name: string | null;
          role: string;
          team_id: string | null;
          bedtime: string | null;
          wakeup_time: string | null;
        }>();

      if (!user) {
        const id = crypto.randomUUID();
        const name = (payload.email as string | undefined) ?? null;
        await db
          .prepare(
            'INSERT INTO users (id, apple_user_id, name, role, team_id, bedtime, wakeup_time, created_at, updated_at) VALUES (?, ?, ?, ?, NULL, NULL, NULL, datetime("now"), datetime("now"))'
          )
          .bind(id, appleSub, name, 'member')
          .run();
        user = await db
          .prepare('SELECT id, apple_user_id, name, role, team_id, bedtime, wakeup_time FROM users WHERE id = ?')
          .bind(id)
          .first<any>();
      }

      c.set('auth', { sub: appleSub, claims: payload });
      c.set('user', user);
      await next();
    } catch (err) {
      return c.json({ success: false, error: { code: 'INVALID_TOKEN', message: 'Token verification failed' } }, 401);
    }
  }
);


