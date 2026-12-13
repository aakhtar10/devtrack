# DevTrack — Product Requirements Document (PRD)

**Version:** 2.0 — Collaborative organization MVP  
**Date:** 12 December 2026  
**Owner:** Arsalan Akhtar  
**Status:** Revised requirements baseline; implementation pending beyond the reported working backend foundation  
**Context:** Frigga Cloud Software Developer Intern — practical MERN assessment

## 1. Product overview

DevTrack is a lightweight organization-based project and issue tracker for small software development teams. Developers join a shared workspace, organize projects, create and assign issues, track priorities and progress, and view organization-level statistics.

### Problem

Development teams often distribute bugs, feature requests and task updates across chat, spreadsheets and personal notes. This produces unclear ownership, duplicated work and limited visibility into progress.

### Goal

Provide a shared, access-controlled workspace that lets developers collaborate on issues while keeping each organization's data isolated. Demonstrate full-stack engineering, multi-tenant data relationships, role-based authorization, validation, testing and independently verified Code0-assisted development.

### Target users

- Organization administrators who create workspaces and projects, invite developers and oversee progress.
- Developers who collaborate on shared projects and track assigned issues.
- A solo developer may use an organization containing only their own account.

## 2. MVP scope

| ID | Requirement | Priority |
|---|---|---|
| FR-01 | Register, log in, log out, and retrieve own profile | P0 |
| FR-02 | Create organizations, switch workspaces, invite registered developers and accept invitations | P0 |
| FR-03 | Protect organization resources using admin/member roles and active membership | P0 |
| FR-04 | Create, list, view, edit and delete shared projects | P0 |
| FR-05 | Create, list, view, edit, assign and delete issues; set status and priority | P0 |
| FR-06 | Search and filter issues | P1 |
| FR-07 | View organization dashboard statistics and recent issues | P1 |
| FR-08 | Responsive UI, loading, empty, validation and error states | P1 |

P0 = core functionality; P1 = required MVP usability and quality. All eight groups are targeted for submission.

### Explicit scope limits

Only two roles: admin and member. Invitations are in-app invitations to users who have already registered; no email delivery or invite links. No organization deletion, membership removal after acceptance, ownership transfer, role changes, comments, activity history, drag-and-drop Kanban, notifications beyond invitation visibility, attachments, password resets, email verification, real-time updates or integrations. These may be added after the assessment.

## 3. Core user journeys

1. Register or log in → empty organization dashboard → create an organization → become its administrator.
2. Administrator invites a second registered developer by email → developer sees pending invitation → accepts → selects the organization.
3. Administrator creates a shared project → developer creates an issue → assigns it to an active organization member → updates status.
4. Developer filters issues by project, status, priority or assignee → opens and edits a matching issue → sees changes reflected in shared statistics.
5. A user with multiple memberships selects a different workspace and sees only that organization's resources.
6. Administrator confirms and deletes a project → its associated issues are removed consistently.

## 4. Functional requirements and acceptance criteria

### FR-01 — Authentication

- Register with name, email and password; normalize email and enforce a unique database index.
- Validate inputs on the server and show useful form feedback.
- Store only password hashes; never return the password or hash in public API responses.
- Login uses email/password and returns a signed, time-limited JWT. Invalid credentials produce a generic authentication error.
- Logout clears client credentials. Expired or invalid tokens require a new login.
- An authenticated user may retrieve their own public profile.

**Acceptance:** Registration/login work, duplicates and invalid input fail predictably, wrong passwords fail, and the database stores a hash rather than plaintext.

### FR-02 — Organizations and membership

- Any authenticated user can create an organization with a name and optional description. Its creator receives an active admin membership atomically.
- An admin can invite an existing registered user by normalized email. Create one pending member membership for that organization/user pair; reject duplicate pending or active memberships.
- A user can list invitations addressed to their own account, accept a pending invitation, or decline it (removing the pending membership). An administrator may cancel a pending invitation.
- A pending membership grants no access. Acceptance changes it to active.
- Users can list active organizations and switch between them. The organization name and active member roster are visible to active members.
- Organizations have one initial admin in this MVP; role changes and membership removal after acceptance are deferred.

**Acceptance:** Two registered accounts can share a workspace after the invited account accepts. An invitation cannot be accepted by another account. A pending invite does not grant access, and a duplicate invite cannot create duplicate memberships.

### FR-03 — Authorization

| Action | Admin | Member |
|---|---|---|
| View organization / active members | Yes | Yes |
| Update organization details | Yes | No |
| Invite registered users / cancel pending invitations | Yes | No |
| View shared projects | Yes | Yes |
| Create, edit, delete projects | Yes | No |
| View, create, edit, assign issues | Yes | Yes |
| Delete an issue | Any issue | Own created issues only |
| View dashboard and use search/filter | Yes | Yes |

- Public endpoints: registration, login and health.
- All other endpoints require a verified JWT. Organization resources additionally require active membership.
- Derive user identity from the authenticated token; look up membership and role on the server for each scoped operation. Do not trust identity, role, or ownership sent by the client.
- Constrain every project query to the organization in the route. Constrain issue operations to projects in that organization. Validate any assignee is an active member of the same organization.
- Return 401 for missing/invalid authentication, 403 for insufficient permissions within an accessible organization, and 404 for missing resources or inaccessible organizations/cross-organization resource IDs where appropriate.

**Acceptance:** An ordinary member cannot create/delete a project, pending/non-members cannot access workspace data, and members of organization A cannot read/update/delete organization B resources even if they know their IDs.

### FR-04 — Projects

- Admin creates a project with required name (2–100 characters) and optional description (up to 1,000 characters).
- All active members can list, view and read its issues.
- Admin can update project details and delete a project after confirmation.
- Project belongs to one organization permanently; moving projects between organizations is excluded.
- Deleting a project also removes its issues consistently; design the deletion and issue creation workflows to prevent orphaned issues, including concurrent operations.

**Acceptance:** Admin can perform CRUD, member can read but cannot create/edit/delete projects; invalid/foreign IDs are rejected; deletion removes related issues.

### FR-05 — Issues

- Required title, required project, optional description, optional assignee, status and priority.
- Creator comes from the authenticated account; assignment is optional and can be cleared.
- Active members can create and edit issues within shared projects, including assignment to active members of that organization.
- Admin can delete any issue; members can delete only issues they created. Confirm deletions in UI.
- Project and creator references cannot be changed after creation. An issue can be reopened.

| Field | Stored values | Default |
|---|---|---|
| Status | open, in_progress, done | open |
| Priority | low, medium, high, urgent | medium |
| Assignee | User ObjectId or null | null |

**Acceptance:** Issue CRUD and assignment persist; invalid status/priority and invalid or cross-organization assignees are rejected; all authorized users see the updated issue.

### FR-06 — Search and filtering

- Case-insensitive title/description search.
- Filter by project, status, priority and assignee (including unassigned where practical).
- Combine filters and search; provide clear-filters and empty-results states.
- Never return issues belonging to another organization.

**Acceptance:** Each filter and combined search return correct results; clearing filters restores the default list.

### FR-07 — Dashboard

For the selected organization show total projects, total issues, Open, In Progress, Done, and up to five recently updated issues. Include a My Issues shortcut/filter for the authenticated user. Update statistics after mutations and show zero counts for empty workspaces.

**Acceptance:** Counts and recent items match authorized organization data; updates are visible after refetch and no cross-organization records appear.

### FR-08 — User experience

Required screens: Register, Login, Organization selector/onboarding, Invitations, Dashboard, Projects, Project Details, Issues, Issue Details/edit dialog, Members/invite dialog.

Use an original developer-tool aesthetic (dark neutral backgrounds, restrained emerald accent, readable typography). Provide accessible responsive navigation and forms, status/priority badges, loading and empty states, human-readable errors, and destructive-action confirmation. Hide unavailable actions based on role for usability, but enforce security in the backend.

**Acceptance:** Two-user collaboration and core workflows are usable on desktop and mobile; errors are clear; disabled actions are not the sole authorization control.

## 5. Database model

Five Mongoose collections:

| Collection | Fields | Key constraints |
|---|---|---|
| User | _id, name, email, passwordHash, createdAt, updatedAt | Unique normalized email; passwordHash excluded from ordinary queries |
| Organization | _id, name, description, createdBy, createdAt, updatedAt | createdBy references User; immutable creator |
| Membership | _id, organization, user, role, status, invitedBy, createdAt, updatedAt | Unique (organization, user); role admin/member; status pending/active; invitedBy optionally references User |
| Project | _id, organization, name, description, createdBy, createdAt, updatedAt | organization references Organization; createdBy references User; immutable organization |
| Issue | _id, project, title, description, createdBy, assignee, status, priority, createdAt, updatedAt | project references Project; createdBy/assignee reference User; project/creator immutable; assignee nullable |

### Relationships

- Users and organizations have a many-to-many relationship through Membership.
- Organization has many projects, each project belongs to one organization.
- Project has many issues, each issue belongs to one project.
- An issue has one creator and zero or one assignee. The assignee must be an active member of its parent project's organization.

### Indexes and integrity

- User: unique email.
- Membership: unique compound (organization, user), plus (user, status) for invitations/workspace list.
- Project: (organization, updatedAt).
- Issue: (project, updatedAt), optionally (project, status, priority) and (project, assignee) if supported by query patterns.
- Ensure organization creation and initial admin membership succeed together. For project deletion and issue creation, use a consistent transaction/concurrency control design; Mongoose references alone do not enforce referential integrity.
- Acquire/modify a shared project record when coordinating concurrent issue creation and project deletion, or use another verified design preventing orphan creation. Test the chosen strategy with isolated data.

## 6. REST API contract

All organization endpoints require active membership except organization creation, invitation listing/acceptance/decline (authorized to the invited account), and listing the user's own organizations.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/health | API/database readiness |
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Authenticate |
| GET | /api/auth/me | Own public profile |
| POST | /api/organizations | Create organization + admin membership |
| GET | /api/organizations | List active organizations |
| GET | /api/organizations/:orgId | View organization |
| PATCH | /api/organizations/:orgId | Update organization details (admin) |
| GET | /api/organizations/:orgId/members | List active members |
| POST | /api/organizations/:orgId/invitations | Invite registered user by email (admin) |
| GET | /api/organizations/:orgId/invitations | List pending invitations (admin) |
| DELETE | /api/organizations/:orgId/invitations/:membershipId | Cancel pending invitation (admin) |
| GET | /api/invitations | List own pending invitations |
| POST | /api/invitations/:membershipId/accept | Accept own invitation |
| DELETE | /api/invitations/:membershipId | Decline own pending invitation |
| GET | /api/organizations/:orgId/projects | List shared projects |
| POST | /api/organizations/:orgId/projects | Create project (admin) |
| GET | /api/organizations/:orgId/projects/:projectId | View project |
| PATCH | /api/organizations/:orgId/projects/:projectId | Update project (admin) |
| DELETE | /api/organizations/:orgId/projects/:projectId | Delete project and issues (admin) |
| GET | /api/organizations/:orgId/issues | List/search/filter scoped issues |
| POST | /api/organizations/:orgId/issues | Create issue using projectId |
| GET | /api/organizations/:orgId/issues/:issueId | View issue |
| PATCH | /api/organizations/:orgId/issues/:issueId | Update issue |
| DELETE | /api/organizations/:orgId/issues/:issueId | Delete issue (admin or creator) |
| GET | /api/organizations/:orgId/dashboard/stats | Organization statistics |

Query parameters for issues: search, projectId, status, priority, assigneeId.

Consistent responses: `{ success, message, data }`; validation errors may contain `errors`. 201 for creation; 200 for success with response; 400 for invalid input; 401 for missing/invalid token; 403 for insufficient role; 404 for missing/inaccessible resource; 409 for duplicate membership/email; 500 for unexpected errors; 503 for unavailable database health.

## 7. Architecture and non-functional requirements

- MERN required: React + Vite + TypeScript; Node.js + Express + TypeScript; MongoDB Atlas + Mongoose.
- Frontend: Tailwind CSS, React Router, TanStack Query, Axios, Lucide React.
- Backend: layered routes → authentication/membership/validation middleware → controllers → services → models; Zod, JWT and bcryptjs.
- Retain existing environment configuration, error middleware, health endpoint and separation of app.ts/server.ts.
- Use pnpm and lockfiles. Strict TypeScript, meaningful Git commits and readable modules.
- Use validated environment variables and never publish secrets. Choose and document client token storage and session limitations before integration.
- Scope every query and cache key to its organization; invalidate organization-scoped data on mutation and clear sensitive cached data on logout/account change.
- Avoid unnecessary database calls; use relevant indexes and manageable list sizes.
- Validate ObjectIds, inputs, roles, enum values and references; handle duplicate keys and unexpected errors.
- Responsive accessible UI with visible focus and no color-only status cues.

## 8. Testing and definition of done

| Area | Required verification |
|---|---|
| Foundation | Typecheck/build, API health, 404/error handling |
| Authentication | Register/login success and failure; duplicate email; invalid/expired/missing token; no password hash exposure |
| Organization | Create with admin membership; user sees only active organizations; update restricted to admin |
| Invitations | Invite registered user, reject duplicate, accept/decline own only, cancel pending as admin; pending cannot access |
| Role access | Admin project CRUD; member read-only projects; issue create/update/assign; creator/admin delete rules |
| Tenant isolation | Three accounts across two organizations; reject cross-organization read/update/delete/assignment and dashboard leakage |
| Data integrity | Invalid IDs/enums; project deletion removes issues; concurrent creation/deletion scenario |
| Search/dashboard | Combined filters, assignee/My Issues, empty state, correct counts and recent issues |
| Frontend | Two-user collaboration, workspace switching, login/logout, mobile, loading/error states |

Test with Postman and meaningful Vitest/Supertest integration tests against isolated test data. A feature is done when acceptance criteria and relevant tests pass and limitations are recorded.

## 9. Code0 evidence (mandatory)

Record 3–5 genuine activities with prompt, assistance, independent verification, decision/changes and observed outcome. Proposed activities:

1. Architecture and dependency review.
2. Organization/Membership/Project/Issue model and index review.
3. Tenant isolation and permissions review.
4. Debug a real failing test or implementation issue.
5. Review integration tests and validation gaps.

Use the actual Code0 tool; do not invent usage. Save non-sensitive evidence and independently execute tests.

## 10. Delivery milestones

| Phase | Deliverable | Status |
|---|---|---|
| 0 | Repo, tools, Vite, Atlas | Reported complete |
| 1 | Express/backend foundation | Server reported running; remaining checks to verify |
| 2 | Revised PRD and five database models | PRD revised; User model provided, other models to implement/revise |
| 3 | Authentication and authorization | Planned |
| 4 | Organizations, invitations, projects, issues, dashboard APIs | Planned |
| 5 | React frontend and API integration | Planned |
| 6 | Testing, Code0 evidence, README, screenshots/demo | Planned; test throughout |
| 7 | Public GitHub submission; deployment if feasible | Planned |

Deadline: 14 December 2026, 11:10 AM IST, assuming the email timestamp of 11 December at 11:10 AM is the local receipt time. Prioritize core collaboration and tenant isolation; avoid optional scope expansion. Target working MVP by 13 December.

## 11. Submission requirements

Public GitHub repository with meaningful commits, reproducible setup/run instructions, features, architecture, screenshots or demo, testing, known limitations and 3–5 verified Code0 activities. Demonstrate the admin/member workflow using two accounts. Deployment is optional if not feasible within the deadline.

Assessment weighting: technical implementation 25%; code quality 20%; problem solving 15%; AI usage 15%; functionality/testing 10%; repository/docs 10%; independent understanding 5%.

## 12. Revision decisions

Version 2.0 replaces single-owner projects with multi-user organization workspaces. The existing User schema and backend foundation are retained. Replace the earlier Project.owner field with organization and createdBy references before implementing project routes. Membership is the source of authorization; creator IDs are audit/ownership references, not a substitute for membership checks. Existing Project records, if any, need an explicit migration plan; do not silently delete them. No such existing data has been verified.

The organization invitation mechanism, role matrix, and scope limits above are implementation decisions chosen to keep the collaborative MVP achievable. The PRD defines intended behavior and does not assert that the new features have already been built.
