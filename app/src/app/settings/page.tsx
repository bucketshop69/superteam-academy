"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/i18n/i18n-provider";
import type { Locale } from "@/i18n/messages";
import { userSettingsService } from "@/lib/services/user-settings-service";
import type { UserSettings } from "@/lib/types/user-settings";

const LOCALES: Locale[] = ["en", "pt-BR", "es"];

export default function SettingsPage() {
  const { locale, setLocale, messages } = useI18n();
  const labels = messages.phase2.settings;
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    void userSettingsService.getSettings().then(setSettings);
  }, []);

  if (!settings) {
    return (
      <section className="space-y-4">
        <div className="h-10 w-1/3 animate-pulse rounded bg-muted" />
        <div className="h-48 animate-pulse rounded-xl bg-card" />
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">{labels.title}</h1>
        <p className="text-sm text-muted-foreground">{labels.subtitle}</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-lg font-semibold">{labels.profileSection}</h2>
          <div className="mt-4 space-y-3">
            <input
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              onChange={(event) =>
                setSettings((prev) =>
                  prev ? { ...prev, displayName: event.target.value } : prev
                )
              }
              placeholder="Display name"
              value={settings.displayName}
            />
            <input
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              onChange={(event) =>
                setSettings((prev) =>
                  prev ? { ...prev, username: event.target.value } : prev
                )
              }
              placeholder="Username"
              value={settings.username}
            />
            <textarea
              className="h-24 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              onChange={(event) =>
                setSettings((prev) => (prev ? { ...prev, bio: event.target.value } : prev))
              }
              placeholder="Bio"
              value={settings.bio}
            />
          </div>
        </article>

        <article className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-lg font-semibold">{labels.preferencesSection}</h2>
          <div className="mt-4 space-y-3">
            <select
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              onChange={(event) => {
                const nextLocale = event.target.value as Locale;
                setLocale(nextLocale);
                setSettings((prev) =>
                  prev ? { ...prev, language: nextLocale } : prev
                );
              }}
              value={settings.language ?? locale}
            >
              {LOCALES.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>

            <select
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              onChange={(event) =>
                setSettings((prev) =>
                  prev
                    ? {
                        ...prev,
                        theme: event.target.value as UserSettings["theme"],
                      }
                    : prev
                )
              }
              value={settings.theme}
            >
              <option value="system">System theme</option>
              <option value="dark">Dark theme</option>
              <option value="light">Light theme</option>
            </select>
          </div>
        </article>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-lg font-semibold">{labels.notificationsSection}</h2>
          <div className="mt-4 space-y-3 text-sm">
            <label className="flex items-center gap-2">
              <input
                checked={settings.notifications.dailyReminder}
                onChange={(event) =>
                  setSettings((prev) =>
                    prev
                      ? {
                          ...prev,
                          notifications: {
                            ...prev.notifications,
                            dailyReminder: event.target.checked,
                          },
                        }
                      : prev
                  )
                }
                type="checkbox"
              />
              Daily reminder
            </label>
            <label className="flex items-center gap-2">
              <input
                checked={settings.notifications.achievements}
                onChange={(event) =>
                  setSettings((prev) =>
                    prev
                      ? {
                          ...prev,
                          notifications: {
                            ...prev.notifications,
                            achievements: event.target.checked,
                          },
                        }
                      : prev
                  )
                }
                type="checkbox"
              />
              Achievement alerts
            </label>
            <label className="flex items-center gap-2">
              <input
                checked={settings.notifications.productUpdates}
                onChange={(event) =>
                  setSettings((prev) =>
                    prev
                      ? {
                          ...prev,
                          notifications: {
                            ...prev.notifications,
                            productUpdates: event.target.checked,
                          },
                        }
                      : prev
                  )
                }
                type="checkbox"
              />
              Product updates
            </label>
          </div>
        </article>

        <article className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-lg font-semibold">{labels.visibilitySection}</h2>
          <div className="mt-4 space-y-3">
            <select
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              onChange={(event) =>
                setSettings((prev) =>
                  prev
                    ? {
                        ...prev,
                        visibility: event.target.value as UserSettings["visibility"],
                      }
                    : prev
                )
              }
              value={settings.visibility}
            >
              <option value="public">Public profile</option>
              <option value="private">Private profile</option>
            </select>
          </div>
        </article>
      </div>

      <div className="flex items-center gap-3">
        <button
          className="rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90"
          onClick={async () => {
            const next = await userSettingsService.updateSettings(settings);
            setSettings(next);
            setSaved(true);
            window.setTimeout(() => setSaved(false), 1800);
          }}
          type="button"
        >
          {labels.save}
        </button>
        {saved ? <p className="text-xs text-primary">{labels.saved}</p> : null}
      </div>
    </section>
  );
}
