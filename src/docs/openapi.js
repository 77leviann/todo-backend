const errorResponse = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/ErrorResponse',
      },
    },
  },
};

const bearerSecurity = [{ bearerAuth: [] }];

export const openApiDocument = {
  openapi: '3.1.0',
  info: {
    title: 'Todo API',
    version: '1.0.0',
    description: 'JWT authentication and user-scoped todo CRUD.',
  },
  servers: [
    {
      url: '/',
      description: 'Current environment',
    },
  ],
  tags: [
    {
      name: 'System',
      description: 'Service information and health checks',
    },
    {
      name: 'Authentication',
      description: 'Register, login, and current user endpoints',
    },
    {
      name: 'Todos',
      description: 'Authenticated todo CRUD; users only see their own data',
    },
  ],
  paths: {
    '/': {
      get: {
        tags: ['System'],
        summary: 'API information',
        responses: {
          200: {
            description: 'API information',
          },
        },
      },
    },
    '/health': {
      get: {
        tags: ['System'],
        summary: 'Health check',
        responses: {
          200: {
            description: 'The API process is healthy',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['success', 'status', 'timestamp'],
                  properties: {
                    success: {
                      type: 'boolean',
                      const: true,
                    },
                    status: {
                      type: 'string',
                      example: 'ok',
                    },
                    timestamp: {
                      type: 'string',
                      format: 'date-time',
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/v1/auth/register': {
      post: {
        tags: ['Authentication'],
        summary: 'Register a user',
        description:
          'The request and response keys preserve the existing registration contract.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/RegisterRequest',
              },
              example: {
                name: 'Demo User',
                npm: 'DEMO-001',
                email: 'demo@example.com',
                password: 'DemoPass123!',
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Registration successful',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/RegisterAuthResponse',
                },
              },
            },
          },
          409: {
            description: 'Email or NPM already exists',
            ...errorResponse,
          },
          422: {
            description: 'Validation failed',
            ...errorResponse,
          },
        },
      },
    },
    '/api/v1/auth/login': {
      post: {
        tags: ['Authentication'],
        summary: 'Login',
        description:
          'The request and response keys preserve the existing login contract.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/LoginRequest',
              },
              example: {
                email: 'demo@example.com',
                password: 'DemoPass123!',
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Login successful',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/AuthResponse',
                },
              },
            },
          },
          401: {
            description: 'Invalid credentials',
            ...errorResponse,
          },
          422: {
            description: 'Validation failed',
            ...errorResponse,
          },
        },
      },
    },
    '/api/v1/auth/me': {
      get: {
        tags: ['Authentication'],
        summary: 'Get current user',
        security: bearerSecurity,
        responses: {
          200: {
            description: 'Current user',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/CurrentUserResponse',
                },
              },
            },
          },
          401: {
            description: 'Missing or invalid token',
            ...errorResponse,
          },
        },
      },
    },
    '/api/v1/todos': {
      get: {
        tags: ['Todos'],
        summary: 'List todos',
        security: bearerSecurity,
        parameters: [
          {
            name: 'status',
            in: 'query',
            schema: {
              type: 'string',
              enum: ['all', 'active', 'completed'],
              default: 'all',
            },
          },
          {
            name: 'q',
            in: 'query',
            description: 'Case-insensitive title search',
            schema: {
              type: 'string',
              maxLength: 100,
            },
          },
        ],
        responses: {
          200: {
            description: 'Todo list',
            content: {
              'application/json': {
                schema: {
                  allOf: [
                    {
                      $ref: '#/components/schemas/SuccessResponse',
                    },
                    {
                      type: 'object',
                      properties: {
                        data: {
                          type: 'array',
                          items: {
                            $ref: '#/components/schemas/Todo',
                          },
                        },
                      },
                    },
                  ],
                },
              },
            },
          },
          401: {
            description: 'Missing or invalid token',
            ...errorResponse,
          },
        },
      },
      post: {
        tags: ['Todos'],
        summary: 'Create a todo',
        security: bearerSecurity,
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/CreateTodoRequest',
              },
              example: {
                title: 'Learning Programming by 12PM',
                isCompleted: false,
                priority: 1,
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Todo created',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/TodoResponse',
                },
              },
            },
          },
          401: {
            description: 'Missing or invalid token',
            ...errorResponse,
          },
          422: {
            description: 'Validation failed',
            ...errorResponse,
          },
        },
      },
    },
    '/api/v1/todos/{id}': {
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: {
            type: 'integer',
            minimum: 1,
          },
        },
      ],
      get: {
        tags: ['Todos'],
        summary: 'Get a todo',
        security: bearerSecurity,
        responses: {
          200: {
            description: 'Todo details',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/TodoResponse',
                },
              },
            },
          },
          401: {
            description: 'Missing or invalid token',
            ...errorResponse,
          },
          404: {
            description: 'Todo not found',
            ...errorResponse,
          },
        },
      },
      patch: {
        tags: ['Todos'],
        summary: 'Update selected todo fields',
        security: bearerSecurity,
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/UpdateTodoRequest',
              },
              example: {
                isCompleted: true,
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Todo updated',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/TodoResponse',
                },
              },
            },
          },
          401: {
            description: 'Missing or invalid token',
            ...errorResponse,
          },
          404: {
            description: 'Todo not found',
            ...errorResponse,
          },
          422: {
            description: 'Validation failed',
            ...errorResponse,
          },
        },
      },
      put: {
        tags: ['Todos'],
        summary: 'Replace a todo',
        security: bearerSecurity,
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/CreateTodoRequest',
              },
              example: {
                title: 'Learn how to cook by 1PM',
                isCompleted: false,
                priority: 2,
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Todo replaced',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/TodoResponse',
                },
              },
            },
          },
          401: {
            description: 'Missing or invalid token',
            ...errorResponse,
          },
          404: {
            description: 'Todo not found',
            ...errorResponse,
          },
          422: {
            description: 'Validation failed',
            ...errorResponse,
          },
        },
      },
      delete: {
        tags: ['Todos'],
        summary: 'Delete a todo',
        security: bearerSecurity,
        responses: {
          200: {
            description: 'Todo deleted',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/SuccessResponse',
                },
              },
            },
          },
          401: {
            description: 'Missing or invalid token',
            ...errorResponse,
          },
          404: {
            description: 'Todo not found',
            ...errorResponse,
          },
        },
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      LoginRequest: {
        type: 'object',
        additionalProperties: false,
        required: ['email', 'password'],
        properties: {
          email: {
            type: 'string',
            format: 'email',
            example: 'demo@example.com',
          },
          password: {
            type: 'string',
            format: 'password',
            example: 'DemoPass123!',
          },
        },
      },
      RegisterRequest: {
        type: 'object',
        additionalProperties: false,
        required: ['name', 'npm', 'email', 'password'],
        properties: {
          name: {
            type: 'string',
            example: 'Demo User',
          },
          npm: {
            type: 'string',
            example: '2312345678',
          },
          email: {
            type: 'string',
            format: 'email',
            example: 'demo@example.com',
          },
          password: {
            type: 'string',
            format: 'password',
            minLength: 6,
            example: 'DemoPass123!',
          },
        },
      },
      User: {
        type: 'object',
        required: ['id', 'name', 'email', 'npm', 'badge'],
        properties: {
          id: {
            type: 'integer',
            example: 1,
          },
          name: {
            type: 'string',
            example: 'Demo User',
          },
          email: {
            type: 'string',
            format: 'email',
            example: 'demo@example.com',
          },
          npm: {
            type: 'string',
            example: '2312345678',
          },
          badge: {
            type: 'string',
            example: 'Starter',
          },
        },
      },
      Profile: {
        type: 'object',
        required: [
          'name',
          'campus',
          'status',
          'badge',
          'points',
          'idr_equivalent',
          'tier',
          'co2_saved_kg',
          'total_waste_kg',
          'deposit_count',
        ],
        properties: {
          name: {
            type: 'string',
            example: 'Demo User',
          },
          campus: {
            type: 'string',
            example: 'Kampus Demo',
          },
          status: {
            type: 'string',
            example: 'active',
          },
          badge: {
            type: 'string',
            example: 'Starter',
          },
          points: {
            type: 'integer',
            example: 0,
          },
          idr_equivalent: {
            type: 'integer',
            example: 0,
          },
          tier: {
            type: 'string',
            example: 'Bronze',
          },
          co2_saved_kg: {
            type: 'number',
            example: 0,
          },
          total_waste_kg: {
            type: 'number',
            example: 0,
          },
          deposit_count: {
            type: 'integer',
            example: 0,
          },
        },
      },
      AuthResponse: {
        type: 'object',
        required: ['success', 'message', 'token', 'user', 'profile'],
        properties: {
          success: {
            type: 'boolean',
            const: true,
          },
          message: {
            type: 'string',
          },
          token: {
            type: 'string',
          },
          user: {
            $ref: '#/components/schemas/User',
          },
          profile: {
            $ref: '#/components/schemas/Profile',
          },
        },
      },
      RegisterAuthResponse: {
        type: 'object',
        required: ['success', 'message', 'token', 'user', 'profile'],
        properties: {
          success: {
            type: 'boolean',
            const: true,
          },
          message: {
            type: 'string',
          },
          token: {
            type: 'string',
          },
          user: {
            $ref: '#/components/schemas/RegisterUser',
          },
          profile: {
            $ref: '#/components/schemas/Profile',
          },
        },
      },
      RegisterUser: {
        type: 'object',
        required: ['id', 'name', 'email', 'npm'],
        properties: {
          id: {
            type: 'integer',
            example: 1,
          },
          name: {
            type: 'string',
            example: 'Demo User',
          },
          email: {
            type: 'string',
            format: 'email',
            example: 'demo@example.com',
          },
          npm: {
            type: 'string',
            example: '2312345678',
          },
        },
      },
      CurrentUserResponse: {
        type: 'object',
        required: ['success', 'message', 'user', 'profile'],
        properties: {
          success: {
            type: 'boolean',
            const: true,
          },
          message: {
            type: 'string',
          },
          user: {
            $ref: '#/components/schemas/User',
          },
          profile: {
            $ref: '#/components/schemas/Profile',
          },
        },
      },
      Todo: {
        type: 'object',
        required: ['id', 'title', 'isCompleted', 'priority'],
        properties: {
          id: {
            type: 'integer',
            example: 1,
          },
          title: {
            type: 'string',
            example: 'Learning Programming by 12PM',
          },
          isCompleted: {
            type: 'integer',
            enum: [0, 1],
            description:
              'Integer compatibility value for clients that represent completion as 0 or 1.',
            example: 0,
          },
          priority: {
            type: 'integer',
            minimum: 1,
            maximum: 5,
            example: 2,
          },
        },
      },
      CompletionInput: {
        oneOf: [
          {
            type: 'boolean',
          },
          {
            type: 'integer',
            enum: [0, 1],
          },
        ],
      },
      CreateTodoRequest: {
        type: 'object',
        additionalProperties: false,
        required: ['title', 'priority'],
        properties: {
          title: {
            type: 'string',
            maxLength: 255,
          },
          isCompleted: {
            $ref: '#/components/schemas/CompletionInput',
          },
          priority: {
            type: 'integer',
            minimum: 1,
            maximum: 5,
          },
        },
      },
      UpdateTodoRequest: {
        type: 'object',
        additionalProperties: false,
        minProperties: 1,
        properties: {
          title: {
            type: 'string',
            maxLength: 255,
          },
          isCompleted: {
            $ref: '#/components/schemas/CompletionInput',
          },
          priority: {
            type: 'integer',
            minimum: 1,
            maximum: 5,
          },
        },
      },
      SuccessResponse: {
        type: 'object',
        required: ['success', 'message', 'data'],
        properties: {
          success: {
            type: 'boolean',
            const: true,
          },
          message: {
            type: 'string',
          },
          data: {},
        },
      },
      TodoResponse: {
        allOf: [
          {
            $ref: '#/components/schemas/SuccessResponse',
          },
          {
            type: 'object',
            properties: {
              data: {
                $ref: '#/components/schemas/Todo',
              },
            },
          },
        ],
      },
      ErrorResponse: {
        type: 'object',
        required: ['success', 'message', 'code'],
        properties: {
          success: {
            type: 'boolean',
            const: false,
          },
          message: {
            type: 'string',
          },
          code: {
            type: 'string',
          },
          details: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                field: {
                  type: 'string',
                },
                message: {
                  type: 'string',
                },
              },
            },
          },
        },
      },
    },
  },
};
