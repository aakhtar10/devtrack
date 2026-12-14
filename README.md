# DevTrack

DevTrack helps small development teams track bugs and tasks across projects. Each organization has its own members, projects, issue board and dashboard. A developer can belong to several organizations and hold a different role in each.

[Live app](https://devtrack-beryl.vercel.app/) · [Swagger API docs](https://devtrack-a2pm.onrender.com/api/docs/) · [API health](https://devtrack-a2pm.onrender.com/api/health)

## Features

- **Admins** manage organization settings, invite registered users and create, edit or delete projects.
- **Team members** create and assign issues, set priorities and update status from the issue list or Kanban board.
- **The dashboard** shows issue counts by status, completion percentage and recent issues for the selected organization.

## Architecture

The React and TypeScript client uses Vite, Tailwind CSS, shadcn/ui and TanStack Query. The Express API validates input with Zod and uses Mongoose to store data in MongoDB Atlas. Both applications live in this repository: `client/` deploys to Vercel and `server/` to Render.

Membership links a user to an organization and stores their role. Keeping roles on memberships rather than users lets the same person manage one workspace and contribute to another. The API checks membership and permissions on organization routes.

## Run locally

From the repository root, use Node.js, npm, pnpm and a MongoDB Atlas database. Allow your development IP in Atlas and use a database user with read/write access.

**1. Create `server/.env`** and replace the two placeholders. Keep secrets out of Git.

```dotenv
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173
MONGODB_URI=<your MongoDB Atlas connection string with database name>
JWT_SECRET=<your randomly generated secret>
```

Generate a secret with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.

**2. Create `client/.env`:**

```dotenv
VITE_API_URL=http://localhost:5000/api
```

**3. Start the API** in one terminal:

```sh
cd server
pnpm install
pnpm dev
```

**4. Start the client** in another terminal from the repository root:

```sh
cd client
npm install
npm run dev
```

Open [DevTrack](http://localhost:5173). The [health endpoint](http://localhost:5000/api/health) should report `database: "connected"`.

## Backend testing

From the repository root, run these checks after installing dependencies:

```sh
pnpm --dir server test:unit
pnpm --dir server run typecheck
```

The Vitest unit runner selects only `tests/unit/**/*.test.ts`, uses dummy environment values and skips MongoDB setup. No Atlas credentials are needed for these checks.

| Check | Latest result |
| --- | --- |
| Unit suite | Code0 reported **34 tests passed across 5 files**. |
| TypeScript | Code0 reported a successful type check. |
| Independent local run | All 5 starter tests passed in 1.03 seconds, covering registration, organizations, projects and issues. |
| Integration suite (`pnpm --dir server test`) | Blocked on Windows: `mongod.exe` failed to start with `spawn UNKNOWN`. No integration tests ran. |

## Two-account demo and manual checks

1. Register two accounts in separate browser profiles. With the first account, create an organization and a project.
2. Invite the second account by email. Open **Invitations** in the second profile and accept. Invitations are handled in-app.
3. As the member, create an issue and assign it to a teammate. Move it to Done, then refresh the admin dashboard and check the completion count.
4. Create a separate organization with the first account only. Confirm the second account cannot open its projects using a copied URL.
5. Log out, log back in and refresh. The signed-in session should persist until logout or expiry.

For build checks, run `pnpm typecheck` and `pnpm build` in `server/`, then `npm run build` in `client/`.

## Known limitations

- Invitations require an existing DevTrack account.
- The deployed client and API use different sites. A login followed by a `401` from `/api/auth/me` has been observed. The production session fix still needs verification. Use the local setup above to test without cross-site cookies.

## Code0 development log

The first two reviews were read-only. The third activity added a separate unit test runner.

### Review 1 — Backend setup

> Review the existing project structure, dependencies and TypeScript configuration.

- **Development scripts.** Code0 flagged missing server scripts. Running `pnpm dev` reproduced the missing-command error. After adding the script, the command launched `tsx watch src/server.ts`. MongoDB connectivity was a separate startup issue.
- **Server lifecycle.** Code0 recommended separating Express configuration from startup and shutdown. The implementation follows that split: `app.ts` registers routes and error handlers, while `server.ts` connects to MongoDB before listening. The startup logs confirmed that a failed connection triggered shutdown before a port opened.

### Review 2 — Data model and access control

> Identify potential cross-organization data leakage and authorization vulnerabilities.

- **Organization access.** Code0 recommended authenticating before mounting protected routes. Reviewing the router exposed a project mount above authentication and a duplicate path spelled `projecjs`. After correcting the routing, the project endpoint worked. A successful request alone does not prove tenant isolation; the two-account check above covers that separately.
- **Session identity.** Code0 recommended deriving the current user from a verified token. The middleware passes the verified user ID to `/auth/me`. During browser testing, login returned `200` but `/auth/me` returned `401`. Comparing the controllers showed that registration set a cookie while login did not. The proposed fix is to set the same cookie on login and repeat the refresh test.

### Activity 3 — Isolating unit tests

> Implement a separate, lightweight backend unit testing suite for my existing DevTrack Express TypeScript application.

The integration setup failed before Vitest could run any assertions. Code0 added `vitest.unit.config.ts` and starter validation tests so the unit suite could run without launching MongoDB. I kept the replica-set tests separate and independently ran `pnpm test:unit` to verify the five starter cases. The expanded suite results above come from Code0, not a second independent run.
