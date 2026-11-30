import { format } from "date-fns";
import { id } from "date-fns/locale";

/**
 * Formats an ISO date string or Date into Indonesian short date format (e.g. "29 Nov 2026").
 */
export function formatDateId(date: string | Date): string {
  const parsed = typeof date === "string" ? new Date(date) : date;
  return format(parsed, "d MMM yyyy", { locale: id });
}
