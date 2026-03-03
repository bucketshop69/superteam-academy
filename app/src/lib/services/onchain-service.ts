import {
  getAssociatedTokenAddressSync,
  TOKEN_2022_PROGRAM_ID,
  unpackAccount,
} from "@solana/spl-token";
import { Connection, PublicKey, clusterApiUrl } from "@solana/web3.js";
import type {
  LeaderboardEntry,
  LeaderboardSnapshot,
  OnchainAchievementType,
  OnchainConfig,
  OnchainCourse,
  WalletAchievement,
  WalletCredential,
  XpBalance,
} from "@/lib/types/onchain";

const DEFAULT_PROGRAM_ID = "ACADBRCB3zGvo1KSCbkztS33ZNzeBv2d7bqGceti3ucf";

const ACCOUNT_SIZES = {
  config: 113,
  course: 192,
  enrollment: 127,
  achievementType: 338,
  achievementReceipt: 49,
} as const;

const CACHE_TTL_MS = 30_000;

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();
const E2E_MOCK_ONCHAIN = process.env.NEXT_PUBLIC_E2E_MOCK_ONCHAIN === "true";

let sharedConnection: Connection | null = null;
let configCache:
  | {
      value: OnchainConfig;
      fetchedAt: number;
    }
  | null = null;
let coursesCache:
  | {
      value: OnchainCourse[];
      fetchedAt: number;
    }
  | null = null;
let achievementTypesCache:
  | {
      value: OnchainAchievementType[];
      fetchedAt: number;
    }
  | null = null;

function getRpcEndpoint() {
  return process.env.NEXT_PUBLIC_SOLANA_RPC_URL ?? clusterApiUrl("devnet");
}

function getConnection() {
  if (!sharedConnection) {
    sharedConnection = new Connection(getRpcEndpoint(), "confirmed");
  }

  return sharedConnection;
}

function getProgramId() {
  const configuredProgramId = process.env.NEXT_PUBLIC_PROGRAM_ID?.trim();
  const programId = configuredProgramId && configuredProgramId.length > 0
    ? configuredProgramId
    : DEFAULT_PROGRAM_ID;

  return new PublicKey(programId);
}

function readU8(bytes: Uint8Array, offset: number) {
  return bytes[offset] ?? 0;
}

function readU16(bytes: Uint8Array, offset: number) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return view.getUint16(offset, true);
}

function readU32(bytes: Uint8Array, offset: number) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return view.getUint32(offset, true);
}

function readU64(bytes: Uint8Array, offset: number) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return view.getBigUint64(offset, true);
}

function readI64(bytes: Uint8Array, offset: number) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return view.getBigInt64(offset, true);
}

function readString(bytes: Uint8Array, offset: number) {
  const length = readU32(bytes, offset);
  const start = offset + 4;
  const end = start + length;
  if (end > bytes.length) {
    return null;
  }

  return {
    value: textDecoder.decode(bytes.slice(start, end)),
    nextOffset: end,
  };
}

function levelFromXp(xp: number) {
  return Math.floor(Math.sqrt(xp / 100));
}

function clusterFromEndpoint(endpoint: string) {
  if (endpoint.includes("devnet")) {
    return "devnet";
  }
  if (endpoint.includes("testnet")) {
    return "testnet";
  }
  return null;
}

function explorerAddressUrl(address: string) {
  const cluster = clusterFromEndpoint(getRpcEndpoint());
  const baseUrl = `https://explorer.solana.com/address/${address}`;
  if (!cluster) {
    return baseUrl;
  }
  return `${baseUrl}?cluster=${cluster}`;
}

function parseConfigAccountData(configPda: PublicKey, bytes: Uint8Array): OnchainConfig | null {
  if (bytes.length < ACCOUNT_SIZES.config) {
    return null;
  }

  let offset = 8;
  const authority = new PublicKey(bytes.slice(offset, offset + 32));
  offset += 32;
  const backendSigner = new PublicKey(bytes.slice(offset, offset + 32));
  offset += 32;
  const xpMint = new PublicKey(bytes.slice(offset, offset + 32));

  return {
    programId: getProgramId().toBase58(),
    configPda: configPda.toBase58(),
    authority: authority.toBase58(),
    backendSigner: backendSigner.toBase58(),
    xpMint: xpMint.toBase58(),
  };
}

function parseCourseAccountData(accountAddress: PublicKey, bytes: Uint8Array): OnchainCourse | null {
  if (bytes.length < ACCOUNT_SIZES.course) {
    return null;
  }

  const idLength = readU32(bytes, 8);
  const maxLength = ACCOUNT_SIZES.course - 12;
  if (idLength > maxLength) {
    return null;
  }

  let offset = 12;
  const courseIdBytes = bytes.slice(offset, offset + idLength);
  const courseId = textDecoder.decode(courseIdBytes);
  offset += idLength;

  // creator
  offset += 32;
  // content_tx_id
  offset += 32;
  // version
  offset += 2;
  const lessonCount = readU8(bytes, offset);
  offset += 1;
  // difficulty
  offset += 1;
  const xpPerLesson = readU32(bytes, offset);
  offset += 4;
  const trackId = readU16(bytes, offset);
  offset += 2;
  const trackLevel = readU8(bytes, offset);
  offset += 1;

  const prerequisiteTag = readU8(bytes, offset);
  offset += 1;
  if (prerequisiteTag === 1) {
    offset += 32;
  }

  // creator_reward_xp
  offset += 4;
  // min_completions_for_reward
  offset += 2;
  // total_completions
  offset += 4;
  // total_enrollments
  offset += 4;
  const isActive = readU8(bytes, offset) === 1;

  return {
    accountAddress: accountAddress.toBase58(),
    courseId,
    lessonCount,
    xpPerLesson,
    trackId,
    trackLevel,
    isActive,
  };
}

function countSetBits(value: bigint) {
  let count = 0;
  let current = value;
  const zero = BigInt(0);
  const one = BigInt(1);

  while (current > zero) {
    if ((current & one) === one) {
      count += 1;
    }
    current >>= one;
  }

  return count;
}

function toIsoOrNull(seconds: bigint | null) {
  if (seconds === null) {
    return null;
  }

  const millis = Number(seconds) * 1000;
  if (!Number.isFinite(millis)) {
    return null;
  }

  return new Date(millis).toISOString();
}

function parseEnrollment(bytes: Uint8Array) {
  if (bytes.length < ACCOUNT_SIZES.enrollment) {
    return null;
  }

  let offset = 8;
  const course = new PublicKey(bytes.slice(offset, offset + 32));
  offset += 32;

  const enrolledAt = readI64(bytes, offset);
  offset += 8;

  const completedAtTag = readU8(bytes, offset);
  offset += 1;
  const completedAt = completedAtTag === 1 ? readI64(bytes, offset) : null;
  if (completedAtTag === 1) {
    offset += 8;
  }

  const lessonFlags: bigint[] = [];
  for (let index = 0; index < 4; index += 1) {
    lessonFlags.push(readU64(bytes, offset));
    offset += 8;
  }

  const credentialTag = readU8(bytes, offset);
  offset += 1;
  const credentialAsset = credentialTag === 1
    ? new PublicKey(bytes.slice(offset, offset + 32))
    : null;

  return {
    course: course.toBase58(),
    enrolledAt: toIsoOrNull(enrolledAt),
    completedAt: toIsoOrNull(completedAt),
    completedLessons: lessonFlags.reduce((sum, flag) => sum + countSetBits(flag), 0),
    credentialAsset: credentialAsset?.toBase58() ?? null,
  };
}

function parseAchievementTypeAccountData(bytes: Uint8Array): OnchainAchievementType | null {
  if (bytes.length < ACCOUNT_SIZES.achievementType) {
    return null;
  }

  let offset = 8;
  const achievementIdData = readString(bytes, offset);
  if (!achievementIdData) {
    return null;
  }
  offset = achievementIdData.nextOffset;

  const nameData = readString(bytes, offset);
  if (!nameData) {
    return null;
  }
  offset = nameData.nextOffset;

  const uriData = readString(bytes, offset);
  if (!uriData) {
    return null;
  }
  offset = uriData.nextOffset;

  if (offset + 32 + 32 + 4 + 4 + 4 + 1 > bytes.length) {
    return null;
  }

  const collection = new PublicKey(bytes.slice(offset, offset + 32));
  offset += 32;
  // creator
  offset += 32;
  const maxSupply = readU32(bytes, offset);
  offset += 4;
  const currentSupply = readU32(bytes, offset);
  offset += 4;
  const xpReward = readU32(bytes, offset);
  offset += 4;
  const isActive = readU8(bytes, offset) === 1;

  return {
    achievementId: achievementIdData.value,
    name: nameData.value,
    metadataUri: uriData.value,
    collection: collection.toBase58(),
    maxSupply,
    currentSupply,
    xpReward,
    isActive,
  };
}

function parseAchievementReceipt(bytes: Uint8Array) {
  if (bytes.length < ACCOUNT_SIZES.achievementReceipt) {
    return null;
  }

  let offset = 8;
  const asset = new PublicKey(bytes.slice(offset, offset + 32));
  offset += 32;
  const awardedAt = readI64(bytes, offset);

  return {
    assetAddress: asset.toBase58(),
    awardedAt: toIsoOrNull(awardedAt),
  };
}

function isCacheValid(fetchedAt: number) {
  return Date.now() - fetchedAt < CACHE_TTL_MS;
}

function chunk<T>(items: T[], size: number) {
  const chunks: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }
  return chunks;
}

function toPublicKey(value: string | PublicKey) {
  return value instanceof PublicKey ? value : new PublicKey(value);
}

function getE2EMockConfig(): OnchainConfig {
  const programId = getProgramId();
  const [configPda] = PublicKey.findProgramAddressSync(
    [textEncoder.encode("config")],
    programId
  );

  return {
    programId: programId.toBase58(),
    configPda: configPda.toBase58(),
    authority: "ACAd3USj2sMV6drKcMY2wZtNkhVDHWpC4tfJe93hgqYn",
    backendSigner: "ACAd3USj2sMV6drKcMY2wZtNkhVDHWpC4tfJe93hgqYn",
    xpMint: "xpXPUjkfk7t4AJF1tYUoyAYxzuM5DhinZWS1WjfjAu3",
  };
}

function getE2EMockAchievementTypes(): OnchainAchievementType[] {
  return [
    {
      achievementId: "first-enrollment",
      name: "First Enrollment",
      metadataUri: "https://example.com/achievements/first-enrollment.json",
      collection: "HgbTmCi4wUWAWLx4LD6zJ2AQdayaCe7mVfhJpGwXfeVX",
      maxSupply: 0,
      currentSupply: 42,
      xpReward: 25,
      isActive: true,
    },
    {
      achievementId: "challenge-solver",
      name: "Challenge Solver",
      metadataUri: "https://example.com/achievements/challenge-solver.json",
      collection: "HgbTmCi4wUWAWLx4LD6zJ2AQdayaCe7mVfhJpGwXfeVX",
      maxSupply: 0,
      currentSupply: 33,
      xpReward: 40,
      isActive: true,
    },
  ];
}

function getE2EMockWalletCredentials(wallet: PublicKey): WalletCredential[] {
  return [
    {
      assetAddress: "HgbTmCi4wUWAWLx4LD6zJ2AQdayaCe7mVfhJpGwXfeVX",
      completedAt: "2026-03-01T10:00:00.000Z",
      completedLessons: 3,
      courseIds: ["solana-mock-test"],
      explorerUrl: explorerAddressUrl("HgbTmCi4wUWAWLx4LD6zJ2AQdayaCe7mVfhJpGwXfeVX"),
    },
    {
      assetAddress: wallet.toBase58(),
      completedAt: "2026-03-02T10:00:00.000Z",
      completedLessons: 2,
      courseIds: ["anchor-track-test"],
      explorerUrl: explorerAddressUrl(wallet.toBase58()),
    },
  ];
}

function getE2EMockWalletAchievements(): WalletAchievement[] {
  return [
    {
      achievementId: "first-enrollment",
      name: "First Enrollment",
      assetAddress: "9gK5mM2DJ5RN6nMf7L52B7niY5u3RdnwY4gj7h47xA3H",
      awardedAt: "2026-03-01T11:00:00.000Z",
      xpReward: 25,
      collection: "HgbTmCi4wUWAWLx4LD6zJ2AQdayaCe7mVfhJpGwXfeVX",
      explorerUrl: explorerAddressUrl("9gK5mM2DJ5RN6nMf7L52B7niY5u3RdnwY4gj7h47xA3H"),
    },
  ];
}

async function getConfig() {
  if (E2E_MOCK_ONCHAIN) {
    return getE2EMockConfig();
  }

  if (configCache && isCacheValid(configCache.fetchedAt)) {
    return configCache.value;
  }

  const connection = getConnection();
  const programId = getProgramId();
  const [configPda] = PublicKey.findProgramAddressSync(
    [textEncoder.encode("config")],
    programId
  );

  const configAccount = await connection.getAccountInfo(configPda, "confirmed");
  if (!configAccount) {
    throw new Error("Program config account was not found on the configured cluster.");
  }

  const parsed = parseConfigAccountData(configPda, new Uint8Array(configAccount.data));
  if (!parsed) {
    throw new Error("Failed to decode program config account.");
  }

  configCache = {
    value: parsed,
    fetchedAt: Date.now(),
  };

  return parsed;
}

async function getCourses() {
  if (E2E_MOCK_ONCHAIN) {
    return [
      {
        accountAddress: "7MRgCuJAbDCP1T5b3B5hkE36wAU7hvZQT7eNAn8Ag3rC",
        courseId: "solana-mock-test",
        lessonCount: 3,
        xpPerLesson: 100,
        trackId: 1,
        trackLevel: 1,
        isActive: true,
      },
      {
        accountAddress: "6n8hS4uPR6zV8PZb4xXkAcrXUTWhXxMmbQ4ecvVj5Ms6",
        courseId: "anchor-track-test",
        lessonCount: 5,
        xpPerLesson: 140,
        trackId: 2,
        trackLevel: 1,
        isActive: true,
      },
    ];
  }

  if (coursesCache && isCacheValid(coursesCache.fetchedAt)) {
    return coursesCache.value;
  }

  const connection = getConnection();
  const programId = getProgramId();
  const accounts = await connection.getProgramAccounts(programId, {
    commitment: "confirmed",
    filters: [{ dataSize: ACCOUNT_SIZES.course }],
  });

  const parsed = accounts
    .map((account) =>
      parseCourseAccountData(account.pubkey, new Uint8Array(account.account.data))
    )
    .filter((course): course is OnchainCourse => Boolean(course));

  coursesCache = {
    value: parsed,
    fetchedAt: Date.now(),
  };

  return parsed;
}

async function getAchievementTypes() {
  if (E2E_MOCK_ONCHAIN) {
    return getE2EMockAchievementTypes();
  }

  if (achievementTypesCache && isCacheValid(achievementTypesCache.fetchedAt)) {
    return achievementTypesCache.value;
  }

  const connection = getConnection();
  const programId = getProgramId();
  const accounts = await connection.getProgramAccounts(programId, {
    commitment: "confirmed",
    filters: [{ dataSize: ACCOUNT_SIZES.achievementType }],
  });

  const parsed = accounts
    .map((account) =>
      parseAchievementTypeAccountData(new Uint8Array(account.account.data))
    )
    .filter((item): item is OnchainAchievementType => Boolean(item));

  achievementTypesCache = {
    value: parsed,
    fetchedAt: Date.now(),
  };

  return parsed;
}

export const onchainService = {
  async getConfig(): Promise<OnchainConfig> {
    return getConfig();
  },

  async getXpBalance(wallet: string | PublicKey): Promise<XpBalance> {
    if (E2E_MOCK_ONCHAIN) {
      const config = getE2EMockConfig();
      const walletPublicKey = toPublicKey(wallet);
      const xp = 1440;
      return {
        wallet: walletPublicKey.toBase58(),
        xpMint: config.xpMint,
        tokenAccount: "6kjkkmnsN3K64nvCCf7YfYt5x3e8xBiJ8eVV8sG4d9XJ",
        xp,
        level: levelFromXp(xp),
        explorerUrl: explorerAddressUrl("6kjkkmnsN3K64nvCCf7YfYt5x3e8xBiJ8eVV8sG4d9XJ"),
      };
    }

    const connection = getConnection();
    const config = await getConfig();
    const walletPublicKey = toPublicKey(wallet);
    const xpMint = new PublicKey(config.xpMint);

    const tokenAccount = getAssociatedTokenAddressSync(
      xpMint,
      walletPublicKey,
      false,
      TOKEN_2022_PROGRAM_ID
    );

    let xp = 0;
    try {
      const tokenBalance = await connection.getTokenAccountBalance(
        tokenAccount,
        "confirmed"
      );
      xp = Number(tokenBalance.value.amount);
    } catch {
      xp = 0;
    }

    return {
      wallet: walletPublicKey.toBase58(),
      xpMint: config.xpMint,
      tokenAccount: tokenAccount.toBase58(),
      xp,
      level: levelFromXp(xp),
      explorerUrl: explorerAddressUrl(tokenAccount.toBase58()),
    };
  },

  async getLeaderboard(limit = 100): Promise<LeaderboardSnapshot> {
    if (E2E_MOCK_ONCHAIN) {
      const config = getE2EMockConfig();
      const entries: LeaderboardEntry[] = [
        {
          rank: 1,
          wallet: "2ab1jz5rWSxSqkSXk7D4Rpk4pFnP9bEJ7h36HzbJmQx6",
          tokenAccount: "4xU9m2XJY3mFeB8xHj1n6PjVAr6wYQqVnXc4WjN9mF8d",
          xp: 3200,
          level: levelFromXp(3200),
          walletExplorerUrl: explorerAddressUrl("2ab1jz5rWSxSqkSXk7D4Rpk4pFnP9bEJ7h36HzbJmQx6"),
        },
        {
          rank: 2,
          wallet: "5WJb5R8RcQKtCHWCBdnp2f5TZX4vAkX2s4zGyjbXzbh2",
          tokenAccount: "Dy2m2oD78r4YxyTK6L1w8sZZk2xX4D4g2Nf6V2ABYdGs",
          xp: 2800,
          level: levelFromXp(2800),
          walletExplorerUrl: explorerAddressUrl("5WJb5R8RcQKtCHWCBdnp2f5TZX4vAkX2s4zGyjbXzbh2"),
        },
      ];
      return {
        xpMint: config.xpMint,
        entries: entries.slice(0, limit),
        updatedAt: "2026-03-03T10:00:00.000Z",
      };
    }

    const connection = getConnection();
    const config = await getConfig();
    const xpMint = new PublicKey(config.xpMint);
    const zero = BigInt(0);

    const tokenAccounts = await connection.getProgramAccounts(TOKEN_2022_PROGRAM_ID, {
      commitment: "confirmed",
      filters: [
        {
          memcmp: {
            offset: 0,
            bytes: xpMint.toBase58(),
          },
        },
      ],
    });

    const walletTotals = new Map<
      string,
      {
        xp: bigint;
        tokenAccount: string;
      }
    >();

    for (const { pubkey, account } of tokenAccounts) {
      try {
        const decoded = unpackAccount(pubkey, account, TOKEN_2022_PROGRAM_ID);
        if (decoded.amount === zero) {
          continue;
        }

        const owner = decoded.owner.toBase58();
        const current = walletTotals.get(owner);

        if (!current) {
          walletTotals.set(owner, {
            xp: decoded.amount,
            tokenAccount: pubkey.toBase58(),
          });
          continue;
        }

        walletTotals.set(owner, {
          xp: current.xp + decoded.amount,
          tokenAccount: current.tokenAccount,
        });
      } catch {
        // Skip malformed token accounts.
      }
    }

    const sorted = [...walletTotals.entries()]
      .sort((a, b) => {
        if (a[1].xp === b[1].xp) {
          return a[0].localeCompare(b[0]);
        }
        return a[1].xp > b[1].xp ? -1 : 1;
      })
      .slice(0, limit);

    const entries: LeaderboardEntry[] = sorted.map(([wallet, data], index) => {
      const xp = Number(data.xp);
      return {
        rank: index + 1,
        wallet,
        tokenAccount: data.tokenAccount,
        xp,
        level: levelFromXp(xp),
        walletExplorerUrl: explorerAddressUrl(wallet),
      };
    });

    return {
      xpMint: config.xpMint,
      entries,
      updatedAt: new Date().toISOString(),
    };
  },

  async getWalletCredentials(wallet: string | PublicKey): Promise<WalletCredential[]> {
    if (E2E_MOCK_ONCHAIN) {
      const walletPublicKey = toPublicKey(wallet);
      return getE2EMockWalletCredentials(walletPublicKey);
    }

    const connection = getConnection();
    const programId = getProgramId();
    const walletPublicKey = toPublicKey(wallet);
    const courses = await getCourses();
    const enrollmentTargets = courses.map((course) => {
      const [enrollmentPda] = PublicKey.findProgramAddressSync(
        [
          textEncoder.encode("enrollment"),
          textEncoder.encode(course.courseId),
          walletPublicKey.toBytes(),
        ],
        programId
      );

      return {
        courseId: course.courseId,
        enrollmentPda,
      };
    });

    const accountInfos = new Map<string, Uint8Array>();
    const batches = chunk(enrollmentTargets, 100);

    for (const batch of batches) {
      const infos = await connection.getMultipleAccountsInfo(
        batch.map((target) => target.enrollmentPda),
        "confirmed"
      );

      for (let index = 0; index < batch.length; index += 1) {
        const info = infos[index];
        if (!info) {
          continue;
        }
        accountInfos.set(batch[index].enrollmentPda.toBase58(), new Uint8Array(info.data));
      }
    }

    const credentialMap = new Map<string, WalletCredential>();

    for (const target of enrollmentTargets) {
      const accountData = accountInfos.get(target.enrollmentPda.toBase58());
      if (!accountData) {
        continue;
      }

      const parsed = parseEnrollment(accountData);
      if (!parsed || !parsed.credentialAsset) {
        continue;
      }

      const existing = credentialMap.get(parsed.credentialAsset);
      if (!existing) {
        credentialMap.set(parsed.credentialAsset, {
          assetAddress: parsed.credentialAsset,
          completedAt: parsed.completedAt,
          completedLessons: parsed.completedLessons,
          courseIds: [target.courseId],
          explorerUrl: explorerAddressUrl(parsed.credentialAsset),
        });
        continue;
      }

      existing.courseIds.push(target.courseId);
      existing.completedLessons = Math.max(existing.completedLessons, parsed.completedLessons);
      if (parsed.completedAt && (!existing.completedAt || parsed.completedAt > existing.completedAt)) {
        existing.completedAt = parsed.completedAt;
      }
    }

    return [...credentialMap.values()].sort((a, b) => {
      if (!a.completedAt && !b.completedAt) {
        return a.assetAddress.localeCompare(b.assetAddress);
      }
      if (!a.completedAt) {
        return 1;
      }
      if (!b.completedAt) {
        return -1;
      }
      return a.completedAt < b.completedAt ? 1 : -1;
    });
  },

  async getWalletCredentialByAsset(
    wallet: string | PublicKey,
    assetAddress: string
  ): Promise<WalletCredential | null> {
    const credentials = await onchainService.getWalletCredentials(wallet);
    return credentials.find((credential) => credential.assetAddress === assetAddress) ?? null;
  },

  async getAchievementTypes(): Promise<OnchainAchievementType[]> {
    return getAchievementTypes();
  },

  async getWalletAchievements(wallet: string | PublicKey): Promise<WalletAchievement[]> {
    if (E2E_MOCK_ONCHAIN) {
      void wallet;
      return getE2EMockWalletAchievements();
    }

    const connection = getConnection();
    const programId = getProgramId();
    const walletPublicKey = toPublicKey(wallet);
    const achievementTypes = await getAchievementTypes();
    const receiptTargets = achievementTypes.map((achievementType) => {
      const [receiptPda] = PublicKey.findProgramAddressSync(
        [
          textEncoder.encode("achievement_receipt"),
          textEncoder.encode(achievementType.achievementId),
          walletPublicKey.toBytes(),
        ],
        programId
      );

      return {
        achievementType,
        receiptPda,
      };
    });

    const accountInfos = new Map<string, Uint8Array>();
    const batches = chunk(receiptTargets, 100);

    for (const batch of batches) {
      const infos = await connection.getMultipleAccountsInfo(
        batch.map((target) => target.receiptPda),
        "confirmed"
      );

      for (let index = 0; index < batch.length; index += 1) {
        const info = infos[index];
        if (!info) {
          continue;
        }
        accountInfos.set(batch[index].receiptPda.toBase58(), new Uint8Array(info.data));
      }
    }

    const achievements: WalletAchievement[] = [];
    for (const target of receiptTargets) {
      const accountData = accountInfos.get(target.receiptPda.toBase58());
      if (!accountData) {
        continue;
      }

      const receipt = parseAchievementReceipt(accountData);
      if (!receipt || !receipt.awardedAt) {
        continue;
      }

      achievements.push({
        achievementId: target.achievementType.achievementId,
        name: target.achievementType.name,
        assetAddress: receipt.assetAddress,
        awardedAt: receipt.awardedAt,
        xpReward: target.achievementType.xpReward,
        collection: target.achievementType.collection,
        explorerUrl: explorerAddressUrl(receipt.assetAddress),
      });
    }

    return achievements.sort((a, b) =>
      a.awardedAt < b.awardedAt ? 1 : -1
    );
  },
};
