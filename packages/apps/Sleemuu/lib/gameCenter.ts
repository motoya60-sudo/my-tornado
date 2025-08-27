// Game Center is disabled. This module provides safe no-op stubs that compile but do nothing.

export type GameCenterInitOptions = {
  leaderboardIdentifier?: string;
  achievementIdentifier?: string;
};

export type SubmitAchievementOptions = {
  percentComplete: number | string;
  achievementIdentifier?: string;
  hideCompletionBanner?: boolean;
};

export type SubmitLeaderboardOptions = {
  score: number;
  leaderboarIdentifier?: string;
};

export function isGameCenterAvailable(): boolean {
  return false;
}

export async function initGameCenter(_options: GameCenterInitOptions): Promise<void> {
  return;
}

export async function getPlayer(): Promise<unknown> {
  return {};
}

export async function getAchievements(): Promise<unknown[]> {
  return [];
}

export async function openAchievementModal(): Promise<void> {
  return;
}

export async function submitAchievementScore(_options: SubmitAchievementOptions): Promise<void> {
  return;
}

export async function openLeaderboardModal(): Promise<void> {
  return;
}

export async function submitLeaderboardScore(_options: SubmitLeaderboardOptions): Promise<void> {
  return;
}

export async function resetAchievements(_params?: { hideAlert?: boolean }): Promise<void> {
  return;
}
