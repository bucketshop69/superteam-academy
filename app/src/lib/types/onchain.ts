export type OnchainConfig = {
  programId: string;
  configPda: string;
  authority: string;
  backendSigner: string;
  xpMint: string;
};

export type OnchainCourse = {
  accountAddress: string;
  courseId: string;
  lessonCount: number;
  xpPerLesson: number;
  trackId: number;
  trackLevel: number;
  isActive: boolean;
};

export type XpBalance = {
  wallet: string;
  xpMint: string;
  tokenAccount: string;
  xp: number;
  level: number;
  explorerUrl: string;
};

export type LeaderboardEntry = {
  rank: number;
  wallet: string;
  tokenAccount: string;
  xp: number;
  level: number;
  walletExplorerUrl: string;
};

export type LeaderboardSnapshot = {
  xpMint: string;
  entries: LeaderboardEntry[];
  updatedAt: string;
};

export type WalletCredential = {
  assetAddress: string;
  completedAt: string | null;
  completedLessons: number;
  courseIds: string[];
  explorerUrl: string;
};

export type OnchainAchievementType = {
  achievementId: string;
  name: string;
  metadataUri: string;
  collection: string;
  maxSupply: number;
  currentSupply: number;
  xpReward: number;
  isActive: boolean;
};

export type WalletAchievement = {
  achievementId: string;
  name: string;
  assetAddress: string;
  awardedAt: string;
  xpReward: number;
  collection: string;
  explorerUrl: string;
};

export type EnrollmentResult = {
  signature: string;
  explorerUrl: string;
  enrollmentPda: string;
  coursePda: string;
  courseId: string;
};
