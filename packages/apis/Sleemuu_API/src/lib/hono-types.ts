export type AppAuth = {
  sub?: string;
  claims?: Record<string, unknown>;
};

export type AppUser = {
  id: string;
  apple_user_id: string;
  name: string | null;
  role: 'member' | 'admin';
  team_id: string | null;
  bedtime: string | null;
  wakeup_time: string | null;
};

export type AppEnv = {
  Bindings: CloudflareBindings;
  Variables: {
    reqId: string;
    auth?: AppAuth;
    user?: AppUser;
  };
};


