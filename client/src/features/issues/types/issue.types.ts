// Issue status constants
export const ISSUE_STATUSES = [
  "open",
  "in_progress",
  "done",
] as const;

// Issue priority constants
export const ISSUE_PRIORITIES = [
  "low",
  "medium",
  "high",
  "urgent",
] as const;

// Derive types from constants
export type IssueStatus = (typeof ISSUE_STATUSES)[number];

export type IssuePriority = (typeof ISSUE_PRIORITIES)[number];

// Issue entity
export interface Issue {
  id: string;
  title: string;
  description: string;
  projectId: string;
  createdBy: string;
  assigneeId: string | null;
  status: IssueStatus;
  priority: IssuePriority;
  createdAt: string;
  updatedAt: string;
}

// Create issue payload
export interface CreateIssueInput {
  projectId: string;
  title: string;
  description?: string;
  status?: IssueStatus;
  priority?: IssuePriority;
  assigneeId?: string | null;
}

// Update issue payload
export interface UpdateIssueInput {
  title?: string;
  description?: string;
  status?: IssueStatus;
  priority?: IssuePriority;
  assigneeId?: string | null;
}

// Issue search and filters
export interface IssueFilters {
  search?: string;
  projectId?: string;
  status?: IssueStatus;
  priority?: IssuePriority;
  assigneeId?: string;
}

// Delete issue response
export interface DeleteIssueResponse {
  id: string;
}

// Frontend display preferences
export type IssueViewMode = "table" | "kanban";