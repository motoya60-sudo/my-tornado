import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { AppEnv } from './lib/hono-types';
import { loggerMiddleware } from './middleware/logger';
import { adminApp } from './routes/admin';
import { dashboardApp } from './routes/dashboard';
import { sleepRecordsApp } from './routes/sleep-records';
import { teamsApp } from './routes/teams';
import { todoCompletionsApp } from './routes/todo-completions';
import { todosApp } from './routes/todos';
import { usersApp } from './routes/users';

const app = new Hono<AppEnv>().basePath('/v1');

// CORS
app.use('*', cors());

// Verbose Logger
app.use('*', loggerMiddleware);

// Health check
app.get('/health', (c) => c.json({ success: true, data: { status: 'ok', reqId: c.get('reqId') } }));

// Mount modular route apps
app.route('/todos', todosApp);
app.route('/users', usersApp);
app.route('/sleep-records', sleepRecordsApp);
app.route('/dashboard', dashboardApp);
app.route('/teams', teamsApp);
app.route('/todo-completions', todoCompletionsApp);
app.route('/admin', adminApp);

// 404 handler（reqId付き）
app.notFound((c) => c.json({ success: false, error: { code: 'NOT_FOUND', message: 'Not Found' }, reqId: c.get('reqId') }, 404));

// Error handler
app.onError((err, c) => {
  console.error(String(err));
  return c.json({ success: false, error: { code: 'INTERNAL', message: 'Internal Server Error' }, reqId: c.get('reqId') }, 500);
});

export default app;
