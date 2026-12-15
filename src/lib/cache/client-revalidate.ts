import type { SorotCacheInvalidationEvent } from "@/lib/cache/cache-tags";

/**
 * Triggers server-side cache invalidation from authenticated client-side mutations
 * (e.g., Government Panel or Citizen feedback/report submissions).
 * Only call AFTER the database mutation has succeeded.
 */
export async function triggerClientCacheInvalidation(
  payload: SorotCacheInvalidationEvent
): Promise<void> {
  if (typeof window === "undefined") return;

  try {
    await fetch("/api/cache/revalidate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    // Non-blocking fallback: TTL expiration remains active if network call fails.
  }
}
