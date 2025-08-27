import { z } from 'zod';

// 共通: 認証
export const registerSchema = z.object({
  username: z.string().min(3),
  email: z.string().email(),
  password: z.string().min(8),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const appleSignInSchema = z.object({
  identityToken: z.string(),
  fullName: z
    .object({
      givenName: z.string().optional(),
      familyName: z.string().optional(),
    })
    .optional(),
});

// 睡眠
export const sleepRecordSchema = z.object({
  sleepAt: z.string().datetime(),
  wakeupAt: z.string().datetime(),
  quality: z.number().min(1).max(5).optional(),
  source: z.enum(['manual', 'healthkit', 'googlefit']),
});

// Sleep-records v2 (start/end intents)
export const sleepSessionStartSchema = z.object({
  start_intent_at: z.string().datetime(),
});
export const sleepSessionFinishSchema = z.object({
  phone_locked_at: z.string().datetime().nullable().optional(),
  phone_unlocked_at: z.string().datetime().nullable().optional(),
  end_intent_at: z.string().datetime().nullable().optional(),
  healthkit_data: z
    .object({
      in_bed_start: z.string().datetime().nullable().optional(),
      in_bed_end: z.string().datetime().nullable().optional(),
      deep_sleep_minutes: z.number().int().nullable().optional(),
      rem_sleep_minutes: z.number().int().nullable().optional(),
    })
    .optional(),
});

// TODO
export const todoSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
});

// Cloudflare Bindings 型
export interface CloudflareBindings {
  APP_JWT_SECRET: string;
  APPLE_ISS: string;
  APPLE_AUD: string;
}

// Avatars: Affection only
export const affectionUpdateSchema = z
  .object({
    // 差分更新: 例) +5 / -3
    delta: z.number().int().optional(),
    // 絶対値設定: 0-100
    set: z.number().int().min(0).max(100).optional(),
  })
  .refine((v) => v.delta !== undefined || v.set !== undefined, {
    message: 'delta または set のいずれかを指定してください',
    path: ['delta'],
  });
