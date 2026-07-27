import { Router } from 'express';

import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/async-handler.js';
import { sendSuccess } from '../utils/responses.js';
import {
  createTodoBodySchema,
  listTodoQuerySchema,
  todoIdParamsSchema,
  updateTodoBodySchema,
} from '../validation/todo-schemas.js';

export function createTodoRouter({ todoService, authenticate }) {
  const router = Router();

  router.use(authenticate);

  router.get(
    '/',
    validate({ query: listTodoQuerySchema }),
    asyncHandler(async (request, response) => {
      const todos = await todoService.list(
        request.auth.userId,
        request.validated.query,
      );

      sendSuccess(response, 200, 'Todos retrieved successfully', todos);
    }),
  );

  router.get(
    '/:id',
    validate({ params: todoIdParamsSchema }),
    asyncHandler(async (request, response) => {
      const todo = await todoService.get(
        request.auth.userId,
        request.validated.params.id,
      );

      sendSuccess(response, 200, 'Todo retrieved successfully', todo);
    }),
  );

  router.post(
    '/',
    validate({ body: createTodoBodySchema }),
    asyncHandler(async (request, response) => {
      const todo = await todoService.create(
        request.auth.userId,
        request.validated.body,
      );

      sendSuccess(response, 201, 'Todo created successfully', todo);
    }),
  );

  router.patch(
    '/:id',
    validate({
      params: todoIdParamsSchema,
      body: updateTodoBodySchema,
    }),
    asyncHandler(async (request, response) => {
      const todo = await todoService.update(
        request.auth.userId,
        request.validated.params.id,
        request.validated.body,
      );

      sendSuccess(response, 200, 'Todo updated successfully', todo);
    }),
  );

  router.put(
    '/:id',
    validate({
      params: todoIdParamsSchema,
      body: createTodoBodySchema,
    }),
    asyncHandler(async (request, response) => {
      const todo = await todoService.update(
        request.auth.userId,
        request.validated.params.id,
        request.validated.body,
      );

      sendSuccess(response, 200, 'Todo replaced successfully', todo);
    }),
  );

  router.delete(
    '/:id',
    validate({ params: todoIdParamsSchema }),
    asyncHandler(async (request, response) => {
      await todoService.delete(
        request.auth.userId,
        request.validated.params.id,
      );

      sendSuccess(response, 200, 'Todo deleted successfully', null);
    }),
  );

  return router;
}
