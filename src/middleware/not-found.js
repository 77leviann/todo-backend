import { ApiError } from '../errors/api-error.js';

export function notFoundHandler(request, _response, next) {
  next(
    new ApiError(
      404,
      `Route ${request.method} ${request.originalUrl} was not found`,
      'ROUTE_NOT_FOUND',
    ),
  );
}
