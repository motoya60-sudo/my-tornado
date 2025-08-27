import { Hono } from 'hono';
import type { AppEnv } from '../lib/hono-types';
import { authMiddleware } from '../middleware/auth';

function generateInvitationCode(): string {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const digits = '0123456789';
  const pick = (src: string, n: number) => Array.from({ length: n }, () => src[Math.floor(Math.random() * src.length)]).join('');
  return `${pick(letters, 3)}-${pick(digits, 3)}`;
}

export const teamsApp = new Hono<AppEnv>()
  .use('/*', authMiddleware)
  .get('/', async (c) => {
    const user = c.get('user');
    if (!user) return c.json({ code: 'UNAUTHORIZED', message: 'Unauthorized' }, 401);

    // Get teams where user is a member or admin
    // ユーザーが所属しているチームを取得
    const memberTeams = await c.env.DB
      .prepare(`
        SELECT t.id, t.name, t.description, t.invitation_code, t.member_visibility_settings, t.created_at, 'member' as role
        FROM teams t
        INNER JOIN users u ON u.team_id = t.id
        WHERE u.id = ?
      `)
      .bind(user.id)
      .all<{ results: Array<{ id: string; name: string; description: string | null; invitation_code: string; member_visibility_settings: string; created_at: string; role: string }> }>();

    // ユーザーが管理者として管理しているチームを取得（role = 'admin'の場合）
    let adminTeams: { results: Array<any> } = { results: [] };
    if (user.role === 'admin') {
      adminTeams = await c.env.DB
        .prepare(`
          SELECT t.id, t.name, t.description, t.invitation_code, t.member_visibility_settings, t.created_at, 'admin' as role
          FROM teams t
          WHERE t.id IN (
            SELECT DISTINCT team_id FROM users WHERE role = 'admin' AND id = ?
          )
        `)
        .bind(user.id)
        .all<{ results: Array<{ id: string; name: string; description: string | null; invitation_code: string; member_visibility_settings: string; created_at: string; role: string }> }>();
    }

    // 両方の結果を結合して重複を除去
    const allTeams = [...(memberTeams.results ?? []), ...(adminTeams.results ?? [])];
    const uniqueTeams = allTeams.filter((team, index, self) => 
      index === self.findIndex(t => t.id === team.id)
    );

    // 作成日時でソート
    const sortedTeams = uniqueTeams.sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    const teamsList = sortedTeams.map((team) => ({
      id: team.id,
      name: team.name,
      description: team.description,
      invitation_code: team.invitation_code,
      member_visibility_settings: JSON.parse(team.member_visibility_settings || '{}'),
      created_at: team.created_at,
      role: team.role
    }));

    return c.json(teamsList);
  })
  .post('/', async (c) => {
    const user = c.get('user');
    if (!user) return c.json({ code: 'UNAUTHORIZED', message: 'Unauthorized' }, 401);

    const body = await c.req.json().catch(() => ({} as any));
    const name: string | undefined = body?.name;
    const description: string | undefined = body?.description;
    const vis = body?.member_visibility_settings ?? {
      show_sleep_duration: true,
      show_cycle_deviation: true,
      show_sleep_status: true,
      show_affinity_contribution: false,
    };
    if (!name) return c.json({ code: 'BAD_REQUEST', message: 'name is required' }, 400);

    const id = crypto.randomUUID();
    const invitationCode = generateInvitationCode();

    await c.env.DB
      .prepare('INSERT INTO teams (id, name, description, invitation_code, member_visibility_settings, created_at, updated_at) VALUES (?, ?, ?, ?, ?, datetime("now"), datetime("now"))')
      .bind(id, name, description, invitationCode, JSON.stringify(vis))
      .run();

    await c.env.DB
      .prepare('UPDATE users SET team_id = ?, updated_at = datetime("now") WHERE id = ?')
      .bind(id, user.id)
      .run();

    return c.json({ 
      id, 
      name, 
      description, 
      invitation_code: invitationCode 
    }, 201);
  })
  .get('/:id', async (c) => {
    const user = c.get('user');
    if (!user) return c.json({ code: 'UNAUTHORIZED', message: 'Unauthorized' }, 401);
    const id = c.req.param('id');
    const team = await c.env.DB
      .prepare('SELECT id, name, description, invitation_code, member_visibility_settings FROM teams WHERE id = ?')
      .bind(id)
      .first<{ id: string; name: string; description: string | null; invitation_code: string; member_visibility_settings: string }>();
    if (!team) return c.json({ code: 'NOT_FOUND', message: 'Team not found' }, 404);
    const vis = JSON.parse(team.member_visibility_settings || '{}');
    const members = await c.env.DB
      .prepare('SELECT id as user_id, name FROM users WHERE team_id = ? ORDER BY (name IS NULL), name ASC, id ASC')
      .bind(team.id)
      .all<{ results: Array<{ user_id: string; name: string | null }> }>();

    const detailed = await Promise.all(
      (members.results ?? []).map(async (m: { user_id: string; name: string | null }) => {
        const latest = await c.env.DB
          .prepare('SELECT in_bed_start, in_bed_end, phone_unlocked_at FROM sleep_records WHERE user_id = ? ORDER BY updated_at DESC LIMIT 1')
          .bind(m.user_id)
          .first<{ in_bed_start?: string | null; in_bed_end?: string | null; phone_unlocked_at?: string | null }>();
        const durationMinutes = latest?.in_bed_start && latest?.in_bed_end
          ? Math.max(0, Math.floor((Date.parse(latest.in_bed_end) - Date.parse(latest.in_bed_start)) / 60000))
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

    return c.json({
      id: team.id,
      name: team.name,
      description: team.description,
      invitation_code: team.invitation_code,
      members: detailed,
    });
  })
  .post('/join', async (c) => {
    const user = c.get('user');
    if (!user) return c.json({ code: 'UNAUTHORIZED', message: 'Unauthorized' }, 401);
    const body = await c.req.json().catch(() => ({} as any));
    const invitation: string | undefined = body?.invitation_code;
    if (!invitation) return c.json({ code: 'BAD_REQUEST', message: 'invitation_code is required' }, 400);
    const team = await c.env.DB
      .prepare('SELECT id FROM teams WHERE invitation_code = ?')
      .bind(invitation)
      .first<{ id: string }>();
    if (!team) return c.json({ code: 'NOT_FOUND', message: 'Team not found' }, 404);
    await c.env.DB
      .prepare('UPDATE users SET team_id = ?, updated_at = datetime("now") WHERE id = ?')
      .bind(team.id, user.id)
      .run();
    return c.json({ team_id: team.id, message: 'Successfully joined the team.' });
  });


