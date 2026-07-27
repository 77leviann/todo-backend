import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import { ApiError } from '../errors/api-error.js';
import { mapProfile, mapUser } from '../mappers/api-mappers.js';

function isUniqueViolation(error) {
  return error?.code === '23505';
}

export function createAuthService({
  repository,
  jwtSecret,
  jwtExpiresIn,
}) {
  function getJwtSecret() {
    const secret = jwtSecret ?? process.env.JWT_SECRET;

    if (!secret) {
      throw new ApiError(
        500,
        'JWT_SECRET is not configured',
        'SERVER_CONFIGURATION_ERROR',
      );
    }

    return secret;
  }

  function createToken(user) {
    return jwt.sign(
      {
        email: user.email,
      },
      getJwtSecret(),
      {
        subject: String(user.id),
        expiresIn: jwtExpiresIn ?? process.env.JWT_EXPIRES_IN ?? '7d',
      },
    );
  }

  function verifyToken(token) {
    try {
      return jwt.verify(token, getJwtSecret());
    } catch {
      throw new ApiError(
        401,
        'Token is invalid or expired',
        'INVALID_TOKEN',
      );
    }
  }

  function createAuthPayload(record, message, options = {}) {
    const user = mapUser(record, options);

    return {
      success: true,
      message,
      token: createToken(user),
      user,
      profile: mapProfile(record),
    };
  }

  return {
    async register(input) {
      const email = input.email.trim().toLowerCase();
      const npm = input.npm.trim();
      const conflict = await repository.findConflict(email, npm);

      if (conflict?.email?.toLowerCase() === email) {
        throw new ApiError(
          409,
          'Email is already registered',
          'EMAIL_ALREADY_EXISTS',
        );
      }

      if (conflict?.npm === npm) {
        throw new ApiError(
          409,
          'NPM is already registered',
          'NPM_ALREADY_EXISTS',
        );
      }

      const passwordHash = await bcrypt.hash(input.password, 10);

      try {
        const user = await repository.create({
          name: input.name.trim(),
          npm,
          email,
          passwordHash,
        });

        return createAuthPayload(user, 'Registration successful', {
          includeBadge: false,
        });
      } catch (error) {
        if (isUniqueViolation(error)) {
          throw new ApiError(
            409,
            'Email or NPM is already registered',
            'USER_ALREADY_EXISTS',
          );
        }

        throw error;
      }
    },

    async login(input) {
      const user = await repository.findByEmail(
        input.email.trim().toLowerCase(),
      );

      if (!user) {
        throw new ApiError(
          401,
          'Email or password is incorrect',
          'INVALID_CREDENTIALS',
        );
      }

      const isPasswordValid = await bcrypt.compare(
        input.password,
        user.password_hash,
      );

      if (!isPasswordValid) {
        throw new ApiError(
          401,
          'Email or password is incorrect',
          'INVALID_CREDENTIALS',
        );
      }

      return createAuthPayload(user, 'Login successful');
    },

    async getCurrentUser(userId) {
      const user = await repository.findById(userId);

      if (!user) {
        throw new ApiError(404, 'User was not found', 'USER_NOT_FOUND');
      }

      return {
        success: true,
        message: 'Current user retrieved successfully',
        user: mapUser(user),
        profile: mapProfile(user),
      };
    },

    verifyToken,
  };
}
