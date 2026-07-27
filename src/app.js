import cors from 'cors';
import express from 'express';
import helmet from 'helmet';

import { openApiDocument } from './docs/openapi.js';
import { swaggerUiHtml } from './docs/swagger-ui.js';
import { ApiError } from './errors/api-error.js';
import { createAuthenticate } from './middleware/authenticate.js';
import { errorHandler } from './middleware/error-handler.js';
import { notFoundHandler } from './middleware/not-found.js';
import { todoRepository } from './repositories/todo-repository.js';
import { userRepository } from './repositories/user-repository.js';
import { createAuthRouter } from './routes/auth-routes.js';
import { createTodoRouter } from './routes/todo-routes.js';
import { createAuthService } from './services/auth-service.js';
import { createTodoService } from './services/todo-service.js';

function createCorsOptions() {
  const configuredOrigins = process.env.CORS_ORIGIN ?? '*';

  if (configuredOrigins === '*') {
    return {
      origin: '*',
    };
  }

  const allowedOrigins = new Set(
    configuredOrigins
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
  );

  return {
    origin(origin, callback) {
      // Native mobile clients normally send no Origin header.
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }

      return callback(
        new ApiError(403, 'Origin is not allowed by CORS', 'CORS_FORBIDDEN'),
      );
    },
  };
}

export function createApp({
  users = userRepository,
  todos = todoRepository,
  jwtSecret,
  jwtExpiresIn,
} = {}) {
  const app = express();
  const authService = createAuthService({
    repository: users,
    jwtSecret,
    jwtExpiresIn,
  });
  const todoService = createTodoService({
    repository: todos,
  });
  const authenticate = createAuthenticate(authService);

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: [
            "'self'",
            "'unsafe-inline'",
            'https://unpkg.com',
          ],
          styleSrc: [
            "'self'",
            "'unsafe-inline'",
            'https://unpkg.com',
          ],
          imgSrc: ["'self'", 'data:', 'https:'],
          connectSrc: ["'self'"],
        },
      },
    }),
  );
  app.use(cors(createCorsOptions()));
  app.use(express.json({ limit: '100kb' }));

  app.get('/', (_request, response) => {
    response.status(200).json({
      name: 'Todo API',
      version: '1.0.0',
      status: 'ok',
      health: '/health',
      swagger: '/api-docs',
      openapi: '/api-docs.json',
      apiBase: '/api/v1',
    });
  });

  app.get('/health', (_request, response) => {
    response.status(200).json({
      success: true,
      status: 'ok',
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api-docs.json', (_request, response) => {
    response.status(200).json(openApiDocument);
  });

  app.get(['/api-docs', '/api-docs/'], (_request, response) => {
    response.status(200).type('html').send(swaggerUiHtml);
  });

  app.get('/swagger', (_request, response) => {
    response.redirect(302, '/api-docs');
  });

  app.use(
    '/api/v1/auth',
    createAuthRouter({
      authService,
      authenticate,
    }),
  );

  app.use(
    '/api/v1/todos',
    createTodoRouter({
      todoService,
      authenticate,
    }),
  );

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

const app = createApp();

export default app;
