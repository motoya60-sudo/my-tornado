import { Hono } from 'hono';
import type { AppEnv } from '../lib/hono-types';
import { authMiddleware } from '../middleware/auth';

export const groupsApp = new Hono<AppEnv>()
  .use('/*', authMiddleware)
  .post('/', (c) => {
    return c.json({ success: true, data: { message: 'Group created', groupId: 'group-abc' } }, 201);
  })
  .get('/:groupId', (c) => {
    const groupId = c.req.param('groupId');
    return c.json({ success: true, data: { id: groupId, name: '早寝早起きチーム', members: ['user-123', 'user-456'] } });
  })
  .get('/:groupId/ranking', (c) => {
    const groupId = c.req.param('groupId');
    const ranking = [
      { userId: 'user-456', score: 95, rank: 1 },
      { userId: 'user-123', score: 85, rank: 2 },
    ];
    const myRankInfo = { myRank: 2, topPercentage: 50 };
    return c.json({ success: true, data: { groupId, ranking, myRankInfo } });
  });


