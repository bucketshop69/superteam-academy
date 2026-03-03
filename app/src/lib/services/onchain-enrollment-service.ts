import {
  PublicKey,
  SystemProgram,
  Transaction,
  type Connection,
  type SendOptions,
  type TransactionInstruction,
} from "@solana/web3.js";
import { sha256 } from "@noble/hashes/sha2";
import type { Course } from "@/lib/types/course";
import type { EnrollmentResult } from "@/lib/types/onchain";

const DEFAULT_PROGRAM_ID = "ACADBRCB3zGvo1KSCbkztS33ZNzeBv2d7bqGceti3ucf";
const E2E_MOCK_ONCHAIN = process.env.NEXT_PUBLIC_E2E_MOCK_ONCHAIN === "true";

const textEncoder = new TextEncoder();
let enrollDiscriminator: Uint8Array | null = null;

function getProgramId() {
  const configuredProgramId = process.env.NEXT_PUBLIC_PROGRAM_ID?.trim();
  const programId = configuredProgramId && configuredProgramId.length > 0
    ? configuredProgramId
    : DEFAULT_PROGRAM_ID;

  return new PublicKey(programId);
}

function getClusterQueryParam() {
  const endpoint = process.env.NEXT_PUBLIC_SOLANA_RPC_URL ?? "";
  if (endpoint.includes("devnet")) {
    return "devnet";
  }
  if (endpoint.includes("testnet")) {
    return "testnet";
  }
  return null;
}

function toExplorerTxUrl(signature: string) {
  const cluster = getClusterQueryParam();
  if (!cluster) {
    return `https://explorer.solana.com/tx/${signature}`;
  }
  return `https://explorer.solana.com/tx/${signature}?cluster=${cluster}`;
}

function parseCourseMap() {
  const raw = process.env.NEXT_PUBLIC_ONCHAIN_COURSE_MAP?.trim();
  if (!raw) {
    return new Map<string, string>();
  }

  const pairs = raw
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

  const mapped = new Map<string, string>();
  for (const pair of pairs) {
    const separatorIndex = pair.indexOf(":");
    if (separatorIndex <= 0) {
      continue;
    }
    const key = pair.slice(0, separatorIndex).trim();
    const value = pair.slice(separatorIndex + 1).trim();
    if (!key || !value) {
      continue;
    }
    mapped.set(key, value);
  }

  return mapped;
}

async function getEnrollDiscriminator() {
  if (enrollDiscriminator) {
    return enrollDiscriminator;
  }

  const preimage = textEncoder.encode("global:enroll");
  enrollDiscriminator = sha256(preimage).slice(0, 8);
  return enrollDiscriminator;
}

function serializeCourseId(courseId: string) {
  const bytes = textEncoder.encode(courseId);
  const payload = new Uint8Array(4 + bytes.length);
  const view = new DataView(payload.buffer, payload.byteOffset, payload.byteLength);
  view.setUint32(0, bytes.length, true);
  payload.set(bytes, 4);
  return payload;
}

async function buildEnrollInstruction(courseId: string, learner: PublicKey): Promise<{
  instruction: TransactionInstruction;
  coursePda: PublicKey;
  enrollmentPda: PublicKey;
}> {
  const programId = getProgramId();
  const [coursePda] = PublicKey.findProgramAddressSync(
    [textEncoder.encode("course"), textEncoder.encode(courseId)],
    programId
  );
  const [enrollmentPda] = PublicKey.findProgramAddressSync(
    [
      textEncoder.encode("enrollment"),
      textEncoder.encode(courseId),
      learner.toBytes(),
    ],
    programId
  );

  const discriminator = await getEnrollDiscriminator();
  const payload = serializeCourseId(courseId);
  const data = new Uint8Array(discriminator.length + payload.length);
  data.set(discriminator, 0);
  data.set(payload, discriminator.length);

  const instruction = {
    programId,
    keys: [
      { pubkey: coursePda, isSigner: false, isWritable: true },
      { pubkey: enrollmentPda, isSigner: false, isWritable: true },
      { pubkey: learner, isSigner: true, isWritable: true },
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
    ],
    data: Buffer.from(data),
  };

  return {
    instruction,
    coursePda,
    enrollmentPda,
  };
}

export const onchainEnrollmentService = {
  resolveOnchainCourseId(course: Course): string | null {
    if (course.onchainCourseId?.trim()) {
      return course.onchainCourseId.trim();
    }

    const courseMap = parseCourseMap();
    const mappedBySlug = courseMap.get(course.slug);
    if (mappedBySlug) {
      return mappedBySlug;
    }

    const mappedById = courseMap.get(course.id);
    if (mappedById) {
      return mappedById;
    }

    return null;
  },

  async enroll(params: {
    connection: Connection;
    courseId: string;
    learner: PublicKey;
    sendTransaction: (
      transaction: Transaction,
      connection: Connection,
      options?: SendOptions
    ) => Promise<string>;
  }): Promise<EnrollmentResult> {
    const { connection, courseId, learner, sendTransaction } = params;
    if (E2E_MOCK_ONCHAIN) {
      const programId = getProgramId();
      const [coursePda] = PublicKey.findProgramAddressSync(
        [textEncoder.encode("course"), textEncoder.encode(courseId)],
        programId
      );
      const [enrollmentPda] = PublicKey.findProgramAddressSync(
        [
          textEncoder.encode("enrollment"),
          textEncoder.encode(courseId),
          learner.toBytes(),
        ],
        programId
      );
      const signature = "E2E_MOCK_ENROLL_SIGNATURE";
      return {
        signature,
        explorerUrl: toExplorerTxUrl(signature),
        enrollmentPda: enrollmentPda.toBase58(),
        coursePda: coursePda.toBase58(),
        courseId,
      };
    }

    const { instruction, coursePda, enrollmentPda } = await buildEnrollInstruction(
      courseId,
      learner
    );

    const transaction = new Transaction().add(instruction);
    transaction.feePayer = learner;
    const latestBlockhash = await connection.getLatestBlockhash("confirmed");
    transaction.recentBlockhash = latestBlockhash.blockhash;

    const signature = await sendTransaction(transaction, connection, {
      maxRetries: 2,
      skipPreflight: false,
    });

    await connection.confirmTransaction(
      {
        signature,
        blockhash: latestBlockhash.blockhash,
        lastValidBlockHeight: latestBlockhash.lastValidBlockHeight,
      },
      "confirmed"
    );

    return {
      signature,
      explorerUrl: toExplorerTxUrl(signature),
      enrollmentPda: enrollmentPda.toBase58(),
      coursePda: coursePda.toBase58(),
      courseId,
    };
  },
};
