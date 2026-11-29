/**
 * Display metadata for each of the 7 SDLC Kanban columns.
 */
export const SDLC_STAGE_META = {
  requirement: { label: "Requirement", dotClass: "bg-slate-500" },
  design: { label: "Design", dotClass: "bg-violet-500" },
  development: { label: "Development", dotClass: "bg-blue-500" },
  testing: { label: "Testing", dotClass: "bg-amber-500" },
  deployment: { label: "Deployment", dotClass: "bg-cyan-500" },
  maintenance: { label: "Maintenance", dotClass: "bg-indigo-500" },
  completed: { label: "Completed", dotClass: "bg-emerald-500" },
};

/**
 * Display metadata for project operational status badges.
 */
export const PROJECT_STATUS_META = {
  active: {
    label: "Active",
    className:
      "bg-emerald-500/10 text-emerald-700 border-emerald-200 dark:text-emerald-400 dark:border-emerald-800",
  },
  on_hold: {
    label: "On Hold",
    className:
      "bg-amber-500/10 text-amber-700 border-amber-200 dark:text-amber-400 dark:border-amber-800",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-destructive/10 text-destructive border-destructive/30",
  },
  completed: {
    label: "Completed",
    className:
      "bg-blue-500/10 text-blue-700 border-blue-200 dark:text-blue-400 dark:border-blue-800",
  },
};

/**
 * Safely computes Trello task completion progress, handling division by zero.
 * @param {number} [done]
 * @param {number} [total]
 * @returns {{ done: number, total: number, percentage: number }}
 */
export function getTrelloProgress(done = 0, total = 0) {
  const safeTotal = Number.isFinite(total) && total > 0 ? total : 0;
  const safeDone =
    Number.isFinite(done) && done > 0 ? Math.min(done, safeTotal) : 0;
  const percentage =
    safeTotal === 0 ? 0 : Math.round((safeDone / safeTotal) * 100);
  return { done: safeDone, total: safeTotal, percentage };
}

/**
 * Returns initials for an employee name (up to 2 uppercase characters).
 * @param {string} [name]
 * @returns {string}
 */
export function getInitials(name) {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Converts an ISO string or serialized Firestore Timestamp to a Date object.
 * @param {string | { seconds?: number, _seconds?: number } | Date | null | undefined} value
 * @returns {Date | null}
 */
export function toDate(value) {
  if (!value) return null;
  if (value instanceof Date)
    return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value === "string") {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  const seconds = value._seconds ?? value.seconds;
  if (typeof seconds === "number") {
    return new Date(seconds * 1000);
  }
  return null;
}

/**
 * Formats an ISO string or Firestore Timestamp as a readable date.
 * @param {string | object | Date | null | undefined} value
 * @returns {string}
 */
export function formatProjectDate(value) {
  const date = toDate(value);
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" }).format(date);
}

/**
 * Formats an ISO string or Firestore Timestamp as date + time.
 * @param {string | object | Date | null | undefined} value
 * @returns {string}
 */
export function formatProjectDateTime(value) {
  const date = toDate(value);
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

/**
 * Checks if a project's deadline has passed while the project is still open.
 * @param {string | object | null | undefined} deadline
 * @param {string} [status]
 * @returns {boolean}
 */
export function isDeadlineOverdue(deadline, status) {
  if (!deadline || status === "completed" || status === "cancelled")
    return false;
  const date = toDate(deadline);
  if (!date) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date < today;
}
