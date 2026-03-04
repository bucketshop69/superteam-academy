import { getAuthMode } from "@/lib/auth/auth-mode";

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

type AccessTokenResolver = () => Promise<string | null>;

class BackendValidationHttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "BackendValidationHttpError";
    this.status = status;
  }
}

const AUTH_MODE = getAuthMode();
let accessTokenResolver: AccessTokenResolver | null = null;

function getBackendUrl() {
  return process.env.NEXT_PUBLIC_BACKEND_URL?.trim() || "http://localhost:4000";
}

function resolveRemoteError(error: unknown): ValidationResult | null {
  if (!(error instanceof BackendValidationHttpError) || AUTH_MODE !== "privy") {
    return null;
  }

  if (error.status >= 400 && error.status < 500) {
    return {
      approved: false,
      mode: "remote",
      reason: error.message,
    };
  }

  return null;
}

async function buildRequestHeaders() {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (!accessTokenResolver) {
    return headers;
  }

  try {
    const token = await accessTokenResolver();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // If token retrieval fails, backend may still allow mock-mode calls.
  }

  return headers;
}

async function postValidation<TPayload>(
  path: string,
  payload: TPayload
): Promise<ValidationApiResponse> {
  const response = await fetch(`${getBackendUrl()}${path}`, {
    method: "POST",
    headers: await buildRequestHeaders(),
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let reason = `Backend validation failed (${response.status})`;

    try {
      const parsed = (await response.json()) as Partial<ValidationApiResponse>;
      if (parsed.reason) {
        reason = parsed.reason;
      }
    } catch {
      // Ignore non-JSON error responses.
    }

    throw new BackendValidationHttpError(response.status, reason);
  }

  return (await response.json()) as ValidationApiResponse;
}

export const backendValidationService = {
  setAccessTokenResolver(resolver: AccessTokenResolver | null) {
    accessTokenResolver = resolver;
  },

  async completeLesson(payload: CompleteLessonPayload): Promise<ValidationResult> {
    try {
      const result = await postValidation("/api/validation/complete-lesson", payload);
      return {
        approved: result.approved,
        mode: "remote",
        reason: result.reason,
        txIntent: result.txIntent,
      };
    } catch (validationError) {
      const remoteError = resolveRemoteError(validationError);
      if (remoteError) {
        return remoteError;
      }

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
    } catch (validationError) {
      const remoteError = resolveRemoteError(validationError);
      if (remoteError) {
        return remoteError;
      }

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
    } catch (validationError) {
      const remoteError = resolveRemoteError(validationError);
      if (remoteError) {
        return remoteError;
      }

      return {
        approved: Boolean(payload.wallet),
        mode: "local",
        reason: payload.wallet ? undefined : "Connect wallet to claim achievements.",
        txIntent: "local-claim-achievement",
      };
    }
  },
};
