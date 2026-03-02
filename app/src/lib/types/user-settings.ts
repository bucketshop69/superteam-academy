import type { Locale } from "@/i18n/messages";

export type ThemePreference = "system" | "dark" | "light";
export type ProfileVisibility = "public" | "private";

export type UserSettings = {
  displayName: string;
  username: string;
  bio: string;
  language: Locale;
  theme: ThemePreference;
  visibility: ProfileVisibility;
  notifications: {
    dailyReminder: boolean;
    achievements: boolean;
    productUpdates: boolean;
  };
  socials: {
    x: string;
    github: string;
    website: string;
  };
};
