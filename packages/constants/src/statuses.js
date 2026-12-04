export const SDLC_STAGES = [
  "requirement",
  "design",
  "development",
  "testing",
  "deployment",
  "maintenance",
  "completed",
];

export const PROJECT_STATUSES = [
  "planned",
  "active",
  "on_hold",
  "cancelled",
  "completed",
];

/**
 * Four presentation-only Kanban columns grouping exact SDLC stages.
 * Underlying project documents always store one of the 7 exact SDLC_STAGES.
 */
export const KANBAN_COLUMNS = [
  {
    id: "planned",
    label: "Planned",
    stages: ["requirement", "design"],
    defaultStage: "requirement",
  },
  {
    id: "in_progress",
    label: "In Progress",
    stages: ["development", "maintenance"],
    defaultStage: "development",
  },
  {
    id: "quality_release",
    label: "Quality & Release",
    stages: ["testing", "deployment"],
    defaultStage: "testing",
  },
  {
    id: "completed",
    label: "Completed",
    stages: ["completed"],
    defaultStage: "completed",
  },
];

export const LEAD_STATUSES = [
  "new",
  "contacted",
  "proposal_sent",
  "negotiation",
  "won",
  "lost",
];

export const EMPLOYEE_STATUSES = ["pending", "active", "deactivated"];

export const LEAVE_STATUSES = ["pending", "approved", "rejected", "cancelled"];

export const INVOICE_STATUSES = ["draft", "sent", "paid", "overdue"];

export const LEAD_SOURCES = [
  "referral",
  "social_media",
  "cold_outreach",
  "employee",
  "other",
];

export const CALENDAR_EVENT_TYPES = [
  "project_deadline",
  "leave_approved",
  "lead_followup",
  "client_meeting",
  "team_meeting",
  "company_holiday",
];

export const EXPENSE_CATEGORIES = [
  "salaries",
  "software_subscriptions",
  "office_costs",
  "freelancer_payments",
  "miscellaneous",
];
