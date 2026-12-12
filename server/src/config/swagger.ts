const response = (description: string, schema: string) => ({
  description,
  content: {
    "application/json": {
      schema: {
        $ref: `#/components/schemas/${schema}`,
      },
    },
  },
});

const requestBody = (schema: string) => ({
  required: true,
  content: {
    "application/json": {
      schema: {
        $ref: `#/components/schemas/${schema}`,
      },
    },
  },
});
const organizationIdParam = {
  name: "orgId",
  in: "path",
  required: true,
  description: "Organization MongoDB ObjectId",
  schema: {
    type: "string",
    pattern: "^[a-fA-F0-9]{24}$",
    example: "675a12345678901234567890",
  },
};

const membershipIdParam = {
  name: "membershipId",
  in: "path",
  required: true,
  description: "Membership MongoDB ObjectId",
  schema: {
    type: "string",
    pattern: "^[a-fA-F0-9]{24}$",
  },
};

const membershipAuthErrors = {
  "401": response("Unauthorized", "ErrorResponse"),
  "500": response("Internal server error", "ErrorResponse"),
};

const membershipScopedErrors = {
  ...membershipAuthErrors,
  "400": response("Invalid input", "ErrorResponse"),
  "404": response("Resource not found", "ErrorResponse"),
};

const membershipAdminErrors = {
  ...membershipScopedErrors,
  "403": response("Admin access required", "ErrorResponse"),
};

const projectIdParam = {
  name: "projectId",
  in: "path",
  required: true,
  description: "Project MongoDB ObjectId",
  schema: {
    type: "string",
    pattern: "^[a-fA-F0-9]{24}$",
  },
};

const projectErrors = {
  "400": response("Invalid input", "ErrorResponse"),
  "401": response("Unauthorized", "ErrorResponse"),
  "404": response("Resource not found", "ErrorResponse"),
  "500": response("Internal server error", "ErrorResponse"),
};

const projectAdminErrors = {
  ...projectErrors,
  "403": response("Admin access required", "ErrorResponse"),
};
export const swaggerDocument = {
  openapi: "3.0.3",

  info: {
    title: "DevTrack API",
    version: "1.0.0",
    description:
      "REST API for a collaborative project and issue tracking platform.",
    contact: {
      name: "Arsalan Akhtar",
    },
  },

  servers: [
    {
      url: "/api",
      description: "DevTrack API Server",
    },
  ],

  tags: [
    { name: "Health", description: "Application health" },
    { name: "Authentication", description: "User authentication" },
    { name: "Organizations", description: "Organization management" },
    { name: "Memberships", description: "Members and invitations" },
    { name: "Projects", description: "Project management" },
    { name: "Issues", description: "Issue management" },
    { name: "Dashboard", description: "Organization statistics" },
  ],

  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },

    schemas: {
      RegisterInput: {
        type: "object",
        required: ["name", "email", "password"],
        additionalProperties: false,
        properties: {
          name: {
            type: "string",
            minLength: 2,
            maxLength: 50,
            example: "Arsalan Akhtar",
          },
          email: {
            type: "string",
            format: "email",
            maxLength: 254,
            example: "arsalan@example.com",
          },
          password: {
            type: "string",
            format: "password",
            minLength: 15,
            description: "Maximum 72 UTF-8 bytes",
            example: "example-long-password",
          },
        },
      },

      LoginInput: {
        type: "object",
        required: ["email", "password"],
        additionalProperties: false,
        properties: {
          email: {
            type: "string",
            format: "email",
            example: "arsalan@example.com",
          },
          password: {
            type: "string",
            format: "password",
            description: "Maximum 72 UTF-8 bytes",
            example: "example-long-password",
          },
        },
      },

      User: {
        type: "object",
        properties: {
          id: {
            type: "string",
            example: "675a12345678901234567890",
          },
          name: {
            type: "string",
            example: "Arsalan Akhtar",
          },
          email: {
            type: "string",
            format: "email",
            example: "arsalan@example.com",
          },
        },
      },

      AuthResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          message: { type: "string" },
          data: {
            type: "object",
            properties: {
              user: {
                $ref: "#/components/schemas/User",
              },
              token: {
                type: "string",
                example: "generated_jwt_token",
              },
            },
          },
        },
      },

      UserResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          message: { type: "string" },
          data: {
            $ref: "#/components/schemas/User",
          },
        },
      },

      ErrorResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string" },
          errors: {
            type: "array",
            items: {
              type: "object",
              properties: {
                field: { type: "string" },
                message: { type: "string" },
              },
            },
          },
        },
      },

      HealthResponse: {
        type: "object",
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: {
            type: "object",
            properties: {
              database: {
                type: "string",
                enum: ["connected", "disconnected"],
              },
              uptime: {
                type: "number",
              },
              timestamp: {
                type: "string",
                format: "date-time",
              },
            },
          },
        },
      },
    CreateOrganizationInput: {
  type: "object",
  required: ["name"],
  additionalProperties: false,
  properties: {
    name: {
      type: "string",
      minLength: 2,
      maxLength: 100,
      example: "DevStudio",
    },
    description: {
      type: "string",
      maxLength: 1000,
      example: "Software development team",
    },
  },
},

UpdateOrganizationInput: {
  type: "object",
  minProperties: 1,
  additionalProperties: false,
  properties: {
    name: {
      type: "string",
      minLength: 2,
      maxLength: 100,
    },
    description: {
      type: "string",
      maxLength: 1000,
    },
  },
},

Organization: {
  type: "object",
  properties: {
    id: { type: "string" },
    name: { type: "string" },
    description: { type: "string" },
    createdBy: { type: "string" },
    role: {
      type: "string",
      enum: ["admin", "member"],
    },
    createdAt: {
      type: "string",
      format: "date-time",
    },
    updatedAt: {
      type: "string",
      format: "date-time",
    },
  },
},

OrganizationResponse: {
  type: "object",
  properties: {
    success: { type: "boolean" },
    message: { type: "string" },
    data: {
      $ref: "#/components/schemas/Organization",
    },
  },
},

OrganizationListResponse: {
  type: "object",
  properties: {
    success: { type: "boolean" },
    message: { type: "string" },
    data: {
      type: "array",
      items: {
        $ref: "#/components/schemas/Organization",
      },
    },
  },
},
InviteMemberInput: {
  type: "object",
  required: ["email"],
  additionalProperties: false,
  properties: {
    email: {
      type: "string",
      format: "email",
      maxLength: 254,
      example: "developer@example.com",
    },
  },
},

Membership: {
  type: "object",
  properties: {
    id: { type: "string" },
    organizationId: {
      type: "string",
      nullable: true,
    },
    userId: {
      type: "string",
      nullable: true,
    },
    role: {
      type: "string",
      enum: ["admin", "member"],
    },
    status: {
      type: "string",
      enum: ["pending", "active"],
    },
    invitedBy: {
      type: "string",
      nullable: true,
    },
    user: {
      type: "object",
      nullable: true,
      properties: {
        id: { type: "string" },
        name: { type: "string" },
        email: {
          type: "string",
          format: "email",
        },
      },
    },
    organization: {
      type: "object",
      nullable: true,
      properties: {
        id: { type: "string" },
        name: { type: "string" },
        description: { type: "string" },
      },
    },
    createdAt: {
      type: "string",
      format: "date-time",
    },
    updatedAt: {
      type: "string",
      format: "date-time",
    },
  },
},

MembershipResponse: {
  type: "object",
  properties: {
    success: { type: "boolean" },
    message: { type: "string" },
    data: {
      $ref: "#/components/schemas/Membership",
    },
  },
},

MembershipListResponse: {
  type: "object",
  properties: {
    success: { type: "boolean" },
    message: { type: "string" },
    data: {
      type: "array",
      items: {
        $ref: "#/components/schemas/Membership",
      },
    },
  },
},

MembershipDeletionResponse: {
  type: "object",
  properties: {
    success: { type: "boolean" },
    message: { type: "string" },
    data: {
      type: "object",
      properties: {
        id: { type: "string" },
      },
    },
  },
},
CreateProjectInput: {
  type: "object",
  required: ["name"],
  additionalProperties: false,
  properties: {
    name: {
      type: "string",
      minLength: 2,
      maxLength: 100,
      example: "Backend API",
    },
    description: {
      type: "string",
      maxLength: 1000,
      example: "DevTrack backend development",
    },
  },
},

UpdateProjectInput: {
  type: "object",
  minProperties: 1,
  additionalProperties: false,
  properties: {
    name: {
      type: "string",
      minLength: 2,
      maxLength: 100,
    },
    description: {
      type: "string",
      maxLength: 1000,
    },
  },
},

Project: {
  type: "object",
  properties: {
    id: { type: "string" },
    name: { type: "string" },
    description: { type: "string" },
    organizationId: { type: "string" },
    createdBy: { type: "string" },
    createdAt: {
      type: "string",
      format: "date-time",
    },
    updatedAt: {
      type: "string",
      format: "date-time",
    },
  },
},

ProjectResponse: {
  type: "object",
  properties: {
    success: { type: "boolean" },
    message: { type: "string" },
    data: {
      $ref: "#/components/schemas/Project",
    },
  },
},

ProjectListResponse: {
  type: "object",
  properties: {
    success: { type: "boolean" },
    message: { type: "string" },
    data: {
      type: "array",
      items: {
        $ref: "#/components/schemas/Project",
      },
    },
  },
},

ProjectDeletionResponse: {
  type: "object",
  properties: {
    success: { type: "boolean" },
    message: { type: "string" },
    data: {
      type: "object",
      properties: {
        id: { type: "string" },
        deletedIssues: {
          type: "integer",
          minimum: 0,
          example: 3,
        },
      },
    },
  },
},
    },
  },

  paths: {
    "/health": {
      get: {
        tags: ["Health"],
        summary: "Check API and database health",
        responses: {
          "200": response("API is healthy", "HealthResponse"),
          "503": response("Database unavailable", "HealthResponse"),
        },
      },
    },

    "/auth/register": {
      post: {
        tags: ["Authentication"],
        summary: "Register a new user",
        requestBody: requestBody("RegisterInput"),
        responses: {
          "201": response("Registration successful", "AuthResponse"),
          "400": response("Validation failed", "ErrorResponse"),
          "409": response("Email already registered", "ErrorResponse"),
          "500": response("Internal server error", "ErrorResponse"),
        },
      },
    },

    "/auth/login": {
      post: {
        tags: ["Authentication"],
        summary: "Authenticate an existing user",
        requestBody: requestBody("LoginInput"),
        responses: {
          "200": response("Login successful", "AuthResponse"),
          "400": response("Validation failed", "ErrorResponse"),
          "401": response("Invalid credentials", "ErrorResponse"),
          "500": response("Internal server error", "ErrorResponse"),
        },
      },
    },

    "/auth/me": {
      get: {
        tags: ["Authentication"],
        summary: "Retrieve authenticated user profile",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": response("User profile retrieved", "UserResponse"),
          "401": response("Unauthorized", "ErrorResponse"),
          "500": response("Internal server error", "ErrorResponse"),
        },
      },
    },
    "/organizations": {
  post: {
    tags: ["Organizations"],
    summary: "Create a new organization",
    description: "The creator becomes an active administrator.",
    security: [{ bearerAuth: [] }],
    requestBody: requestBody("CreateOrganizationInput"),
    responses: {
      "201": response(
        "Organization created",
        "OrganizationResponse"
      ),
      "400": response("Validation failed", "ErrorResponse"),
      "401": response("Unauthorized", "ErrorResponse"),
      "500": response("Internal server error", "ErrorResponse"),
    },
  },

  get: {
    tags: ["Organizations"],
    summary: "List my active organizations",
    security: [{ bearerAuth: [] }],
    responses: {
      "200": response(
        "Organizations retrieved",
        "OrganizationListResponse"
      ),
      "401": response("Unauthorized", "ErrorResponse"),
      "500": response("Internal server error", "ErrorResponse"),
    },
  },
},

"/organizations/{orgId}": {
  parameters: [organizationIdParam],

  get: {
    tags: ["Organizations"],
    summary: "Get organization details",
    security: [{ bearerAuth: [] }],
    responses: {
      "200": response(
        "Organization retrieved",
        "OrganizationResponse"
      ),
      "400": response("Invalid organization ID", "ErrorResponse"),
      "401": response("Unauthorized", "ErrorResponse"),
      "404": response("Organization not found", "ErrorResponse"),
      "500": response("Internal server error", "ErrorResponse"),
    },
  },

  patch: {
    tags: ["Organizations"],
    summary: "Update organization details",
    description: "Requires an active admin membership.",
    security: [{ bearerAuth: [] }],
    requestBody: requestBody("UpdateOrganizationInput"),
    responses: {
      "200": response(
        "Organization updated",
        "OrganizationResponse"
      ),
      "400": response("Validation failed", "ErrorResponse"),
      "401": response("Unauthorized", "ErrorResponse"),
      "403": response("Admin access required", "ErrorResponse"),
      "404": response("Organization not found", "ErrorResponse"),
      "500": response("Internal server error", "ErrorResponse"),
    },
  },
},
"/organizations/{orgId}/members": {
  parameters: [organizationIdParam],

  get: {
    tags: ["Memberships"],
    summary: "List active organization members",
    security: [{ bearerAuth: [] }],
    responses: {
      "200": response(
        "Members retrieved",
        "MembershipListResponse"
      ),
      ...membershipScopedErrors,
    },
  },
},

"/organizations/{orgId}/invitations": {
  parameters: [organizationIdParam],

  post: {
    tags: ["Memberships"],
    summary: "Invite a registered developer",
    description: "Requires an administrator membership.",
    security: [{ bearerAuth: [] }],
    requestBody: requestBody("InviteMemberInput"),
    responses: {
      "201": response(
        "Invitation sent",
        "MembershipResponse"
      ),
      "409": response(
        "Membership already exists",
        "ErrorResponse"
      ),
      ...membershipAdminErrors,
    },
  },

  get: {
    tags: ["Memberships"],
    summary: "List pending organization invitations",
    description: "Requires administrator access.",
    security: [{ bearerAuth: [] }],
    responses: {
      "200": response(
        "Invitations retrieved",
        "MembershipListResponse"
      ),
      ...membershipAdminErrors,
    },
  },
},

"/organizations/{orgId}/invitations/{membershipId}": {
  parameters: [
    organizationIdParam,
    membershipIdParam,
  ],

  delete: {
    tags: ["Memberships"],
    summary: "Cancel a pending invitation",
    security: [{ bearerAuth: [] }],
    responses: {
      "200": response(
        "Invitation cancelled",
        "MembershipDeletionResponse"
      ),
      ...membershipAdminErrors,
    },
  },
},
"/invitations": {
  get: {
    tags: ["Memberships"],
    summary: "List my pending invitations",
    security: [{ bearerAuth: [] }],
    responses: {
      "200": response(
        "Invitations retrieved",
        "MembershipListResponse"
      ),
      ...membershipAuthErrors,
    },
  },
},

"/invitations/{membershipId}/accept": {
  parameters: [membershipIdParam],

  post: {
    tags: ["Memberships"],
    summary: "Accept an invitation",
    description: "Only the invited recipient can accept.",
    security: [{ bearerAuth: [] }],
    responses: {
      "200": response(
        "Invitation accepted",
        "MembershipResponse"
      ),
      ...membershipScopedErrors,
    },
  },
},

"/invitations/{membershipId}": {
  parameters: [membershipIdParam],

  delete: {
    tags: ["Memberships"],
    summary: "Decline an invitation",
    description: "Only the invited recipient can decline.",
    security: [{ bearerAuth: [] }],
    responses: {
      "200": response(
        "Invitation declined",
        "MembershipDeletionResponse"
      ),
      ...membershipScopedErrors,
    },
  },
},
"/organizations/{orgId}/projects": {
  parameters: [organizationIdParam],

  post: {
    tags: ["Projects"],
    summary: "Create a project",
    description: "Requires an active admin membership.",
    security: [{ bearerAuth: [] }],
    requestBody: requestBody("CreateProjectInput"),
    responses: {
      "201": response(
        "Project created successfully",
        "ProjectResponse"
      ),
      ...projectAdminErrors,
    },
  },

  get: {
    tags: ["Projects"],
    summary: "List organization projects",
    security: [{ bearerAuth: [] }],
    responses: {
      "200": response(
        "Projects retrieved successfully",
        "ProjectListResponse"
      ),
      ...projectErrors,
    },
  },
},

"/organizations/{orgId}/projects/{projectId}": {
  parameters: [
    organizationIdParam,
    projectIdParam,
  ],

  get: {
    tags: ["Projects"],
    summary: "Retrieve project details",
    security: [{ bearerAuth: [] }],
    responses: {
      "200": response(
        "Project retrieved successfully",
        "ProjectResponse"
      ),
      ...projectErrors,
    },
  },

  patch: {
    tags: ["Projects"],
    summary: "Update project",
    description: "Requires an active admin membership.",
    security: [{ bearerAuth: [] }],
    requestBody: requestBody("UpdateProjectInput"),
    responses: {
      "200": response(
        "Project updated successfully",
        "ProjectResponse"
      ),
      ...projectAdminErrors,
    },
  },

  delete: {
    tags: ["Projects"],
    summary: "Delete project",
    description:
      "Deletes the project and its associated issues within a MongoDB transaction. Requires administrator access.",
    security: [{ bearerAuth: [] }],
    responses: {
      "200": response(
        "Project deleted successfully",
        "ProjectDeletionResponse"
      ),
      ...projectAdminErrors,
    },
  },
},
  },
};