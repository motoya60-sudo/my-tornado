import { zValidator } from '@hono/zod-validator';
import { Hono } from 'hono';
import { SignJWT, createRemoteJWKSet, jwtVerify } from 'jose';
import { getOrCreateUserByAppleSub } from '../lib/db';
import type { AppEnv } from '../lib/hono-types';
import { appleSignInSchema, loginSchema, registerSchema } from '../lib/schemas';
import { authMiddleware } from '../middleware/auth';

const APPLE_JWKS_URL = 'https://appleid.apple.com/auth/keys';
const APPLE_JWKS = createRemoteJWKSet(new URL(APPLE_JWKS_URL));

const authRoutes = new Hono<AppEnv>()
  // メール登録（ダミー実装）
  .post('/register', zValidator('json', registerSchema), (c) => {
    const { username, email } = c.req.valid('json');
    return c.json({ success: true, data: { message: 'User registered successfully', username, email } }, 201);
  })
  // メールログイン（ダミー実装）
  .post('/login', zValidator('json', loginSchema), async (c) => {
    const { email } = c.req.valid('json');
    const secret = new TextEncoder().encode(c.env.APP_JWT_SECRET);
    const now = Math.floor(Date.now() / 1000);
    const token = await new SignJWT({ email })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt(now)
      .setExpirationTime(now + 60 * 60 * 24 * 7)
      .setSubject(`email:${email}`)
      .sign(secret);
    return c.json({ success: true, data: { token } });
  })
  // Sign in with Apple
  .post('/apple/signin', zValidator('json', appleSignInSchema), async (c) => {
    const { identityToken, fullName } = c.req.valid('json');

    // 1) Verify Apple identity token (JWT) via Apple JWKS
    const { payload } = await jwtVerify(identityToken, APPLE_JWKS, {
      issuer: c.env.APPLE_ISS,
      audience: c.env.APPLE_AUD,
    });

    // Apple のユーザー一意ID
    const appleSub = payload.sub as string;
    const appleEmail = (payload.email as string | undefined) ?? undefined;

    // 2) Upsert user in D1
    const user = await getOrCreateUserByAppleSub(c, appleSub, appleEmail);

    // 3) Issue our app JWT
    const secret = new TextEncoder().encode(c.env.APP_JWT_SECRET);
    const now = Math.floor(Date.now() / 1000);
    const appJwt = await new SignJWT({ provider: 'apple', appleSub, appleEmail, uid: user.id })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt(now)
      .setExpirationTime(now + 60 * 60 * 24 * 7)
      .setSubject(appleSub)
      .sign(secret);

    return c.json({ success: true, data: { token: appJwt, profile: { name: fullName, email: appleEmail } } });
  });

const userRoutes = new Hono<AppEnv>()
  .use('/*', authMiddleware)
  .get('/me', (c) => {
    const auth = c.get('auth') as { sub?: string; claims?: Record<string, unknown> } | undefined;
    const user = { id: auth?.sub ?? 'unknown', email: (auth?.claims as any)?.appleEmail ?? null };
    return c.json({ success: true, data: user });
  })
  .put('/me', (c) => {
    return c.json({ success: true, data: { message: 'Profile updated successfully' } });
  })
  .delete('/me', (c) => {
    return c.json({ success: true, data: { message: 'User deleted successfully' } }, 200);
  });

export const authApp = new Hono<{ Bindings: CloudflareBindings }>();
authApp.route('/auth', authRoutes);
authApp.route('/users', userRoutes);


