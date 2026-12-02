import { KANBAN_COLUMNS, SDLC_STAGES } from "@gekko/constants";

/**
 * Display metadata for each of the 7 exact SDLC stages.
 */
export const SDLC_STAGE_META = {
  requirement: {
    label: "Requirement",
    dotClass: "bg-slate-400",
    badgeClass:
      "border-transparent bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  },
  design: {
    label: "Design",
    dotClass: "bg-violet-500",
    badgeClass:
      "border-transparent bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300",
  },
  development: {
    label: "Development",
    dotClass: "bg-sky-500",
    badgeClass:
      "border-transparent bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
  },
  testing: {
    label: "Testing",
    dotClass: "bg-amber-500",
    badgeClass:
      "border-transparent bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
  },
  deployment: {
    label: "Deployment",
    dotClass: "bg-cyan-500",
    badgeClass:
      "border-transparent bg-cyan-50 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300",
  },
  maintenance: {
    label: "Maintenance",
    dotClass: "bg-indigo-500",
    badgeClass:
      "border-transparent bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300",
  },
  completed: {
    label: "Completed",
    dotClass: "bg-emerald-500",
    badgeClass:
      "border-transparent bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  },
};

/**
 * Display metadata for the 4 presentation-only Kanban columns.
 */
export const KANBAN_COLUMN_ACCENTS = {
  planned: "bg-slate-400",
  in_progress: "bg-sky-500",
  quality_release: "bg-amber-500",
  completed: "bg-emerald-500",
};

/**
 * Display metadata for project operational status badges (independent of sdlcStage).
 */
export const PROJECT_STATUS_META = {
  planned: {
    label: "Planned",
    className:
      "border-transparent bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
  },
  active: {
    label: "Active",
    className:
      "border-transparent bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
  },
  on_hold: {
    label: "On Hold",
    className:
      "border-transparent bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
  },
  cancelled: {
    label: "Cancelled",
    className:
      "border-transparent bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
  },
  completed: {
    label: "Completed",
    className:
      "border-transparent bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  },
};

/**
 * Display metadata for Trello synchronization status.
 */
export const TRELLO_SYNC_STATUS_META = {
  synced: {
    label: "Synced",
    className:
      "bg-emerald-500/10 text-emerald-700 border-emerald-200 dark:text-emerald-400 dark:border-emerald-800",
  },
  pending: {
    label: "Pending Sync",
    className:
      "bg-amber-500/10 text-amber-700 border-amber-200 dark:text-amber-400 dark:border-amber-800",
  },
  not_linked: {
    label: "Not Linked",
    className: "bg-muted text-muted-foreground border-border",
  },
};

/**
 * Maps an exact SDLC stage to its presentation Kanban column ID.
 * @param {string} [sdlcStage]
 * @returns {string}
 */
export function getKanbanColumnForStage(sdlcStage) {
  const match = KANBAN_COLUMNS.find((col) => col.stages.includes(sdlcStage));
  return match ? match.id : "planned";
}

/**
 * Resolves a drop target ID (either an exact stage ID like "stage:design" / "design"
 * or a grouped column ID like "in_progress") to the exact SDLC stage to save.
 * @param {string} overId
 * @returns {string | null}
 */
export function resolveTargetStageFromDrop(overId) {
  if (!overId) return null;
  const raw = String(overId);

  if (raw.startsWith("stage:")) {
    const exactStage = raw.slice("stage:".length);
    return SDLC_STAGES.includes(exactStage) ? exactStage : null;
  }

  const col = KANBAN_COLUMNS.find((c) => c.id === raw);
  if (col) return col.defaultStage;

  if (SDLC_STAGES.includes(raw)) return raw;
  return null;
}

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
 * Formats byte count into a human-readable file size string.
 * @param {number} [bytes]
 * @returns {string}
 */
export function formatFileSize(bytes = 0) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const idx = Math.min(
    units.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024)),
  );
  const value = bytes / 1024 ** idx;
  return `${idx === 0 ? value : value.toFixed(1)} ${units[idx]}`;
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
