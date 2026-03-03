"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { onchainService } from "@/lib/services/onchain-service";
import type { WalletCredential } from "@/lib/types/onchain";

type CertificatePageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default function CertificatePage({ params }: CertificatePageProps) {
  const { id } = use(params);
  const { connected, publicKey } = useWallet();
  const [credential, setCredential] = useState<WalletCredential | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadCredential() {
      if (!connected || !publicKey) {
        if (isMounted) {
          setCredential(null);
          setError(null);
          setLoading(false);
        }
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const next = await onchainService.getWalletCredentialByAsset(publicKey, id);
        if (!isMounted) {
          return;
        }
        setCredential(next);
      } catch {
        if (!isMounted) {
          return;
        }
        setError("Failed to verify this credential for the connected wallet.");
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void loadCredential();
    return () => {
      isMounted = false;
    };
  }, [connected, id, publicKey]);

  const clusterSuffix = (() => {
    const endpoint = process.env.NEXT_PUBLIC_SOLANA_RPC_URL ?? "";
    if (endpoint.includes("devnet")) {
      return "?cluster=devnet";
    }
    if (endpoint.includes("testnet")) {
      return "?cluster=testnet";
    }
    return "";
  })();
  const explorerUrl = credential?.explorerUrl
    ?? `https://explorer.solana.com/address/${id}${clusterSuffix}`;

  return (
    <section className="space-y-6">
      <article className="rounded-2xl border border-border bg-card p-6">
        <p className="text-xs uppercase text-muted-foreground">Credential Asset</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Certificate Verification</h1>
        <p className="mt-3 font-mono text-xs break-all">{id}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <a
            className="rounded-md bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90"
            href={explorerUrl}
            rel="noreferrer"
            target="_blank"
          >
            Verify on Solana Explorer
          </a>
          <Link
            className="rounded-md border border-border bg-secondary px-3 py-2 text-xs font-semibold text-secondary-foreground hover:bg-muted"
            href="/profile"
          >
            Back to Profile
          </Link>
        </div>
      </article>

      <article className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-lg font-semibold">Ownership Check</h2>
        {!connected ? (
          <p className="mt-2 text-sm text-muted-foreground">
            Connect your wallet to verify whether this credential belongs to your profile.
          </p>
        ) : loading ? (
          <p className="mt-2 text-sm text-muted-foreground">Verifying credential ownership...</p>
        ) : error ? (
          <p className="mt-2 text-sm text-destructive">{error}</p>
        ) : credential ? (
          <div className="mt-3 space-y-2 text-sm">
            <p className="text-primary">Credential is linked to your wallet enrollment records.</p>
            <p className="text-muted-foreground">Courses: {credential.courseIds.join(", ")}</p>
            <p className="text-muted-foreground">
              Completed lessons: {credential.completedLessons}
            </p>
            <p className="text-muted-foreground">
              Last completion: {credential.completedAt ? new Date(credential.completedAt).toLocaleString() : "N/A"}
            </p>
          </div>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">
            This asset was not found in the connected wallet&apos;s credential enrollments.
          </p>
        )}
      </article>
    </section>
  );
}
