import type { Course } from "@/lib/types/course";

export const MOCK_COURSES: Course[] = [
  {
    id: "course-solana-fundamentals",
    slug: "solana-fundamentals",
    onchainCourseId: "solana-mock-test",
    title: "Solana Fundamentals",
    description:
      "Understand accounts, transactions, and program architecture with hands-on exercises.",
    track: "Standalone",
    difficulty: "Beginner",
    durationHours: 8,
    xpTotal: 900,
    hasCertificate: true,
    instructor: "Superteam BR",
    modules: [
      {
        id: "mod-core-model",
        title: "Core Model",
        lessons: [
          {
            id: "lesson-runtime",
            title: "How the Solana Runtime Works",
            kind: "content",
            durationMinutes: 20,
            summary: "Execution model, accounts, and deterministic constraints.",
            content:
              "The Solana runtime executes instructions against accounts provided in the transaction. Programs are stateless executables; state lives in accounts.",
          },
          {
            id: "challenge-account-map",
            title: "Challenge: Account Mapping",
            kind: "challenge",
            durationMinutes: 25,
            summary: "Label accounts as read/write/signers for a sample instruction.",
            content:
              "Given a transfer-like operation, identify each account role and why write access is required.",
            starterCode:
              "// Return the signer account id\nexport function signerAccount() {\n  return \"\";\n}\n",
            validationKeyword: "wallet_signer",
            testCases: [
              {
                id: "case-returns-signer",
                title: "Returns signer value",
                description: "Function should return signer identifier.",
                mode: "includes",
                expected: "wallet_signer",
              },
              {
                id: "case-has-return",
                title: "Contains return statement",
                description: "Function should explicitly return a value.",
                mode: "includes",
                expected: "return",
              },
            ],
            hints: [
              "Think about which account authorizes state changes.",
              "A signer is usually the wallet initiating the action.",
            ],
          },
        ],
      },
      {
        id: "mod-transactions",
        title: "Transactions and Fees",
        lessons: [
          {
            id: "lesson-ix-flow",
            title: "Instruction Flow and Confirmation",
            kind: "content",
            durationMinutes: 18,
            summary: "Build, sign, send, and confirm transaction lifecycle.",
            content:
              "A transaction bundles one or more instructions and required signers. Confirmation requires commitment levels and reliable retry logic.",
          },
        ],
      },
    ],
  },
  {
    id: "course-anchor-builder",
    slug: "anchor-builder",
    title: "Anchor Builder Path",
    description:
      "Build robust Anchor programs with account constraints, events, and custom errors.",
    track: "Anchor",
    difficulty: "Intermediate",
    durationHours: 12,
    xpTotal: 1400,
    hasCertificate: true,
    instructor: "Kauen",
    modules: [
      {
        id: "mod-anchor-constraints",
        title: "Anchor Constraints",
        lessons: [
          {
            id: "lesson-anchor-accounts",
            title: "Accounts and PDA Constraints",
            kind: "content",
            durationMinutes: 24,
            summary: "Use seeds, bumps, and ownership checks correctly.",
            content:
              "Anchor constraints validate account ownership, seeds, mutability, and signer status before entering instruction logic.",
          },
          {
            id: "challenge-constraint-fix",
            title: "Challenge: Fix a Broken Constraint",
            kind: "challenge",
            durationMinutes: 30,
            summary: "Patch a faulty account constraint declaration.",
            content:
              "A PDA is derived with wrong seeds. Correct the seed order and bump handling.",
            starterCode:
              "#[account(seeds=[b\"user\", authority.key().as_ref()], bump)]\npub profile: Account<'info, Profile>,\n",
            validationKeyword: "seeds=[b\"profile\"",
            testCases: [
              {
                id: "case-seed-prefix",
                title: "Uses profile seed prefix",
                description: "Seed namespace must match profile PDA.",
                mode: "includes",
                expected: "seeds=[b\"profile\"",
              },
              {
                id: "case-preserves-bump",
                title: "Retains bump validation",
                description: "Constraint should still include bump.",
                mode: "includes",
                expected: "bump",
              },
            ],
            hints: [
              "The seed prefix should match the program's canonical PDA pattern.",
              "Preserve bump validation.",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "course-token2022",
    slug: "token-2022-practice",
    title: "Token-2022 in Practice",
    description:
      "Work with extensions like NonTransferable and PermanentDelegate in real scenarios.",
    track: "Security",
    difficulty: "Intermediate",
    durationHours: 7,
    xpTotal: 820,
    hasCertificate: true,
    instructor: "Superteam BR",
    modules: [
      {
        id: "mod-token-extension",
        title: "Extensions",
        lessons: [
          {
            id: "lesson-non-transferable",
            title: "NonTransferable and PermanentDelegate",
            kind: "content",
            durationMinutes: 20,
            summary: "Why soulbound XP uses Token-2022 extension set.",
            content:
              "NonTransferable prevents peer-to-peer transfers. PermanentDelegate allows protocol-level control for managed rewards and rules.",
          },
          {
            id: "challenge-token-rule",
            title: "Challenge: Enforce Token Rule",
            kind: "challenge",
            durationMinutes: 25,
            summary: "Implement a check that blocks transfer-like behavior.",
            content:
              "Write logic that rejects a token operation when it violates the NonTransferable model.",
            starterCode:
              "export function canTransfer(isNonTransferable: boolean) {\n  return true;\n}\n",
            validationKeyword: "return !isNonTransferable",
            testCases: [
              {
                id: "case-block-non-transferable",
                title: "Blocks non-transferable tokens",
                description: "Transfer should be denied for non-transferable flag.",
                mode: "includes",
                expected: "!isNonTransferable",
              },
              {
                id: "case-uses-return",
                title: "Has deterministic return",
                description: "Function returns explicit boolean expression.",
                mode: "includes",
                expected: "return",
              },
            ],
            hints: [
              "The extension expresses a negative permission.",
              "Invert the flag in your final return value.",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "course-defi-engineering",
    slug: "defi-engineering",
    title: "DeFi Engineering on Solana",
    description:
      "Model pools, rewards, and risk controls for production DeFi primitives.",
    track: "DeFi",
    difficulty: "Advanced",
    durationHours: 14,
    xpTotal: 1750,
    hasCertificate: true,
    instructor: "Guest Mentor",
    modules: [
      {
        id: "mod-defi-risk",
        title: "Risk and Invariants",
        lessons: [
          {
            id: "lesson-risk-basics",
            title: "Invariants and Attack Surfaces",
            kind: "content",
            durationMinutes: 28,
            summary: "Protect vault accounting and reward math from edge cases.",
            content:
              "DeFi protocols should encode invariants as hard checks and use checked arithmetic for every state mutation.",
          },
        ],
      },
    ],
  },
  {
    id: "course-rust-foundry",
    slug: "rust-for-solana-builders",
    title: "Rust for Solana Builders",
    description:
      "Master ownership, lifetimes, and error handling patterns used in Solana programs.",
    track: "Rust",
    difficulty: "Beginner",
    durationHours: 6,
    xpTotal: 650,
    hasCertificate: false,
    instructor: "Community Mentor",
    modules: [
      {
        id: "mod-rust-core",
        title: "Rust Core",
        lessons: [
          {
            id: "lesson-rust-ownership",
            title: "Ownership for On-Chain Safety",
            kind: "content",
            durationMinutes: 16,
            summary: "Ownership and borrowing patterns for deterministic programs.",
            content:
              "Ownership helps avoid unsafe shared mutations. In Solana programs this maps directly to predictable state transitions and fewer runtime bugs.",
          },
        ],
      },
    ],
  },
];
