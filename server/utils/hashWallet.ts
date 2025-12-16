import { createHash } from "crypto";

export function hashWallet(wallet: string): string {
  const normalizedWallet = wallet.toLowerCase();
  return createHash("sha256").update(normalizedWallet).digest("hex");
}

export function generateWalletHash(wallet: string): string {
  const fullHash = hashWallet(wallet);
  return fullHash.slice(0, 12);
}
