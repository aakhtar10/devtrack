import { ProjectModel } from "../models/project.model.js";
import { IssueModel } from "../models/issue.model.js";
import { MembershipModel } from "../models/membership.model.js";

type IssueStatusCount = {
  _id: "open" | "in_progress" | "done";
  count: number;
};

export async function getDashboardStats(
  organizationId: string
) {
  const [projects, totalMembers] = await Promise.all([
    ProjectModel.find({
      organization: organizationId,
    })
      .select("_id")
      .lean(),

    MembershipModel.countDocuments({
      organization: organizationId,
      status: "active",
    }),
  ]);

  const projectIds = projects.map((project) => project._id);

  const issueStats = await IssueModel.aggregate<IssueStatusCount>([
    {
      $match: {
        project: {
          $in: projectIds,
        },
      },
    },
    {
      $group: {
        _id: "$status",
        count: {
          $sum: 1,
        },
      },
    },
  ]);

  const statusCounts = {
    open: 0,
    in_progress: 0,
    done: 0,
  };

  for (const stat of issueStats) {
    statusCounts[stat._id] = stat.count;
  }

  const totalIssues =
    statusCounts.open +
    statusCounts.in_progress +
    statusCounts.done;

  return {
    totalProjects: projects.length,
    totalMembers,
    totalIssues,
    openIssues: statusCounts.open,
    inProgressIssues: statusCounts.in_progress,
    completedIssues: statusCounts.done,
  };
}