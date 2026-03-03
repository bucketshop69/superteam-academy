type ValidationMode = "remote" | "local";

type ValidationResult = {
  approved: boolean;
  mode: ValidationMode;
  reason?: string;
  txIntent?: string;
};

type CompleteLessonPayload = {
  wallet: string | null;
  courseId: string;
  lessonId: string;
  challengeResult: "idle" | "pass" | "fail";
};

type FinalizeCoursePayload = {
  wallet: string | null;
  courseId: string;
  completionPercent: number;
};

type ClaimAchievementPayload = {
  wallet: string | null;
  achievementId: string;
};

type ValidationApiResponse = ValidationResult & {
  timestamp: string;
};

function getBackendUrl() {
  return process.env.NEXT_PUBLIC_BACKEND_URL?.trim() || "http://localhost:4000";
}

async function postValidation<TPayload>(
  path: string,
  payload: TPayload
): Promise<ValidationApiResponse> {
  const response = await fetch(`${getBackendUrl()}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Backend validation failed (${response.status})`);
  }

  return (await response.json()) as ValidationApiResponse;
}

export const backendValidationService = {
  async completeLesson(payload: CompleteLessonPayload): Promise<ValidationResult> {
    try {
      const result = await postValidation("/api/validation/complete-lesson", payload);
      return {
        approved: result.approved,
        mode: "remote",
        reason: result.reason,
        txIntent: result.txIntent,
      };
    } catch {
      // Local fallback keeps frontend usable while backend signer flow is still being wired.
      if (payload.challengeResult === "fail") {
        return {
          approved: false,
          mode: "local",
          reason: "Challenge tests failed in local fallback mode.",
        };
      }
      return {
        approved: true,
        mode: "local",
        txIntent: "local-complete-lesson",
      };
    }
  },

  async finalizeCourse(payload: FinalizeCoursePayload): Promise<ValidationResult> {
    try {
      const result = await postValidation("/api/validation/finalize-course", payload);
      return {
        approved: result.approved,
        mode: "remote",
        reason: result.reason,
        txIntent: result.txIntent,
      };
    } catch {
      return {
        approved: payload.completionPercent >= 100,
        mode: "local",
        reason:
          payload.completionPercent >= 100
            ? undefined
            : "Completion must reach 100% before finalization.",
        txIntent: "local-finalize-course",
      };
    }
  },

  async claimAchievement(payload: ClaimAchievementPayload): Promise<ValidationResult> {
    try {
      const result = await postValidation("/api/validation/claim-achievement", payload);
      return {
        approved: result.approved,
        mode: "remote",
        reason: result.reason,
        txIntent: result.txIntent,
      };
    } catch {
      return {
        approved: Boolean(payload.wallet),
        mode: "local",
        reason: payload.wallet ? undefined : "Connect wallet to claim achievements.",
        txIntent: "local-claim-achievement",
      };
    }
  },
};
