import { zValidator } from '@hono/zod-validator';
import { Hono } from 'hono';
import type { AppEnv } from '../lib/hono-types';
import { todoSchema } from '../lib/schemas';
import { authMiddleware } from '../middleware/auth';

export const todosApp = new Hono<AppEnv>()
  .use('/*', authMiddleware)
  .get('/', (c) => {
    const todos = [{ id: 'todo-01', title: '寝る前にストレッチする', completed: false }];
    return c.json({ success: true, data: todos });
  })
  .post('/', zValidator('json', todoSchema), (c) => {
    const newTodo = c.req.valid('json');
    return c.json({ success: true, data: { message: 'TODO created', todo: { ...newTodo, id: 'todo-02' } } }, 201);
  })
  .post('/:todoId/complete', (c) => {
    const todoId = c.req.param('todoId');
    return c.json({ success: true, data: { message: `TODO ${todoId} completed!` } });
  });


