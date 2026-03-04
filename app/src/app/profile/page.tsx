"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useAuth } from "@/components/providers/auth-provider";
import { useI18n } from "@/i18n/i18n-provider";
import { backendValidationService } from "@/lib/services/backend-validation-service";
import { courseService } from "@/lib/services/course-service";
import { engagementService } from "@/lib/services/engagement-service";
import { learningProgressService } from "@/lib/services/learning-progress-service";
import { onchainService } from "@/lib/services/onchain-service";
import { userSettingsService } from "@/lib/services/user-settings-service";
import type { StreakData } from "@/lib/types/engagement";
import type { Course, CourseProgress } from "@/lib/types/course";
import type {
  OnchainAchievementType,
  WalletAchievement,
  WalletCredential,
} from "@/lib/types/onchain";
import type { UserSettings } from "@/lib/types/user-settings";

type ProfileModel = {
  courses: Course[];
  progressMap: Record<string, CourseProgress>;
  settings: UserSettings;
  streak: StreakData;
};

function totalLessons(course: Course) {
  return course.modules.reduce((sum, module) => sum + module.lessons.length, 0);
}

export default function ProfilePage() {
  const { messages } = useI18n();
  const { connected, publicKey } = useWallet();
  const auth = useAuth();
  const labels = messages.phase2.profile;
  const [model, setModel] = useState<ProfileModel | null>(null);
  const [loading, setLoading] = useState(true);
  const [onchainCredentials, setOnchainCredentials] = useState<WalletCredential[]>([]);
  const [onchainAchievements, setOnchainAchievements] = useState<WalletAchievement[]>([]);
  const [availableAchievementTypes, setAvailableAchievementTypes] = useState<OnchainAchievementType[]>([]);
  const [onchainXp, setOnchainXp] = useState<number | null>(null);
  const [onchainLoading, setOnchainLoading] = useState(false);
  const [achievementFeedback, setAchievementFeedback] = useState<string | null>(null);
  const [claimingAchievementId, setClaimingAchievementId] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      const [courses, progressMap, settings, streak] = await Promise.all([
        courseService.getCourses(),
        learningProgressService.getAllProgress(),
        userSettingsService.getSettings(),
        engagementService.getStreakData(),
      ]);

      if (!isMounted) {
        return;
      }

      setModel({ courses, progressMap, settings, streak });
      setLoading(false);
    }

    void loadProfile();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadOnchainProfile() {
      if (!connected || !publicKey) {
        if (isMounted) {
          setOnchainCredentials([]);
          setOnchainAchievements([]);
          setAvailableAchievementTypes([]);
          setOnchainXp(null);
          setOnchainLoading(false);
        }
        return;
      }

      setOnchainLoading(true);
      try {
        const [credentials, xpBalance, achievements, achievementTypes] = await Promise.all([
          onchainService.getWalletCredentials(publicKey),
          onchainService.getXpBalance(publicKey),
          onchainService.getWalletAchievements(publicKey),
          onchainService.getAchievementTypes(),
        ]);

        if (!isMounted) {
          return;
        }

        setOnchainCredentials(credentials);
        setOnchainAchievements(achievements);
        setAvailableAchievementTypes(achievementTypes);
        setOnchainXp(xpBalance.xp);
      } catch {
        if (!isMounted) {
          return;
        }

        setOnchainCredentials([]);
        setOnchainAchievements([]);
        setAvailableAchievementTypes([]);
        setOnchainXp(null);
      } finally {
        if (isMounted) {
          setOnchainLoading(false);
        }
      }
    }

    void loadOnchainProfile();
    return () => {
      isMounted = false;
    };
  }, [connected, publicKey]);

  const completedCourses = useMemo(() => {
    if (!model) {
      return [];
    }

    return model.courses.filter((course) => {
      const progress = model.progressMap[course.id];
      if (!progress) {
        return false;
      }

      return progress.completedLessonIds.length >= totalLessons(course);
    });
  }, [model]);

  const localCredentialTracks = useMemo(() => {
    const tracks = new Set(completedCourses.map((course) => course.track));
    return Array.from(tracks);
  }, [completedCourses]);

  const localTotalXp = useMemo(() => {
    if (!model) {
      return 0;
    }
    return learningProgressService.calculateTotalXp(model.courses, model.progressMap);
  }, [model]);
  const totalXp = onchainXp ?? localTotalXp;

  const level = learningProgressService.calculateLevel(totalXp);
  const claimedAchievementIds = useMemo(
    () => new Set(onchainAchievements.map((achievement) => achievement.achievementId)),
    [onchainAchievements]
  );
  const claimableAchievementTypes = useMemo(
    () =>
      availableAchievementTypes.filter(
        (achievementType) =>
          achievementType.isActive && !claimedAchievementIds.has(achievementType.achievementId)
      ),
    [availableAchievementTypes, claimedAchievementIds]
  );

  async function handleClaimAchievement(achievementId: string) {
    setClaimingAchievementId(achievementId);
    setAchievementFeedback(null);
    try {
      const result = await backendValidationService.claimAchievement({
        wallet: publicKey?.toBase58() ?? auth.walletAddress ?? null,
        achievementId,
      });

      if (!result.approved) {
        setAchievementFeedback(result.reason ?? "Achievement claim was not approved.");
        return;
      }

      setAchievementFeedback(
        result.mode === "remote"
          ? `Achievement "${achievementId}" validated by backend signer service.`
          : `Achievement "${achievementId}" validated in local fallback mode.`
      );
    } catch (claimError) {
      const message = claimError instanceof Error ? claimError.message : "Claim failed";
      setAchievementFeedback(message);
    } finally {
      setClaimingAchievementId(null);
    }
  }

  if (loading || !model) {
    return (
      <section className="space-y-4">
        <div className="h-10 w-1/3 animate-pulse rounded bg-muted" />
        <div className="h-40 animate-pulse rounded-xl bg-card" />
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground uppercase">{labels.title}</p>
            <h1 className="text-3xl font-semibold tracking-tight">
              {model.settings.displayName}
            </h1>
            <p className="max-w-3xl text-sm text-muted-foreground">
              {model.settings.bio || labels.subtitle}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-background/60 px-3 py-2 text-xs text-muted-foreground">
            @{model.settings.username}
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-4">
          <div className="rounded-lg border border-border bg-background/60 p-3">
            <p className="text-xs text-muted-foreground">{messages.phase2.dashboard.totalXp}</p>
            <p className="mt-1 text-sm font-semibold">{totalXp}</p>
          </div>
          <div className="rounded-lg border border-border bg-background/60 p-3">
            <p className="text-xs text-muted-foreground">{messages.phase2.dashboard.currentLevel}</p>
            <p className="mt-1 text-sm font-semibold">{level}</p>
          </div>
          <div className="rounded-lg border border-border bg-background/60 p-3">
            <p className="text-xs text-muted-foreground">{messages.phase2.dashboard.currentStreak}</p>
            <p className="mt-1 text-sm font-semibold">
              {model.streak.currentStreak} {messages.sidebar.streakUnit}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-background/60 p-3">
            <p className="text-xs text-muted-foreground">{labels.visibility}</p>
            <p className="mt-1 text-sm font-semibold">{model.settings.visibility}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-xl font-semibold">{labels.credentials}</h2>
          {connected ? (
            onchainLoading ? (
              <p className="mt-3 text-sm text-muted-foreground">Loading on-chain credentials...</p>
            ) : onchainCredentials.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                No on-chain credentials found for this wallet yet.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {onchainCredentials.map((credential) => (
                  <li
                    className="rounded-md border border-border bg-background/60 px-3 py-2 text-sm"
                    key={credential.assetAddress}
                  >
                    <p className="font-medium">Asset {credential.assetAddress.slice(0, 8)}...</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Courses: {credential.courseIds.join(", ")}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Link
                        className="rounded border border-border bg-secondary px-2 py-1 text-[11px] font-semibold text-secondary-foreground hover:bg-muted"
                        href={`/certificates/${credential.assetAddress}`}
                      >
                        Open Certificate
                      </Link>
                      <a
                        className="rounded border border-border bg-secondary px-2 py-1 text-[11px] font-semibold text-secondary-foreground hover:bg-muted"
                        href={credential.explorerUrl}
                        rel="noreferrer"
                        target="_blank"
                      >
                        Verify on Explorer
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            )
          ) : (
            <>
              {localCredentialTracks.length === 0 ? (
                <p className="mt-3 text-sm text-muted-foreground">{labels.noCompletions}</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {localCredentialTracks.map((track) => (
                    <li
                      className="rounded-md border border-border bg-background/60 px-3 py-2 text-sm"
                      key={track}
                    >
                      {track} Credential NFT
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </article>

        <article className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-xl font-semibold">{labels.achievements}</h2>
          {!connected ? (
            <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <li className="rounded-md border border-border bg-background/60 px-3 py-2">
                First Enrollment
              </li>
              <li className="rounded-md border border-border bg-background/60 px-3 py-2">
                100 XP Club
              </li>
              <li className="rounded-md border border-border bg-background/60 px-3 py-2">
                7 Day Streak
              </li>
              <li className="rounded-md border border-border bg-background/60 px-3 py-2">
                Challenge Solver
              </li>
            </ul>
          ) : onchainLoading ? (
            <p className="mt-3 text-sm text-muted-foreground">Loading on-chain achievements...</p>
          ) : (
            <div className="mt-3 space-y-3">
              {onchainAchievements.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No on-chain achievements awarded to this wallet yet.
                </p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {onchainAchievements.map((achievement) => (
                    <li
                      className="rounded-md border border-border bg-background/60 px-3 py-2"
                      key={achievement.assetAddress}
                    >
                      <p className="font-medium">{achievement.name}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        ID: {achievement.achievementId} · XP reward: {achievement.xpReward}
                      </p>
                      <a
                        className="mt-1 inline-flex text-xs text-primary hover:underline"
                        href={achievement.explorerUrl}
                        rel="noreferrer"
                        target="_blank"
                      >
                        View NFT on Explorer
                      </a>
                    </li>
                  ))}
                </ul>
              )}

              {claimableAchievementTypes.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground">
                    Available achievement types (backend-validated claim stub):
                  </p>
                  {claimableAchievementTypes.slice(0, 3).map((achievementType) => (
                    <div
                      className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-background/60 px-3 py-2"
                      key={achievementType.achievementId}
                    >
                      <p className="text-sm font-medium">{achievementType.name}</p>
                      <button
                        className="rounded border border-border bg-secondary px-2 py-1 text-xs font-semibold text-secondary-foreground hover:bg-muted"
                        disabled={claimingAchievementId === achievementType.achievementId}
                        onClick={() => {
                          void handleClaimAchievement(achievementType.achievementId);
                        }}
                        type="button"
                      >
                        {claimingAchievementId === achievementType.achievementId
                          ? "Claiming..."
                          : "Claim (Stub)"}
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}

              {achievementFeedback ? (
                <p className="text-xs text-muted-foreground">{achievementFeedback}</p>
              ) : null}
            </div>
          )}
        </article>
      </div>

      <section className="space-y-3">
        <h2 className="text-2xl font-semibold tracking-tight">{labels.completedCourses}</h2>
        {completedCourses.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border bg-card p-6 text-sm text-muted-foreground">
            {labels.noCompletions}
          </p>
        ) : (
          <div className="space-y-2">
            {completedCourses.map((course) => (
              <div
                className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3"
                key={course.id}
              >
                <div>
                  <p className="font-medium">{course.title}</p>
                  <p className="text-xs text-muted-foreground">{course.track}</p>
                </div>
                <Link
                  className="rounded-md border border-border bg-secondary px-3 py-2 text-xs font-semibold text-secondary-foreground hover:bg-muted"
                  href={`/courses/${course.slug}`}
                >
                  {messages.phase2.dashboard.viewCourse}
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}
