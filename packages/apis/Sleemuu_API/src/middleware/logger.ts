import { createMiddleware } from 'hono/factory';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

function shouldLog(level: LogLevel, envLevel?: string): boolean {
  const order: LogLevel[] = ['debug', 'info', 'warn', 'error'];
  const current = (envLevel as LogLevel) || 'debug';
  return order.indexOf(level) >= order.indexOf(current);
}

function generateRequestId(): string {
  try {
    const buf = new Uint8Array(8);
    crypto.getRandomValues(buf);
    return Array.from(buf, (b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    return `${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
  }
}

import type { AppEnv } from '../lib/hono-types';

export const loggerMiddleware = createMiddleware<AppEnv>(
  async (c, next) => {
    const startedAt = Date.now();
    const reqId = generateRequestId();
    c.set('reqId', reqId);

    const url = new URL(c.req.url);
    const method = c.req.method;
    const ua = c.req.header('user-agent') || '';
    const ip = c.req.header('cf-connecting-ip') || c.req.header('x-forwarded-for') || '';
    const level = c.env.LOG_LEVEL || 'debug';

    let bodyPreview: unknown = undefined;
    try {
      const raw = c.req.raw.clone();
      const text = await raw.text();
      if (text) {
        try {
          bodyPreview = JSON.parse(text);
        } catch {
          bodyPreview = text.slice(0, 2048);
        }
      }
    } catch {
      // ignore
    }

    if (shouldLog('debug', level)) {
      console.log(
        JSON.stringify({
          ts: new Date().toISOString(),
          level: 'debug',
          type: 'request',
          reqId,
          method,
          path: url.pathname,
          query: Object.fromEntries(url.searchParams.entries()),
          ua,
          ip,
          body: bodyPreview,
        })
      );
    }

    try {
      await next();
    } finally {
      const durationMs = Date.now() - startedAt;
      // add correlation header
      try {
        c.header('x-request-id', reqId);
      } catch {}

      if (shouldLog('info', level)) {
        console.log(
          JSON.stringify({
            ts: new Date().toISOString(),
            level: 'info',
            type: 'response',
            reqId,
            method,
            path: url.pathname,
            status: c.res?.status ?? 0,
            durationMs,
          })
        );
      }
    }
  }
);


