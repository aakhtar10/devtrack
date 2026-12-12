import mongoose, { type Types } from "mongoose";

import { ProjectModel } from "../models/project.model.js";
import { IssueModel } from "../models/issue.model.js";
import { AppError } from "../utils/app-error.js";

import type {
  CreateProjectInput,
  UpdateProjectInput,
} from "../validators/project.validator.js";

const toPublicProject = (project: {
  _id: Types.ObjectId;
  name: string;
  description?: string | null;
  organization: Types.ObjectId;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}) => ({
  id: project._id.toString(),
  name: project.name,
  description: project.description ?? "",
  organizationId: project.organization.toString(),
  createdBy: project.createdBy.toString(),
  createdAt: project.createdAt,
  updatedAt: project.updatedAt,
});

// Create project
export const createProject = async (
  organizationId: string,
  userId: string,
  input: CreateProjectInput
) => {
  const project = await ProjectModel.create({
    name: input.name,
    description: input.description,
    organization: organizationId,
    createdBy: userId,
  });

  return toPublicProject(project);
};

// List organization projects
export const listProjects = async (
  organizationId: string
) => {
  const projects = await ProjectModel.find({
    organization: organizationId,
  }).sort({ updatedAt: -1 });

  return projects.map(toPublicProject);
};

// Retrieve project
export const getProject = async (
  organizationId: string,
  projectId: string
) => {
  const project = await ProjectModel.findOne({
    _id: projectId,
    organization: organizationId,
  });

  if (!project) {
    throw new AppError("Project not found", 404);
  }

  return toPublicProject(project);
};

// Update project
export const updateProject = async (
  organizationId: string,
  projectId: string,
  input: UpdateProjectInput
) => {
  const project = await ProjectModel.findOneAndUpdate(
    {
      _id: projectId,
      organization: organizationId,
    },
    {
      $set: input,
    },
    {
      returnDocument: "after",
      runValidators: true,
    }
  );

  if (!project) {
    throw new AppError("Project not found", 404);
  }

  return toPublicProject(project);
};

// Delete project and associated issues
export const deleteProject = async (
  organizationId: string,
  projectId: string
) => {
  return mongoose.connection.transaction(async (session) => {
    const project = await ProjectModel.findOneAndDelete(
      {
        _id: projectId,
        organization: organizationId,
      },
      { session }
    );

    if (!project) {
      throw new AppError("Project not found", 404);
    }

    const result = await IssueModel.deleteMany(
      {
        project: project._id,
      },
      { session }
    );

    return {
      id: project._id.toString(),
      deletedIssues: result.deletedCount,
    };
  });
};