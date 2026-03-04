export type AuthMode = "mock" | "privy";

export function getAuthMode(): AuthMode {
  const requested = process.env.NEXT_PUBLIC_AUTH_MODE?.trim().toLowerCase();
  const privyAppId = process.env.NEXT_PUBLIC_PRIVY_APP_ID?.trim();

  if (requested === "mock") {
    return "mock";
  }

  if (requested === "privy") {
    return privyAppId ? "privy" : "mock";
  }

  return privyAppId ? "privy" : "mock";
}

