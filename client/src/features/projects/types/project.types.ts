export interface Project {
  id: string;
  name: string;
  description: string;
  organizationId: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectInput {
  name: string;
  description?: string;
}

export interface UpdateProjectInput {
  name?: string;
  description?: string;
}

export interface DeleteProjectResponse {
  id: string;
  deletedIssues: number;
}