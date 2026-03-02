import type { UserSettings } from "@/lib/types/user-settings";

const STORAGE_KEY = "academy.user-settings.v1";

const DEFAULT_SETTINGS: UserSettings = {
  displayName: "Solana Builder",
  username: "builder",
  bio: "Learning Solana and shipping production-ready dApps.",
  language: "en",
  theme: "system",
  visibility: "public",
  notifications: {
    dailyReminder: true,
    achievements: true,
    productUpdates: false,
  },
  socials: {
    x: "",
    github: "",
    website: "",
  },
};

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readSettings() {
  if (!canUseStorage()) {
    return DEFAULT_SETTINGS;
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return DEFAULT_SETTINGS;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<UserSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      notifications: {
        ...DEFAULT_SETTINGS.notifications,
        ...(parsed.notifications ?? {}),
      },
      socials: {
        ...DEFAULT_SETTINGS.socials,
        ...(parsed.socials ?? {}),
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function writeSettings(next: UserSettings) {
  if (!canUseStorage()) {
    return;
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

export const userSettingsService = {
  async getSettings(): Promise<UserSettings> {
    return readSettings();
  },

  async updateSettings(patch: Partial<UserSettings>): Promise<UserSettings> {
    const current = readSettings();
    const next: UserSettings = {
      ...current,
      ...patch,
      notifications: {
        ...current.notifications,
        ...(patch.notifications ?? {}),
      },
      socials: {
        ...current.socials,
        ...(patch.socials ?? {}),
      },
    };

    writeSettings(next);
    return next;
  },
};
