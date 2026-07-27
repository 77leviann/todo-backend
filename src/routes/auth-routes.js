import { Router } from 'express';

import { asyncHandler } from '../utils/async-handler.js';
import { validate } from '../middleware/validate.js';
import {
  loginBodySchema,
  registerBodySchema,
} from '../validation/auth-schemas.js';

export function createAuthRouter({ authService, authenticate }) {
  const router = Router();

  router.post(
    '/register',
    validate({ body: registerBodySchema }),
    asyncHandler(async (request, response) => {
      const payload = await authService.register(request.validated.body);

      // Existing clients expect a 200 response for registration.
      response.status(200).json(payload);
    }),
  );

  router.post(
    '/login',
    validate({ body: loginBodySchema }),
    asyncHandler(async (request, response) => {
      const payload = await authService.login(request.validated.body);
      response.status(200).json(payload);
    }),
  );

  router.get(
    '/me',
    authenticate,
    asyncHandler(async (request, response) => {
      const payload = await authService.getCurrentUser(request.auth.userId);
      response.status(200).json(payload);
    }),
  );

  return router;
}
