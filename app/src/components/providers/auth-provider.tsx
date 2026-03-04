"use client";

import {
  PrivyProvider,
  usePrivy,
  type User,
} from "@privy-io/react-auth";
import { toSolanaWalletConnectors } from "@privy-io/react-auth/solana";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from "react";
import { getAuthMode, type AuthMode } from "@/lib/auth/auth-mode";
import { backendValidationService } from "@/lib/services/backend-validation-service";

type LinkedMethods = {
  wallet: boolean;
  google: boolean;
  github: boolean;
};

type AuthContextValue = {
  mode: AuthMode;
  ready: boolean;
  authenticated: boolean;
  userId: string | null;
  email: string | null;
  walletAddress: string | null;
  linkedMethods: LinkedMethods;
  login: () => void;
  logout: () => Promise<void>;
  linkWallet: () => void;
  linkGoogle: () => void;
  linkGithub: () => void;
};

const EMPTY_LINKED_METHODS: LinkedMethods = {
  wallet: false,
  google: false,
  github: false,
};

const AuthContext = createContext<AuthContextValue | null>(null);
const SOLANA_ONLY_CHAIN = "solana-only" as const;
const SOLANA_WALLET_LIST = [
  "phantom",
  "solflare",
  "backpack",
  "jupiter",
] as const;

function deriveLinkedMethods(user: User | null): LinkedMethods {
  if (!user) {
    return EMPTY_LINKED_METHODS;
  }

  const linkedTypes = new Set(user.linkedAccounts.map((account) => account.type));
  return {
    wallet: linkedTypes.has("wallet"),
    google: linkedTypes.has("google_oauth"),
    github: linkedTypes.has("github_oauth"),
  };
}

function deriveWalletAddress(user: User | null): string | null {
  if (!user) {
    return null;
  }

  const walletAccount = user.linkedAccounts.find((account) => account.type === "wallet");
  if (walletAccount && "address" in walletAccount) {
    return walletAccount.address;
  }

  return user.wallet?.address ?? null;
}

function MockAuthContextProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    backendValidationService.setAccessTokenResolver(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      mode: "mock",
      ready: true,
      authenticated: false,
      userId: null,
      email: null,
      walletAddress: null,
      linkedMethods: EMPTY_LINKED_METHODS,
      login: () => {},
      logout: async () => {},
      linkWallet: () => {},
      linkGoogle: () => {},
      linkGithub: () => {},
    }),
    []
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function PrivyAuthContextProvider({ children }: { children: ReactNode }) {
  const {
    ready,
    authenticated,
    user,
    login,
    logout,
    linkWallet,
    linkGoogle,
    linkGithub,
    getAccessToken,
  } = usePrivy();

  useEffect(() => {
    backendValidationService.setAccessTokenResolver(async () => {
      if (!authenticated) {
        return null;
      }
      return getAccessToken();
    });

    return () => {
      backendValidationService.setAccessTokenResolver(null);
    };
  }, [authenticated, getAccessToken]);

  const value = useMemo<AuthContextValue>(
    () => ({
      mode: "privy",
      ready,
      authenticated,
      userId: user?.id ?? null,
      email: user?.email?.address ?? null,
      walletAddress: deriveWalletAddress(user),
      linkedMethods: deriveLinkedMethods(user),
      login: () => {
        login({
          loginMethods: ["wallet", "google", "github"],
          walletChainType: SOLANA_ONLY_CHAIN,
        });
      },
      logout,
      linkWallet: () => {
        linkWallet({
          walletChainType: SOLANA_ONLY_CHAIN,
        });
      },
      linkGoogle,
      linkGithub,
    }),
    [
      authenticated,
      linkGithub,
      linkGoogle,
      linkWallet,
      login,
      logout,
      ready,
      user,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const authMode = getAuthMode();
  const privyAppId = process.env.NEXT_PUBLIC_PRIVY_APP_ID?.trim() ?? "";
  const shouldUsePrivy = authMode === "privy" && privyAppId.length > 0;

  if (!shouldUsePrivy) {
    return <MockAuthContextProvider>{children}</MockAuthContextProvider>;
  }

  return (
    <PrivyProvider
      appId={privyAppId}
      config={{
        appearance: {
          walletChainType: SOLANA_ONLY_CHAIN,
          showWalletLoginFirst: true,
          walletList: [...SOLANA_WALLET_LIST],
        },
        externalWallets: {
          walletConnect: {
            enabled: false,
          },
          solana: {
            connectors: toSolanaWalletConnectors({
              shouldAutoConnect: false,
            }),
          },
        },
        loginMethods: ["wallet", "google", "github"],
      }}
    >
      <PrivyAuthContextProvider>{children}</PrivyAuthContextProvider>
    </PrivyProvider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
