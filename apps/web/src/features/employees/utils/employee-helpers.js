import { FEATURES } from "@gekko/constants";

export const APPROVAL_THRESHOLD = 3;
export const MIN_LEAVE_NOTICE_DAYS = 3;

export const EMPLOYEE_STATUS_META = {
  active: {
    label: "Active",
    pillClass: "bg-emerald-50 text-emerald-700",
  },
  pending: {
    label: "Pending",
    pillClass: "bg-amber-50 text-amber-700",
  },
  deactivated: {
    label: "Deactivated",
    pillClass: "bg-slate-100 text-slate-600",
  },
};

export const LEAVE_STATUS_META = {
  pending: {
    label: "Pending",
    pillClass: "bg-amber-50 text-amber-700",
  },
  approved: {
    label: "Approved",
    pillClass: "bg-emerald-50 text-emerald-700",
  },
  rejected: {
    label: "Rejected",
    pillClass: "bg-rose-50 text-rose-700",
  },
  cancelled: {
    label: "Cancelled",
    pillClass: "bg-slate-100 text-slate-600",
  },
};

export const FEATURE_GROUPS = [
  {
    group: "Dashboard",
    items: [{ key: FEATURES.DASHBOARD_VIEW, label: "View Dashboard" }],
  },
  {
    group: "Projects",
    items: [
      { key: FEATURES.PROJECTS_VIEW, label: "View Projects" },
      { key: FEATURES.PROJECTS_CREATE, label: "Create Projects" },
      { key: FEATURES.PROJECTS_EDIT, label: "Edit Projects" },
    ],
  },
  {
    group: "Employees",
    items: [
      { key: FEATURES.EMPLOYEES_VIEW, label: "View Employees" },
      { key: FEATURES.EMPLOYEES_CREATE, label: "Create & Edit Employees" },
      { key: FEATURES.EMPLOYEES_APPROVE, label: "Approve Profiles & Leaves" },
      { key: FEATURES.EMPLOYEES_DEACTIVATE, label: "Deactivate / Reactivate" },
    ],
  },
  {
    group: "Leads & Clients",
    items: [
      { key: FEATURES.LEADS_VIEW, label: "View Leads" },
      { key: FEATURES.LEADS_CREATE, label: "Create Leads" },
      { key: FEATURES.LEADS_EDIT, label: "Edit Leads" },
      { key: FEATURES.CLIENTS_VIEW, label: "View Clients" },
      { key: FEATURES.CLIENTS_EDIT, label: "Edit Clients" },
    ],
  },
  {
    group: "Finance",
    items: [
      { key: FEATURES.FINANCE_VIEW, label: "View Finance & Salaries" },
      { key: FEATURES.FINANCE_MANAGE, label: "Manage Finance" },
    ],
  },
  {
    group: "Calendar & GitHub",
    items: [
      { key: FEATURES.CALENDAR_VIEW, label: "View Calendar" },
      { key: FEATURES.CALENDAR_CREATE, label: "Create Calendar Events" },
      { key: FEATURES.GITHUB_VIEW, label: "View GitHub Activity" },
    ],
  },
];

/**
 * Convert Firestore Timestamp, ISO string, or Date into a JS Date object.
 * @param {unknown} value
 * @returns {Date|null}
 */
export function toDate(value) {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value === "object" && typeof value.toDate === "function") {
    return value.toDate();
  }
  if (typeof value === "object" && typeof value._seconds === "number") {
    return new Date(value._seconds * 1000);
  }
  if (typeof value === "object" && typeof value.seconds === "number") {
    return new Date(value.seconds * 1000);
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * Format a date value as "Apr 24, 2026".
 * @param {unknown} value
 * @returns {string}
 */
export function formatEmployeeDate(value) {
  const date = toDate(value);
  if (!date) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Format a timestamp with date and time.
 * @param {unknown} value
 * @returns {string}
 */
export function formatEmployeeDateTime(value) {
  const date = toDate(value);
  if (!date) return "—";
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/**
 * Format a numeric salary value as USD currency.
 * @param {number|null|undefined} amount
 * @returns {string}
 */
export function formatSalary(amount) {
  if (typeof amount !== "number" || Number.isNaN(amount)) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Extract 1–2 uppercase initials from an employee name or email.
 * @param {string|null|undefined} name
 * @returns {string}
 */
export function getInitials(name) {
  if (!name || typeof name !== "string") return "?";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Compute the earliest selectable leave start date (today + 3 days) in YYYY-MM-DD format.
 * @param {Date} [now]
 * @returns {string}
 */
export function getMinLeaveDateInputValue(now = new Date()) {
  const target = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + MIN_LEAVE_NOTICE_DAYS,
  );
  const year = target.getFullYear();
  const month = String(target.getMonth() + 1).padStart(2, "0");
  const day = String(target.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Validate whether a YYYY-MM-DD or ISO date string satisfies the 3-day advance notice rule.
 * @param {string} dateValue
 * @param {Date} [now]
 * @returns {boolean}
 */
export function isValidLeaveStartDate(dateValue, now = new Date()) {
  if (!dateValue) return false;
  const parsed = parseLocalOrIsoDate(dateValue);
  if (!parsed) return false;
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const minAllowed = new Date(
    todayStart.getTime() + MIN_LEAVE_NOTICE_DAYS * 86_400_000,
  );
  return parsed.getTime() >= minAllowed.getTime();
}

/**
 * Parse a YYYY-MM-DD date input cleanly in local time (avoiding UTC off-by-one shifts).
 * @param {string} dateValue
 * @returns {Date|null}
 */
export function parseLocalOrIsoDate(dateValue) {
  if (!dateValue) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
    const [y, m, d] = dateValue.split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  return toDate(dateValue);
}

/**
 * Convert a Date or Timestamp into YYYY-MM-DD for HTML date inputs.
 * @param {unknown} value
 * @returns {string}
 */
export function toDateInputValue(value) {
  const date = toDate(value);
  if (!date) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Extract a readable message from an Axios/API error.
 * @param {unknown} error
 * @param {string} [fallback]
 * @returns {string}
 */
export function extractApiError(error, fallback = "Something went wrong") {
  return error?.response?.data?.error?.message || error?.message || fallback;
}
