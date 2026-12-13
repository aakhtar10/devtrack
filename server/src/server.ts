import { createServer } from "node:http";
import { app } from "./app.js";
import { env } from "./config/env.js";
import {
  connectDatabase,
  disconnectDatabase,
} from "./config/database.js";
import { UserModel } from "./models/user.model.js";
import { OrganizationModel } from "./models/organization.model.js";
import { MembershipModel } from "./models/membership.model.js";
import { ProjectModel } from "./models/project.model.js";
import { IssueModel } from "./models/issue.model.js";

const server = createServer(app);

let isShuttingDown = false;

const shutdown = async (
  signal: string,
  exitCode = 0
): Promise<void> => {
  if (isShuttingDown) return;

  isShuttingDown = true;

  console.log(`${signal} received. Shutting down...`);

  const timeout = setTimeout(() => {
    console.error("Graceful shutdown timed out");
    process.exit(1);
  }, 10000);

  timeout.unref();

  try {
    if (server.listening) {
      await new Promise<void>((resolve, reject) => {
        server.close((error) => {
          if (error) reject(error);
          else resolve();
        });
      });
    }

    await disconnectDatabase();

    console.log("Server shut down successfully");

    process.exitCode = exitCode;
  } catch (error) {
    console.error("Shutdown failed:", error);
    process.exitCode = 1;
  } finally {
    clearTimeout(timeout);
  }
};

const starjserver = async (): Promise<void> => {
  try {
    await connectDatabase();
    await Promise.all([
  UserModel.init(),
  OrganizationModel.init(),
  MembershipModel.init(),
   ProjectModel.init(),
  IssueModel.init(),
]);

    server.listen(env.PORT, () => {
      console.log(`DevTrack API running on port ${env.PORT}`);
      console.log(`Environment: ${env.NODE_ENV}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);

    await shutdown("Startup failure", 1);
  }
};

server.on("error", (error) => {
  console.error("HTTP server error:", error);

  void shutdown("HTTP server failure", 1);
});

process.once("SIGINT", () => {
  void shutdown("SIGINT");
});

process.once("SIGTERM", () => {
  void shutdown("SIGTERM");
});

void starjserver();