import { ApiError } from '../errors/api-error.js';

export function createAuthenticate(authService) {
  return function authenticate(request, _response, next) {
    const authorization = request.get('authorization');

    if (!authorization?.startsWith('Bearer ')) {
      return next(
        new ApiError(
          401,
          'Bearer token is required',
          'AUTHENTICATION_REQUIRED',
        ),
      );
    }

    const token = authorization.slice('Bearer '.length).trim();

    if (!token) {
      return next(
        new ApiError(
          401,
          'Bearer token is required',
          'AUTHENTICATION_REQUIRED',
        ),
      );
    }

    try {
      const payload = authService.verifyToken(token);
      const userId = Number(payload.sub);

      if (!Number.isInteger(userId) || userId <= 0) {
        throw new ApiError(401, 'Token is invalid', 'INVALID_TOKEN');
      }

      request.auth = {
        userId,
        token,
      };

      return next();
    } catch (error) {
      return next(error);
    }
  };
}
