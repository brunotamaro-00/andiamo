import { secretsMatch } from "./session";

/** Validates the `Authorization: Bearer <CRON_SECRET>` header Vercel Cron sends.
 *  Fails closed when CRON_SECRET is unset. */
export function isValidCronAuth(header: string | null): boolean {
  const secret = process.env.CRON_SECRET;
  if (!header || !secret) return false;
  return secretsMatch(header, `Bearer ${secret}`);
}
