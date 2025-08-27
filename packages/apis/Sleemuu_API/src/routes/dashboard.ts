import { Hono } from 'hono';
import type { AppEnv } from '../lib/hono-types';
import { authMiddleware } from '../middleware/auth';

export const dashboardApp = new Hono<AppEnv>()
  .use('/*', authMiddleware)
  .get('/', async (c) => {
    const user = c.get('user');
    if (!user) return c.json({ code: 'UNAUTHORIZED', message: 'Unauthorized' }, 401);

    // 直近の睡眠記録を取得（全てのフィールドを含む）
    const last = await c.env.DB
      .prepare(`
        SELECT 
          id,
          start_intent_at,
          phone_locked_at,
          phone_unlocked_at,
          end_intent_at,
          in_bed_start,
          in_bed_end,
          deep_sleep_minutes,
          rem_sleep_minutes,
          created_at,
          updated_at
        FROM sleep_records 
        WHERE user_id = ? 
        ORDER BY COALESCE(updated_at, created_at) DESC 
        LIMIT 1
      `)
      .bind(user.id)
      .first<any>();

    // 睡眠記録のデータを整形
    let lastSleepRecord = null;
    if (last) {
      lastSleepRecord = {
        id: last.id,
        start_intent_at: last.start_intent_at,
        phone_locked_at: last.phone_locked_at,
        phone_unlocked_at: last.phone_unlocked_at,
        end_intent_at: last.end_intent_at,
        healthkit_data: {
          in_bed_start: last.in_bed_start,
          in_bed_end: last.in_bed_end,
          deep_sleep_minutes: last.deep_sleep_minutes,
          rem_sleep_minutes: last.rem_sleep_minutes
        },
        created_at: last.created_at,
        updated_at: last.updated_at
      };
    }

    // Simple avatar calculation example
    const completions = await c.env.DB
      .prepare('SELECT COUNT(1) as cnt FROM todo_completions WHERE user_id = ? AND datetime(completed_at) >= datetime("now", "-7 days")')
      .bind(user.id)
      .first<{ cnt: number }>();
    const affinity = Math.min(100, 70 + ((completions?.cnt ?? 0) % 30));
    const condition = affinity >= 80 ? 'genki' : 'nemui';

    let teamSummary: any = null;
    if (user.team_id) {
      // Respect member_visibility_settings
      const team = await c.env.DB
        .prepare('SELECT id, name, member_visibility_settings FROM teams WHERE id = ?')
        .bind(user.team_id)
        .first<{ id: string; name: string; member_visibility_settings: string }>();
      if (team) {
        const vis = JSON.parse(team.member_visibility_settings || '{}') as {
          show_sleep_duration?: boolean;
          show_cycle_deviation?: boolean;
          show_sleep_status?: boolean;
          show_affinity_contribution?: boolean;
        };

        const members = await c.env.DB
          .prepare(
            'SELECT id as user_id, name FROM users WHERE team_id = ? ORDER BY name NULLS LAST, id ASC'
          )
          .bind(team.id)
          .all<{ results: Array<{ user_id: string; name: string | null }> }>();

        const memberSummaries = await Promise.all(
          (members.results ?? []).map(async (m: { user_id: string; name: string | null }) => {
            const latest = await c.env.DB
              .prepare('SELECT sleep_at, wakeup_at, phone_unlocked_at FROM sleep_records WHERE user_id = ? ORDER BY updated_at DESC LIMIT 1')
              .bind(m.user_id)
              .first<{ sleep_at?: string | null; wakeup_at?: string | null; phone_unlocked_at?: string | null }>();
            const durationMinutes = latest?.sleep_at && latest?.wakeup_at
              ? Math.max(0, Math.floor((Date.parse(latest.wakeup_at) - Date.parse(latest.sleep_at)) / 60000))
              : null;
            const sleepStatus = latest?.phone_unlocked_at ? 'awake' : 'sleeping';
            return {
              user_id: m.user_id,
              name: m.name ?? '名無し',
              sleep_duration_minutes: vis.show_sleep_duration ? durationMinutes : null,
              cycle_deviation_percent: vis.show_cycle_deviation ? 95.8 : null,
              sleep_status: vis.show_sleep_status ? sleepStatus : null,
              affinity_contribution: vis.show_affinity_contribution ? 0 : null,
            };
          })
        );

        teamSummary = {
          id: team.id,
          name: team.name,
          members: memberSummaries,
        };
      }
    }

    return c.json({
      last_sleep_record: lastSleepRecord,
      avatar: { condition, affinity_score: affinity },
      team_summary: teamSummary,
    });
  });


