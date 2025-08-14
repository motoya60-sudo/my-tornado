export type AppAuth = {
  sub?: string;
  claims?: Record<string, unknown>;
};

export type AppEnv = {
  Bindings: CloudflareBindings;
  Variables: {
    reqId: string;
    auth?: AppAuth;
  };
};


