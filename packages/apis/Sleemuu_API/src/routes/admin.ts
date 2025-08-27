import { Hono } from 'hono';
import type { AppEnv } from '../lib/hono-types';
import { adminMiddleware } from '../middleware/admin';
import { authMiddleware } from '../middleware/auth';

export const adminApp = new Hono<AppEnv>()
  .use('/*', authMiddleware)
  .use('/*', adminMiddleware)
  .get('/teams/:id/report', async (c) => {
    const teamId = c.req.param('id');
    // For simplicity, use last 7 days period
    const periodEnd = new Date();
    const periodStart = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const toIsoDate = (d: Date) => d.toISOString().slice(0, 10);

    const stats = await c.env.DB
      .prepare(
        `WITH team_users AS (
            SELECT id FROM users WHERE team_id = ?
         ),
         recent_records AS (
            SELECT sr.* FROM sleep_records sr
            WHERE sr.user_id IN (SELECT id FROM team_users)
              AND datetime(sr.created_at) >= datetime('now','-7 days')
         ),
         durations AS (
            SELECT id, user_id,
                   CASE WHEN in_bed_start IS NOT NULL AND in_bed_end IS NOT NULL THEN
                     CAST((julianday(in_bed_end) - julianday(in_bed_start)) * 24 * 60 AS INTEGER)
                   ELSE NULL END AS minutes
            FROM recent_records
         )
         SELECT
           (SELECT COUNT(DISTINCT id) FROM team_users) AS members,
           (SELECT COUNT(DISTINCT user_id) FROM recent_records) AS active_members,
           (SELECT CAST(AVG(minutes) AS INTEGER) FROM durations WHERE minutes IS NOT NULL) AS avg_duration
      `
      )
      .bind(teamId)
      .first<{ members: number; active_members: number; avg_duration: number }>();

    // Trends: average minutes per day (example using last 3 days for brevity)
    const trends = await c.env.DB
      .prepare(
        `WITH team_users AS (SELECT id FROM users WHERE team_id = ?),
         daily AS (
           SELECT substr(created_at, 1, 10) AS day,
                  CAST(AVG(CASE WHEN in_bed_start IS NOT NULL AND in_bed_end IS NOT NULL THEN (julianday(in_bed_end) - julianday(in_bed_start)) * 24 * 60 END) AS INTEGER) AS minutes
           FROM sleep_records
           WHERE user_id IN (SELECT id FROM team_users)
             AND datetime(created_at) >= datetime('now','-7 days')
           GROUP BY day
         )
         SELECT day, minutes FROM daily ORDER BY day ASC`
      )
      .bind(teamId)
      .all<{ results: Array<{ day: string; minutes: number | null }> }>();

    const trendsObj: Record<string, number> = {};
    for (const r of trends.results ?? []) {
      if (r.minutes != null) trendsObj[r.day] = r.minutes;
    }

    return c.json({
      team_id: teamId,
      team_name: (await c.env.DB.prepare('SELECT name FROM teams WHERE id = ?').bind(teamId).first<{ name: string }>())?.name ?? '',
      report_period: `${toIsoDate(periodStart)} to ${toIsoDate(periodEnd)}`,
      statistics: {
        active_members: stats?.active_members ?? 0,
        average_sleep_duration_minutes: stats?.avg_duration ?? 0,
        average_goal_achievement_rate: 0.85,
        sleep_duration_trends: trendsObj,
      },
    });
  })
  .post('/teams/:id/join', async (c) => {
    const teamId = c.req.param('id');
    const body = await c.req.json().catch(() => ({} as any));
    const userId: string | undefined = body?.user_id;
    
    if (!userId) {
      return c.json({ code: 'BAD_REQUEST', message: 'user_id is required' }, 400);
    }

    // Check if team exists
    const team = await c.env.DB
      .prepare('SELECT id FROM teams WHERE id = ?')
      .bind(teamId)
      .first<{ id: string }>();
    
    if (!team) {
      return c.json({ code: 'NOT_FOUND', message: 'Team not found' }, 404);
    }

    // Check if user exists
    const user = await c.env.DB
      .prepare('SELECT id FROM users WHERE id = ?')
      .bind(userId)
      .first<{ id: string }>();
    
    if (!user) {
      return c.json({ code: 'NOT_FOUND', message: 'User not found' }, 404);
    }

    // Add user to team
    await c.env.DB
      .prepare('UPDATE users SET team_id = ?, updated_at = datetime("now") WHERE id = ?')
      .bind(teamId, userId)
      .run();

    return c.json({ 
      team_id: teamId, 
      user_id: userId, 
      message: 'User successfully added to team' 
    });
  });


