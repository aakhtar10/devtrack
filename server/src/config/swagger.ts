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
  },
};