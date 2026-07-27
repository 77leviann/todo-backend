import { ApiError } from '../errors/api-error.js';

export function errorHandler(error, _request, response, _next) {
  if (error?.type === 'entity.parse.failed') {
    return response.status(400).json({
      success: false,
      message: 'Request body contains invalid JSON',
      code: 'INVALID_JSON',
    });
  }

  if (error instanceof ApiError) {
    const payload = {
      success: false,
      message: error.message,
      code: error.code,
    };

    if (error.details !== undefined) {
      payload.details = error.details;
    }

    return response.status(error.status).json(payload);
  }

  console.error(error);

  return response.status(500).json({
    success: false,
    message: 'Internal server error',
    code: 'INTERNAL_SERVER_ERROR',
  });
}
