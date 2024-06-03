import { NextFunction, Request, Response } from 'express';
import httpStatus from 'http-status-codes';

import { Token, TokenType } from '#libs/token';

import { Logger } from '#utils/logger';
const logger = new Logger(__filename);

export interface AuthenticationData {}

export class Authentication {
  public static async verify(req: Request, res: Response, next: NextFunction): Promise<void> {
    const method = Logger.methodName();
    const token = req.headers['x-auth-token'] as string;

    if (!token) {
      res.status(httpStatus.UNAUTHORIZED).json({
        message: 'error-missing-authentication-token',
      });
      return;
    }

    Token.verify(TokenType.Auth, token)
      .then(() => next())
      .catch((error) => {
        logger.warn(method, 'jsonwebtoken: %s', error.message);
        res.status(httpStatus.UNAUTHORIZED).json({
          message: error.message || 'error-invalid-authentication-token',
        });

        return;
      });
  }
}
