declare module 'react-native-game-center' {
  export type InitOptions = {
    leaderboardIdentifier: string;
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

  const GameCenter: {
    init(options: InitOptions): Promise<unknown>;
    getPlayer(): Promise<unknown>;
    getPlayerImage(): Promise<{ image: string } | undefined>;
    getPlayerFriends(): Promise<unknown[] | undefined>;
    openLeaderboardModal(): Promise<unknown>;
    submitLeaderboardScore(options: SubmitLeaderboardOptions): Promise<unknown>;
    openAchievementModal(): Promise<unknown>;
    getAchievements(): Promise<unknown[]>;
    resetAchievements(params?: { hideAlert?: boolean }): Promise<unknown>;
    submitAchievementScore(options: SubmitAchievementOptions): Promise<unknown>;
  };

  export default GameCenter;
}


