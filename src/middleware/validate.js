import { ApiError } from '../errors/api-error.js';

function formatIssues(issues) {
  return issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
}

export function validate(schemas) {
  return function validationMiddleware(request, _response, next) {
    const validated = {};

    for (const [source, schema] of Object.entries(schemas)) {
      const result = schema.safeParse(request[source]);

      if (!result.success) {
        return next(
          new ApiError(
            422,
            'Validation failed',
            'VALIDATION_ERROR',
            formatIssues(result.error.issues),
          ),
        );
      }

      validated[source] = result.data;
    }

    request.validated = validated;
    return next();
  };
}
