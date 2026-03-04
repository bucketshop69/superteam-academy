import "dotenv/config";
import Fastify, { type FastifyRequest } from "fastify";
import cors from "@fastify/cors";
import { PrivyClient } from "@privy-io/node";
import { z } from "zod";

const app = Fastify({ logger: true });
await app.register(cors, { origin: true });

const completeLessonSchema = z.object({
  wallet: z.string().nullable(),
  courseId: z.string().min(1),
  lessonId: z.string().min(1),
  challengeResult: z.enum(["idle", "pass", "fail"]),
});

const finalizeCourseSchema = z.object({
  wallet: z.string().nullable(),
  courseId: z.string().min(1),
  completionPercent: z.number().min(0).max(100),
});

const claimAchievementSchema = z.object({
  wallet: z.string().nullable(),
  achievementId: z.string().min(1),
});

type ValidationResponse = {
  approved: boolean;
  mode: "remote";
  reason?: string;
  txIntent?: string;
  timestamp: string;
};

type AuthContext = {
  userId: string;
  appId: string;
} | null;

const authMode = process.env.AUTH_MODE?.trim().toLowerCase() === "privy" ? "privy" : "mock";
const privyAppId = process.env.PRIVY_APP_ID?.trim();
const privyAppSecret = process.env.PRIVY_APP_SECRET?.trim();
const privyJwtVerificationKey = process.env.PRIVY_JWT_VERIFICATION_KEY?.trim();

const privyClient =
  authMode === "privy" && privyAppId && privyAppSecret
    ? new PrivyClient({
        appId: privyAppId,
        appSecret: privyAppSecret,
        ...(privyJwtVerificationKey
          ? { jwtVerificationKey: privyJwtVerificationKey }
          : {}),
      })
    : null;

function validationResponse(data: Omit<ValidationResponse, "mode" | "timestamp">): ValidationResponse {
  return {
    ...data,
    mode: "remote",
    timestamp: new Date().toISOString(),
  };
}

async function authenticateRequest(request: FastifyRequest) {
  if (authMode !== "privy") {
    return {
      ok: true,
      auth: null as AuthContext,
    };
  }

  if (!privyClient) {
    return {
      ok: false,
      reason: "Backend auth mode is privy but Privy credentials are missing.",
      auth: null as AuthContext,
    };
  }

  const rawAuthorization = request.headers.authorization;
  const header = typeof rawAuthorization === "string" ? rawAuthorization : "";

  if (!header.startsWith("Bearer ")) {
    return {
      ok: false,
      reason: "Missing Bearer token.",
      auth: null as AuthContext,
    };
  }

  const token = header.slice("Bearer ".length).trim();
  if (!token) {
    return {
      ok: false,
      reason: "Missing Bearer token.",
      auth: null as AuthContext,
    };
  }

  try {
    const claims = await privyClient.utils().auth().verifyAccessToken(token);
    return {
      ok: true,
      auth: {
        userId: claims.user_id,
        appId: claims.app_id,
      } as AuthContext,
    };
  } catch {
    return {
      ok: false,
      reason: "Invalid or expired auth token.",
      auth: null as AuthContext,
    };
  }
}

app.get("/health", async () => ({ status: "ok" }));

app.get("/api/validation/status", async () => {
  return {
    status: "ok",
    authMode,
    authVerifier:
      authMode === "privy"
        ? privyJwtVerificationKey
          ? "static-jwt-key"
          : "privy-jwks"
        : "none",
    signerMode: "stub",
    backendSigner: process.env.BACKEND_SIGNER_PUBKEY ?? null,
    programId: process.env.NEXT_PUBLIC_PROGRAM_ID ?? null,
    timestamp: new Date().toISOString(),
  };
});

app.post("/api/validation/complete-lesson", async (request, reply) => {
  const authResult = await authenticateRequest(request);
  if (!authResult.ok) {
    return reply.code(401).send(
      validationResponse({
        approved: false,
        reason: authResult.reason ?? "Unauthorized",
      })
    );
  }

  const parsed = completeLessonSchema.safeParse(request.body);
  if (!parsed.success) {
    return reply.code(400).send(
      validationResponse({
        approved: false,
        reason: "Invalid complete-lesson payload",
      })
    );
  }

  const { wallet, courseId, lessonId, challengeResult } = parsed.data;
  if (!wallet) {
    return reply.send(
      validationResponse({
        approved: false,
        reason: "Wallet is required for backend-signed completion.",
      })
    );
  }
  if (challengeResult === "fail") {
    return reply.send(
      validationResponse({
        approved: false,
        reason: "Challenge result failed validation.",
      })
    );
  }

  return reply.send(
    validationResponse({
      approved: true,
      txIntent: `complete_lesson:${courseId}:${lessonId}`,
    })
  );
});

app.post("/api/validation/finalize-course", async (request, reply) => {
  const authResult = await authenticateRequest(request);
  if (!authResult.ok) {
    return reply.code(401).send(
      validationResponse({
        approved: false,
        reason: authResult.reason ?? "Unauthorized",
      })
    );
  }

  const parsed = finalizeCourseSchema.safeParse(request.body);
  if (!parsed.success) {
    return reply.code(400).send(
      validationResponse({
        approved: false,
        reason: "Invalid finalize-course payload",
      })
    );
  }

  const { wallet, courseId, completionPercent } = parsed.data;
  if (!wallet) {
    return reply.send(
      validationResponse({
        approved: false,
        reason: "Wallet is required for backend-signed finalization.",
      })
    );
  }
  if (completionPercent < 100) {
    return reply.send(
      validationResponse({
        approved: false,
        reason: "Course must be 100% complete before finalization.",
      })
    );
  }

  return reply.send(
    validationResponse({
      approved: true,
      txIntent: `finalize_course:${courseId}`,
    })
  );
});

app.post("/api/validation/claim-achievement", async (request, reply) => {
  const authResult = await authenticateRequest(request);
  if (!authResult.ok) {
    return reply.code(401).send(
      validationResponse({
        approved: false,
        reason: authResult.reason ?? "Unauthorized",
      })
    );
  }

  const parsed = claimAchievementSchema.safeParse(request.body);
  if (!parsed.success) {
    return reply.code(400).send(
      validationResponse({
        approved: false,
        reason: "Invalid claim-achievement payload",
      })
    );
  }

  const { wallet, achievementId } = parsed.data;
  if (!wallet) {
    return reply.send(
      validationResponse({
        approved: false,
        reason: "Wallet is required for achievement claims.",
      })
    );
  }

  return reply.send(
    validationResponse({
      approved: true,
      txIntent: `award_achievement:${achievementId}`,
    })
  );
});

const port = Number(process.env.BACKEND_PORT ?? process.env.PORT ?? 4000);
await app.listen({ port, host: "0.0.0.0" });
