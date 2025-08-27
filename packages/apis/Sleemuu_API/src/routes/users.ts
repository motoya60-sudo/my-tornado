import { Hono } from 'hono';
import type { AppEnv } from '../lib/hono-types';
import { authMiddleware } from '../middleware/auth';

export const usersApp = new Hono<AppEnv>()
  .use('/*', authMiddleware)
  .get('/me', async (c) => {
    const user = c.get('user');
    if (!user) return c.json({ code: 'UNAUTHORIZED', message: 'Unauthorized' }, 401);

    const db = c.env.DB;
    const selectedTodos = await db
      .prepare('SELECT todo_id FROM user_selected_todos WHERE user_id = ? ORDER BY created_at ASC')
      .bind(user.id)
      .all<{ results: Array<{ todo_id: string }> }>();

    return c.json({
      id: user.id,
      name: user.name ?? null,
      role: user.role,
      team_id: user.team_id,
      sleep_goal: {
        bedtime: user.bedtime,
        wakeup_time: user.wakeup_time,
      },
      selected_todo_ids: (selectedTodos.results ?? []).map((r: { todo_id: string }) => r.todo_id),
    });
  });


