export { };

declare global {
  interface CloudflareBindings {
    APP_JWT_SECRET: string;
    APPLE_ISS: string; // https://appleid.apple.com
    APPLE_AUD: string; // your Service ID or Bundle ID
    LOG_LEVEL?: 'debug' | 'info' | 'warn' | 'error';
    DB: D1Database;
  }
}


