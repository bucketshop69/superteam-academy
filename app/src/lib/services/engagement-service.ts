import type { StreakData } from "@/lib/types/engagement";

const STORAGE_KEY = "academy.engagement.v1";

const DEFAULT_STREAK: StreakData = {
  currentStreak: 0,
  longestStreak: 0,
  totalActiveDays: 0,
  lastActivityDate: null,
};

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function toDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getPreviousDateKey(currentKey: string) {
  const [year, month, day] = currentKey.split("-").map(Number);
  const date = new Date(year, (month ?? 1) - 1, day ?? 1);
  date.setDate(date.getDate() - 1);
  return toDateKey(date);
}

function readStreakData(): StreakData {
  if (!canUseStorage()) {
    return DEFAULT_STREAK;
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return DEFAULT_STREAK;
  }

  try {
    const parsed = JSON.parse(raw) as StreakData;
    return {
      currentStreak: parsed.currentStreak ?? 0,
      longestStreak: parsed.longestStreak ?? 0,
      totalActiveDays: parsed.totalActiveDays ?? 0,
      lastActivityDate: parsed.lastActivityDate ?? null,
    };
  } catch {
    return DEFAULT_STREAK;
  }
}

function writeStreakData(data: StreakData) {
  if (!canUseStorage()) {
    return;
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export const engagementService = {
  async getStreakData(): Promise<StreakData> {
    return readStreakData();
  },

  async recordDailyActivity(date = new Date()): Promise<StreakData> {
    const data = readStreakData();
    const todayKey = toDateKey(date);

    if (data.lastActivityDate === todayKey) {
      return data;
    }

    const previousKey = getPreviousDateKey(todayKey);
    const nextStreak =
      data.lastActivityDate === previousKey ? data.currentStreak + 1 : 1;

    const updated: StreakData = {
      currentStreak: nextStreak,
      longestStreak: Math.max(data.longestStreak, nextStreak),
      totalActiveDays: data.totalActiveDays + 1,
      lastActivityDate: todayKey,
    };

    writeStreakData(updated);
    return updated;
  },
};
