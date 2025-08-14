import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { AppEnv } from './lib/hono-types';
import { loggerMiddleware } from './middleware/logger';
import { authApp } from './routes/auth';
import { avatarsApp } from './routes/avatars';
import { groupsApp } from './routes/groups';
import { sleepApp } from './routes/sleep';
import { todosApp } from './routes/todos';

const app = new Hono<AppEnv>().basePath('/api/v1');

// CORS
app.use('*', cors());

// Verbose Logger
app.use('*', loggerMiddleware);

// Health check
app.get('/health', (c) => c.json({ success: true, data: { status: 'ok', reqId: c.get('reqId') } }));

// Mount modular route apps
app.route('/', authApp);
app.route('/avatars', avatarsApp);
app.route('/groups', groupsApp);
app.route('/sleep', sleepApp);
app.route('/todos', todosApp);

// 404 handler（reqId付き）
app.notFound((c) => c.json({ success: false, error: { code: 'NOT_FOUND', message: 'Not Found' }, reqId: c.get('reqId') }, 404));

// Error handler
app.onError((err, c) => {
  console.error(String(err));
  return c.json({ success: false, error: { code: 'INTERNAL', message: 'Internal Server Error' }, reqId: c.get('reqId') }, 500);
});

export default app;
